import { ForgeState, Question, Skill, Subject, Track, skills } from '../forge/forge-engine';

export interface QueueFilters {
  subjectId?: string;
  query: string;
  kind: 'all' | Subject['kind'];
  skill: 'all' | Skill;
  timing: 'due' | 'day' | 'all';
}
export interface QueueItem extends Question { track: Track; due: boolean; }
export const defaultQueueFilters = (): QueueFilters => ({query:'',kind:'all',skill:'all',timing:'due'});
const normalize = (value: string) => value.normalize('NFKC').toLowerCase()
  .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));

/** Active canonical tracks only; ties retain the same catalog/skill order as dueQuestions. */
export function reviewQueue(subjects: readonly Subject[], forge: ForgeState, now: number): QueueItem[] {
  const seen=new Set<string>();
  return subjects.flatMap(subject=>{
    if(seen.has(subject.id))return [];
    seen.add(subject.id);
    return skills(subject).flatMap(skill=>{
      const track=forge.records[subject.id]?.[skill];
      return !track||track.stage>=9||track.due===null?[]:[{subject,skill,track:{...track},due:track.due<=now}];
    });
  }).sort((a,b)=>a.track.due!-b.track.due!);
}
export function queueMatches(items: readonly QueueItem[], filters: QueueFilters, now: number): QueueItem[] {
  const tokens=normalize(filters.query).trim().split(/\s+/).filter(Boolean);
  return items.filter(item=>{
    if(filters.subjectId&&item.subject.id!==filters.subjectId)return false;
    if(filters.kind!=='all'&&item.subject.kind!==filters.kind)return false;
    if(filters.skill!=='all'&&item.skill!==filters.skill)return false;
    if(filters.timing==='due'&&!item.due)return false;
    if(filters.timing==='day'&&item.track.due!>now+24*3600000)return false;
    const fields=[item.subject.text,item.subject.meaning,...item.subject.readings].map(normalize);
    return tokens.every(token=>fields.some(field=>field.includes(token)));
  });
}
