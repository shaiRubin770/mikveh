import { firestoreFields } from './firestore-public-list';

describe('public directory response decoding', () => {
  it('retains coordinates, nested hours, phone strings and booleans', () => {
    expect(firestoreFields({
      name: { stringValue: 'מקווה ירושלים' },
      lat: { doubleValue: 31.768 },
      lng: { integerValue: '35' },
      phoneNum: { stringValue: '021234567' },
      isStructured: { booleanValue: true },
      midWeekHours: { mapValue: { fields: { open: { stringValue: '18:00' } } } },
    })).toEqual({ name: 'מקווה ירושלים', lat: 31.768, lng: 35, phoneNum: '021234567',
      isStructured: true, midWeekHours: { open: '18:00' } });
  });
});
