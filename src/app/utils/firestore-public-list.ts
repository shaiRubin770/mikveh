// Decode Firestore's public REST representation for the anonymous, read-only
// mikveh directory. Security rules still apply to every request.
export function firestoreValue(value: any): any {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) return (value.arrayValue.values ?? []).map(firestoreValue);
  if ('mapValue' in value) return firestoreFields(value.mapValue.fields ?? {});
  return undefined;
}
export function firestoreFields(fields: Record<string, any>): Record<string, any> {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, firestoreValue(value)]));
}
