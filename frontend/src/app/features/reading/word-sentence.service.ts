import { Injectable } from '@angular/core';
import { AccountService } from '../account/account.service';
import { StudySyncService } from '../learn/study-sync.service';
import { Subject } from '../forge/forge-engine';
import { AnswerResult } from '../learn/answer-checker';
import { SentenceSupport, WordSentence, WordSentenceRound, beginWordSentence, sentenceMatches, submitWordSentence, supportWordSentence, wordSentenceSummary, wordSentences } from './word-sentence';

@Injectable({providedIn:'root'})
export class WordSentenceService {
  round: WordSentenceRound | null=null;
  draft='';
  feedback?: AnswerResult;
  query='';
  limit=12;
  notice='';
  private owner?: string;
  private catalog?: Subject[];
  private words: WordSentence[]=[];
  constructor(private readonly sync: StudySyncService,private readonly account: AccountService) {}
  get ready(): boolean { return this.sync.ready&&!this.account.changing; }
  get allowed(): boolean { return this.ready&&this.owner===this.account.account.id; }
  get summary() { return this.round?wordSentenceSummary(this.round):null; }
  private prepare(): boolean {
    if(!this.ready)return false;
    if(this.owner!==this.account.account.id){this.clear();this.owner=this.account.account.id;}
    if(this.catalog!==this.sync.forgeSubjects){
      this.catalog=this.sync.forgeSubjects;this.words=wordSentences(this.catalog);
      if(this.round){this.round=null;this.draft='';this.feedback=undefined;this.notice='The study catalog changed. Choose a word to start again.';}
    }
    return true;
  }
  snapshot() {
    if(!this.prepare())return null;
    const matches=sentenceMatches(this.words,this.query);
    return {total:this.words.length,matched:matches.length,words:matches.slice(0,this.limit)};
  }
  available(id: string): boolean { return this.prepare()&&this.words.some(word=>word.subject.id===id); }
  begin(id: string): boolean {
    if(!this.prepare())return false;
    const word=this.words.find(word=>word.subject.id===id);
    if(!word){this.notice='Sentence practice is not available for this word. Your current round is preserved.';return false;}
    if(this.round?.word.subject.id===id&&!this.round.closed)return true;
    this.round=beginWordSentence(word);this.draft='';this.feedback=undefined;this.notice='';return true;
  }
  help(kind: SentenceSupport): void { if(this.prepare()&&this.round)this.round=supportWordSentence(this.round,kind); }
  check(reveal=false): void {
    if(!this.prepare()||!this.round||this.round.result||(!reveal&&!this.draft.trim()))return;
    const result=submitWordSentence(this.round,reveal?'':this.draft);this.round=result.round;this.feedback=result.feedback;
  }
  finish(): void { if(this.prepare()&&this.round)this.round={...this.round,closed:true}; }
  restart(): void { if(this.prepare()&&this.round){this.round=beginWordSentence(this.round.word);this.draft='';this.feedback=undefined;} }
  chooseAnother(): void { if(this.prepare()){this.round=null;this.draft='';this.feedback=undefined;this.notice='';} }
  changed(): void { this.limit=12; }
  get openSession() {
    return this.prepare()&&this.round&&!this.round.closed?{view:'word-sentence' as const,label:'word sentence',remaining:1,review:false}:null;
  }
  clear(): void { this.owner=undefined;this.round=null;this.draft='';this.feedback=undefined;this.query='';this.limit=12;this.notice=''; }
}
