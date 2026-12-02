import { toKana } from 'wanakana';

/** Only romaji runs change; existing kana, kanji and non-romaji characters survive. */
export function kanaText(value: string): string {
  return value.replace(/[a-z'-]+/gi,run=>toKana(/nn$/i.test(run)?run.slice(0,-1):run));
}
export function kanaEdit(value: string, start: number, end = start) {
  const text=kanaText(value);
  // Prefix conversion keeps an insertion/selection near its original edit location.
  const position=(index: number)=>Math.min(text.length,kanaText(value.slice(0,Math.max(0,index))).length);
  return {text,start:position(start),end:position(end)};
}
