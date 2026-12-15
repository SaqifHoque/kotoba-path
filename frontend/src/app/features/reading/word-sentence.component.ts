import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KanaInputDirective } from '../../shared/kana-input/kana-input.directive';
import { KanaInputHelpComponent } from '../../shared/kana-input/kana-input-help.component';
import { KanaInputService } from '../../shared/kana-input/kana-input.service';
import { WordAudioComponent } from '../audio/word-audio.component';
import { WordAudioService } from '../audio/word-audio.service';
import { WordSentence } from './word-sentence';
import { WordSentenceService } from './word-sentence.service';

@Component({selector:'app-word-sentence',standalone:true,imports:[CommonModule,FormsModule,KanaInputDirective,KanaInputHelpComponent,WordAudioComponent],
  templateUrl:'./word-sentence.component.html',styleUrls:['./word-sentence.component.scss']})
export class WordSentenceComponent {
  @Output() leave=new EventEmitter<void>();
  @Output() explore=new EventEmitter<string>();
  @ViewChild('answer') private answer?: ElementRef<HTMLInputElement>;
  @ViewChild('feedbackHeading') private feedback?: ElementRef<HTMLElement>;
  @ViewChild('summaryHeading') private summary?: ElementRef<HTMLElement>;
  constructor(public readonly practice: WordSentenceService,public readonly kana: KanaInputService,private readonly audio: WordAudioService) {}
  begin(id: string): void { this.audio.stop();if(this.practice.begin(id))this.focus(); }
  check(reveal=false): void { this.practice.check(reveal);if(this.practice.round?.result)this.focus(); }
  finish(): void { this.audio.stop();this.practice.finish();this.focus(); }
  restart(): void { this.audio.stop();this.practice.restart();this.focus(); }
  chooseAnother(): void { this.audio.stop();this.practice.chooseAnother(); }
  lookup(): void { const id=this.practice.round?.word.subject.id;if(id){this.practice.help('lookup');this.explore.emit(id);} }
  track(_index: number,word: WordSentence): string { return word.subject.id; }
  private focus(): void { requestAnimationFrame(()=>this.practice.round?.closed?this.summary?.nativeElement.focus():this.practice.round?.result?this.feedback?.nativeElement.focus():this.answer?.nativeElement.focus()); }
}
