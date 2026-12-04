import { ForgeState, Skill, STAGES, Subject, skills } from '../forge/forge-engine';

export interface StudyTrack {
  skill: Skill;
  stage: string;
  status: 'due' | 'upcoming' | 'burned';
  due: number | null;
  reviews: number;
  correct: number;
  misses: number;
}
/** Read saved scheduled counters, never infer history or future retention. */
export function subjectStudyRecord(subject: Subject,forge: ForgeState,now: number) {
  const record=forge.records[subject.id];
  const tracks: StudyTrack[]=record?skills(subject).flatMap(skill=>{
    const track=record[skill];
    if(!track)return [];
    return [{skill,stage:STAGES[track.stage],status:track.stage===9?'burned':track.due!==null&&track.due<=now?'due':'upcoming',
      due:track.stage===9?null:track.due,reviews:track.reviews,correct:track.correct,misses:track.misses}];
  }):[];
  const reviews=tracks.reduce((sum,track)=>sum+track.reviews,0);
  const correct=tracks.reduce((sum,track)=>sum+track.correct,0);
  return {subject,introduced:!!record,lessonAt:record?.lessonAt??null,tracks,reviews,correct,
    misses:tracks.reduce((sum,track)=>sum+track.misses,0),due:tracks.filter(track=>track.status==='due').length};
}
