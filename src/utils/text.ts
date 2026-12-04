const WORDS_PER_MINUTE = 200;

export function countWords(text: string): number {
  const matches = text.match(/\S+/g);
  return matches ? matches.length : 0;
}

export function readingTime(words: number): string {
  if (words === 0) return "0 min";
  return `${Math.ceil(words / WORDS_PER_MINUTE)} min`;
}
