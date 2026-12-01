import { toKana } from 'wanakana';

/** Only romaji runs change; existing kana, kanji and non-romaji characters survive. */
export function kanaText(value: string, final = false): string {
  return value.replace(/[a-z'-]+/gi,run=>toKana(run,{IMEMode:!final}));
}
export function kanaEdit(value: string, start: number, end = start, final = false) {
  const text=kanaText(value,final);
  // Prefix conversion keeps an insertion/selection near its original edit location.
  const position=(index: number)=>Math.min(text.length,kanaText(value.slice(0,Math.max(0,index)),final).length);
  return {text,start:position(start),end:position(end)};
}
