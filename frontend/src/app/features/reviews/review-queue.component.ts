import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { STAGES } from '../forge/forge-engine';
import { QueueItem } from './review-queue';
import { ReviewQueueService } from './review-queue.service';

@Component({selector:'app-review-queue',standalone:true,imports:[CommonModule,FormsModule],
  templateUrl:'./review-queue.component.html',styleUrls:['./review-queue.component.scss']})
export class ReviewQueueComponent implements OnInit,AfterViewInit,OnDestroy {
  @Output() explore=new EventEmitter<string>();
  @Output() start=new EventEmitter<void>();
  @Output() leave=new EventEmitter<void>();
  @ViewChild('title') private title?: ElementRef<HTMLElement>;
  readonly stages=STAGES;
  now=Date.now();
  private timer?: ReturnType<typeof setInterval>;
  private frame?: number;
  constructor(public readonly queue: ReviewQueueService) {}
  ngOnInit(): void { this.timer=setInterval(()=>this.now=Date.now(),10000); }
  ngAfterViewInit(): void {
    if(!this.queue.returnItem)return;
    this.frame=requestAnimationFrame(()=>{
      this.frame=undefined;const row=document.getElementById('queue-'+this.queue.returnItem);
      (row??this.title?.nativeElement)?.focus({preventScroll:true});window.scrollTo(0,row?this.queue.scrollY:0);
    });
  }
  open(item: QueueItem): void {
    this.queue.returnItem=this.track(0,item);this.queue.scrollY=window.scrollY;this.explore.emit(item.subject.id);
  }
  track(_index: number,item: QueueItem): string { return item.subject.id+':'+item.skill; }
  kind(item: QueueItem): string { return item.subject.kind==='vocabulary'?'Word':item.subject.kind==='radical'?'Dictionary radical':'Kanji'; }
  ngOnDestroy(): void { if(this.timer)clearInterval(this.timer);if(this.frame!==undefined)cancelAnimationFrame(this.frame); }
}
