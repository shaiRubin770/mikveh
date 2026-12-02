import { TopicContent } from '../interfaces/topics';

export interface TopicSection {
  title: string;
  blocks: TopicContent[];
}

// Some imported documents store their section headings as plain paragraphs.
// Match known headings explicitly rather than guessing from paragraph length.
const TEXT_HEADINGS = new Set([
  'מבוא לאפליקציה', 'טהרה ממבט ראשון', 'המעשה הכי יקר', 'עונג מתמשך',
  'יש דברים נסתרים', 'הכנה קריטית להיריון בריא', 'ספא לנשמה', 'טוב לדעת',
  'כיצד אשה נאסרת', 'כיצד אישה נאסרת', 'קבלת וסת', 'קבלת ווסת',
  'בדיקות וקינוח', 'דיני כתמים', 'בדיקות רפואיות', 'אמרה טמאה אני',
  'נגיעה והושטה', 'הסתכלות', 'דיבור, שמיעת קול שירה ומתנה',
  'דיבור, שמיעת קול שירה ונתינת מתנה', 'מיטות ובגדים', 'ישיבה על ספסל אחד',
  'יציאה לטיול', 'אכילה ושתיה', 'היכר בשעת האכילה', 'אכילה מקערה אחת',
  'אכילת שיריים שלך', 'הגדרת שיריים', 'מלאכות נוספות אסורות', 'מזיגת הכוס',
  'הצעת המיטה', 'רחיצת פניו ידיו ורגליו', 'חולי', 'דינים נוספים',
  'המתנת חמישה ימים', 'המתנת ארבעה ימים', 'הפסק הטהרה', 'שטיפה', 'בדיקה',
  'מוך דחוק', 'שבעה נקיים', 'בדיקות', 'לבישת והצעת לבנים',
  'דיני חפיפה ועיון', 'פרטי דיני ההכנה לטבילה', 'זמן הטבילה',
  'עונה בינונית', 'וסת החודש', 'וסת הפלגה', 'ווסת הגוף - סימן', 'וסתות נוספות',
  'פרישה', 'אם עברה עונת החשש ולא בדקת את עצמך', 'עקירת החשש',
  'וסת קבוע ועקירתו', 'וסת חצי קבוע',
]);

function headingKey(value: string): string {
  return value.trim().replace(/["'״׳:!?.]+$/g, '');
}

export function buildTopicSections(blocks: TopicContent[], approach: string, title: string): TopicSection[] {
  const visible = blocks.filter(block => !block.onlyApproaches || block.onlyApproaches.includes(approach));
  const sections: TopicSection[] = [];
  let current: TopicSection | undefined;
  for (const block of visible) {
    const isHeading = block.type === 'headline'
      || (block.type === 'bold' && block.data.length <= 90)
      || (block.type === 'text' && TEXT_HEADINGS.has(headingKey(block.data)));
    if (isHeading) {
      current = { title: block.data as string, blocks: [] };
      sections.push(current);
      continue;
    }
    if (!current) {
      current = { title, blocks: [] };
      sections.push(current);
    }
    const previous = current.blocks[current.blocks.length - 1];
    // Rejoin the known line-break artifact without changing the source bundle.
    if (block.type === 'text' && block.data.trim() === 'חברות שיעשו כן.'
      && previous?.type === 'text' && previous.data.trimEnd().endsWith('ולעודד גם')) {
      current.blocks[current.blocks.length - 1] = { ...previous, data: `${previous.data.trimEnd()} ${block.data.trim()}` };
    } else {
      current.blocks.push(block);
    }
  }
  return sections;
}
