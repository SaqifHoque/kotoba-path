import { KanaInputDirective } from '../../shared/kana-input/kana-input.directive';
import { KanaInputHelpComponent } from '../../shared/kana-input/kana-input-help.component';
import { KanaInputService } from '../../shared/kana-input/kana-input.service';
import { StudyQuestsComponent } from '../quests/study-quests.component';
import { WordAudioComponent } from '../audio/word-audio.component';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { STAGES } from '../forge/forge-engine';
import { REVIEW_BATCH_SIZES } from './review-session';
import { ReviewSessionService } from './review-session.service';

@Component({selector: 'app-review-session', standalone: true, imports: [KanaInputDirective, KanaInputHelpComponent, StudyQuestsComponent, CommonModule, FormsModule, WordAudioComponent],
  templateUrl: './review-session.component.html', styleUrls: ['./review-session.component.scss']})
export class ReviewSessionComponent {
  @Input() returnTarget='Review';
  @Output() leave = new EventEmitter<void>();
  @Output() reviewsHome = new EventEmitter<void>();
  @Output() practiseMistakes = new EventEmitter<void>();
  @Output() explore = new EventEmitter<string>();
  @ViewChild('answer') private answer?: ElementRef<HTMLInputElement>;
  @ViewChild('feedbackHeading') private feedbackHeading?: ElementRef<HTMLElement>;
  @ViewChild('summaryHeading') private summaryHeading?: ElementRef<HTMLElement>;
  readonly stages = STAGES;
  readonly batchSizes = REVIEW_BATCH_SIZES;
  constructor(public readonly kana: KanaInputService, public readonly review: ReviewSessionService) {}
  get note(): string { const id = this.review.question?.subject.id; return id ? this.review.sync.state.value.forge.records[id]?.note ?? '' : ''; }
  get nextDue(): number | null {
    const times = Object.entries(this.review.sync.state.value.forge.records).filter(([id])=>this.review.includesSubject(id))
      .flatMap(([,record]) => (['meaning','reading'] as const).filter(skill=>this.review.includesSkill(skill)).map(skill=>record[skill]))
      .filter(track => track && track.due !== null && track.due > Date.now()).map(track => track!.due!);
    return times.length ? Math.min(...times) : null;
  }
  check(dontKnow = false): void {
    this.review.check(dontKnow);
    if (this.review.feedback && this.review.feedback.status !== 'retry') requestAnimationFrame(() => this.feedbackHeading?.nativeElement.focus());
  }
  next(): void { this.review.next(); this.focusNext(); }
  finish(): void { this.review.finish(); this.focusNext(); }
  begin(limit = Number(this.review.limit)): void { this.review.restart(limit); this.focusNext(); }
  private focusNext(): void {
    requestAnimationFrame(() => this.review.complete ? this.summaryHeading?.nativeElement.focus() : this.answer?.nativeElement.focus());
  }
}
