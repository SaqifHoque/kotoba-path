import { Injectable } from '@angular/core';
import { AccountService } from '../account/account.service';
import { StudySyncService } from '../learn/study-sync.service';
import { ForgeState, Subject } from '../forge/forge-engine';
import { QueueItem, defaultQueueFilters, queueMatches, reviewQueue } from './review-queue';
import { REVIEW_BATCH_SIZES, ReviewScope } from './review-session';

@Injectable({providedIn:'root'})
export class ReviewQueueService {
  filters=defaultQueueFilters();
  limit=20;
  batchSize=20;
  returnItem='';
  scrollY=0;
  notice='';
  private owner?: string;
  private cached?: {forge:ForgeState;subjects:Subject[];key:string;total:number;matched:QueueItem[];subject?:Subject};
  constructor(private readonly sync: StudySyncService,private readonly account: AccountService) {}
  get ready(): boolean { return this.sync.ready&&!this.account.changing; }
  reset(): void {
    this.filters=defaultQueueFilters();this.limit=20;this.batchSize=20;this.returnItem='';this.scrollY=0;
    this.notice='';this.owner=undefined;this.cached=undefined;
  }
  changed(): void { this.limit=20;this.returnItem='';this.scrollY=0;this.notice=''; }
  clearFilters(): void { this.filters=defaultQueueFilters();this.changed(); }
  focusSubject(id: string): boolean {
    if(!this.ready||!this.sync.forgeSubjects.some(subject=>subject.id===id))return false;
    this.snapshot();
    this.filters={...defaultQueueFilters(),timing:'all',subjectId:id};this.batchSize=20;this.changed();return true;
  }
  clearSubject(): void { delete this.filters.subjectId;this.changed(); }
  snapshot(now=Date.now()) {
    if(!this.ready)return null;
    if(this.owner!==this.account.account.id){this.reset();this.owner=this.account.account.id;}
    const forge=this.sync.state.value.forge,subjects=this.sync.forgeSubjects;
    const key=JSON.stringify([this.filters,Math.floor(now/10000)]);
    if(!this.cached||this.cached.forge!==forge||this.cached.subjects!==subjects||this.cached.key!==key){
      const all=reviewQueue(subjects,forge,now);
      this.cached={forge,subjects,key,total:all.length,matched:queueMatches(all,this.filters,now),subject:subjects.find(subject=>subject.id===this.filters.subjectId)};
    }
    const due=this.cached.matched.filter(item=>item.due).length;
    return {total:this.cached.total,matched:this.cached.matched.length,due,upcoming:this.cached.matched.length-due,
      items:this.cached.matched.slice(0,this.limit),subject:this.cached.subject};
  }
  scopeForBatch(): ReviewScope | null {
    if(!this.ready||this.owner!==this.account.account.id)return null;
    this.cached=undefined;this.notice='';
    const view=this.snapshot();
    if(!view)return null;
    if(!(REVIEW_BATCH_SIZES as readonly number[]).includes(this.batchSize)||!view.due){
      this.notice='No matching due questions are ready, or the batch size is unavailable. Your current typed batch is preserved.';return null;
    }
    const skill=this.filters.skill,kind=this.filters.kind;
    return {label:`${this.cached!.subject?'Subject queue · '+this.cached!.subject.text:'Queue selection · '+(kind==='all'?'all items':kind==='vocabulary'?'words':kind)} · ${skill==='all'?'meaning & reading':skill}`,
      subjectIds:[...new Set(this.cached!.matched.map(item=>item.subject.id))],...(skill==='all'?{}:{skills:[skill]})};
  }
}
