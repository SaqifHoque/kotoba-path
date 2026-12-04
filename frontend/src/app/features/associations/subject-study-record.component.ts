import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { StudyTrack } from './subject-study-record';
import { SubjectStudyRecordService } from './subject-study-record.service';

@Component({selector:'app-subject-study-record',standalone:true,imports:[CommonModule],
  templateUrl:'./subject-study-record.component.html',styleUrls:['./subject-study-record.component.scss']})
export class SubjectStudyRecordComponent implements OnInit,OnDestroy {
  @Input() subjectId='';
  @Output() schedule=new EventEmitter<string>();
  now=Date.now();
  private timer?: ReturnType<typeof setInterval>;
  constructor(public readonly record: SubjectStudyRecordService) {}
  ngOnInit(): void { this.timer=setInterval(()=>this.now=Date.now(),10000); }
  trackSkill(_index: number,track: StudyTrack): string { return track.skill; }
  ngOnDestroy(): void { if(this.timer)clearInterval(this.timer); }
}
