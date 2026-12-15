import { Subject } from '../forge/forge-engine';
import { AnswerResult, checkReading, normalizeReading, readingAlternatives } from '../learn/answer-checker';
import { WORD_CONTEXTS } from '../learn/word-contexts';

export interface WordSentence { subject: Subject; before: string; after: string; sentence: string; translation: string; reading: string; }
export type SentenceSupport = 'reading' | 'translation' | 'lookup';
export interface WordSentenceRound {
  word: WordSentence;
  support: SentenceSupport[];
  result?: {answer:AnswerResult;supported:boolean};
  closed: boolean;
}
/** Use authored examples only, with one target and one unambiguous catalog reading. */
export function wordSentences(subjects: readonly Subject[],contexts: Readonly<Record<string,readonly [string,string]>>=WORD_CONTEXTS): WordSentence[] {
  const readings=new Map<string,Set<string>>();
  for(const subject of subjects.filter(s=>s.kind==='vocabulary')){
    if(!readings.has(subject.text))readings.set(subject.text,new Set());
    for(const reading of readingAlternatives(subject.readings))readings.get(subject.text)!.add(normalizeReading(reading));
  }
  const seen=new Set<string>();
  return subjects.flatMap(subject=>{
    // Single-character entries need separately authored sentence readings (the starter reader has those).
    if(subject.kind!=='vocabulary'||[...subject.text].length<2||seen.has(subject.id))return [];
    seen.add(subject.id);
    const context=Object.hasOwn(contexts,subject.text)?contexts[subject.text]:undefined,alternatives=readings.get(subject.text);
    if(!context||alternatives?.size!==1)return [];
    const reading=[...alternatives][0],parts=context[0].split(subject.text);
    if(!/^[ぁ-ゖーゝゞ]+$/u.test(reading)||parts.length!==2||/\p{Script=Han}/u.test(parts.join(''))||!context[1].trim())return [];
    return [{subject,before:parts[0],after:parts[1],sentence:context[0],translation:context[1],reading}];
  }).sort((a,b)=>a.subject.level-b.subject.level||(a.subject.id<b.subject.id?-1:a.subject.id>b.subject.id?1:0));
}
export function sentenceMatches(words: readonly WordSentence[],query: string): WordSentence[] {
  const normalize=(value:string)=>normalizeReading(value).toLowerCase();
  const tokens=query.normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean).map(normalize);
  return words.filter(word=>tokens.every(token=>[word.subject.text,word.subject.meaning,word.reading].some(value=>normalize(value).includes(token))));
}
export function beginWordSentence(word: WordSentence): WordSentenceRound { return {word,support:[],closed:false}; }
export function supportWordSentence(round: WordSentenceRound,kind: SentenceSupport): WordSentenceRound {
  return round.closed||round.result||round.support.includes(kind)?round:{...round,support:[...round.support,kind]};
}
export function submitWordSentence(round: WordSentenceRound,answer: string) {
  if(round.closed||round.result)return {round};
  const checked=checkReading(answer,[round.word.reading]);
  const feedback=checked.status==='incorrect'&&!answer.trim()?{...checked,message:'Study this word reading, then try again when you are ready.'}:checked;
  if(feedback.status==='retry')return {round,feedback};
  return {round:{...round,result:{answer:feedback,supported:!!round.support.length}},feedback};
}
export function wordSentenceSummary(round: WordSentenceRound) {
  return {answered:round.result?1:0,correct:round.result?.answer.status==='correct'?1:0,
    supported:round.result?.supported?1:0,unanswered:round.result?0:1};
}
