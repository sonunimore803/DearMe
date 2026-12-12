export function ageFromDob(dob: string, now = new Date()): number {
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return 0;
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

export function isAtLeast18(dob: string, now = new Date()): boolean {
  return ageFromDob(dob, now) >= 18;
}

export function maxDobForAdult(now = new Date()): string {
  const d = new Date(now);
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().slice(0, 10);
}
