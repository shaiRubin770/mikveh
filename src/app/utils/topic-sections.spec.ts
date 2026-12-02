import { buildTopicSections } from './topic-sections';
import { TopicContent } from '../interfaces/topics';
import topics from '../../assets/data/topics.json';

describe('topic sections', () => {
  it('rejoins the reported broken sentence without modifying source content', () => {
    const blocks: TopicContent[] = [
      { type: 'text', data: 'טוב לדעת:' },
      { type: 'text', data: '* בענייני רוח יש אפשרות להתחיל ולשתף ולעודד גם' },
      { type: 'text', data: 'חברות שיעשו כן.' },
    ];
    const original = JSON.stringify(blocks);
    const sections = buildTopicSections(blocks, 'chabad', 'אודות');
    expect(sections.length).toBe(1);
    expect(sections[0].blocks.length).toBe(1);
    expect(sections[0].blocks[0].data).toBe('* בענייני רוח יש אפשרות להתחיל ולשתף ולעודד גם חברות שיעשו כן.');
    expect(JSON.stringify(blocks)).toBe(original);
  });

  it('filters approach-specific blocks before grouping and retains tables and images', () => {
    const blocks: TopicContent[] = [
      { type: 'bold', data: 'כותרת' },
      { type: 'text', data: 'נוסח אחר', onlyApproaches: ['sfarad_ovadia'] },
      { type: 'text', data: 'נוסח חבד', onlyApproaches: ['chabad'] },
      { type: 'table', data: [['א', 'ב'], ['1', '2']] },
      { type: 'img', data: 'image.jpg' },
    ];
    const sections = buildTopicSections(blocks, 'chabad', 'נושא');
    expect(sections[0].blocks).toEqual([blocks[2], blocks[3], blocks[4]]);
  });

  it('preserves every visible word and table cell in all topics and approaches', () => {
    for (const topic of topics) {
      for (const [approach, content] of Object.entries(topic.content)) {
        const blocks = content as TopicContent[];
        const visible = blocks.filter(block => !block.onlyApproaches || block.onlyApproaches.includes(approach));
        const sections = buildTopicSections(blocks, approach, topic.title);
        const flatten = (data: string | string[][]) => typeof data === 'string' ? data : data.flat().join(' ');
        const expected = visible.map(block => flatten(block.data)).join(' ').replace(/\s+/g, ' ').trim();
        const actual = sections.map(section => [section.title, ...section.blocks.map(block => flatten(block.data))].join(' '))
          .join(' ').replace(/\s+/g, ' ').trim();
        // A topic without a leading heading gets its topic title as the summary.
        expect(actual === expected || actual === `${topic.title} ${expected}`).withContext(`${topic.id}/${approach}`).toBeTrue();
      }
    }
  });
});
