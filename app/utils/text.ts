export function plural (count: number, one: string, few: string, many: string) {
  const tens = count % 100;
  const units = count % 10;

  if (tens > 10 && tens < 20) {
    return `${count} ${many}`;
  }

  if (units === 1) {
    return `${count} ${one}`;
  }

  return `${count} ${units > 1 && units < 5 ? few : many}`;
}

export function capitalize (text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatClock (seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
