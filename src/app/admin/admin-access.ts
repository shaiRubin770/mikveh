export const ADMIN_EMAILS: readonly string[] = [
  'rubinshai@gmail.com',
  '770ganani@gmail.com',
  'mikveh4u@gmail.com',
];

export function isAdminIdentity(email: string | null, verified: boolean, provider: string | null): boolean {
  return verified && provider === 'google.com' && email !== null && ADMIN_EMAILS.includes(email);
}
