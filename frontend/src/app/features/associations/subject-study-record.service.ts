import { Injectable } from '@angular/core';
import { AccountService } from '../account/account.service';
import { StudySyncService } from '../learn/study-sync.service';
import { ForgeState, Subject } from '../forge/forge-engine';
import { subjectStudyRecord } from './subject-study-record';

@Injectable({providedIn:'root'})
export class SubjectStudyRecordService {
  private cached?: {owner:string;id:string;subjects:Subject[];forge:ForgeState;tick:number;view:ReturnType<typeof subjectStudyRecord>};
  constructor(private readonly sync: StudySyncService,private readonly account: AccountService) {}
  get ready(): boolean { return this.sync.ready&&!this.account.changing; }
  snapshot(id: string,now=Date.now()) {
    if(!this.ready)return null;
    const forge=this.sync.state.value.forge,subjects=this.sync.forgeSubjects,owner=this.account.account.id,tick=Math.floor(now/10000);
    if(this.cached?.owner===owner&&this.cached.id===id&&this.cached.subjects===subjects&&this.cached.forge===forge&&this.cached.tick===tick)return this.cached.view;
    const subject=subjects.find(subject=>subject.id===id);
    if(!subject)return null;
    const view=subjectStudyRecord(subject,forge,now);
    this.cached={owner,id,subjects,forge,tick,view};return view;
  }
}
