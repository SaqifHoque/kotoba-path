import { WordSentenceComponent } from './features/reading/word-sentence.component';
import { WordSentenceService } from './features/reading/word-sentence.service';
import { ReviewQueueComponent } from './features/reviews/review-queue.component';
import { ReviewQueueService } from './features/reviews/review-queue.service';
import { KanjiComparisonComponent } from './features/associations/kanji-comparison.component';
import { KanjiComparisonService } from './features/associations/kanji-comparison.service';
import { TroubleSpotsComponent } from './features/reviews/trouble-spots.component';
import { TroubleSpotsService } from './features/reviews/trouble-spots.service';
import { MistakePracticeComponent } from './features/reviews/mistake-practice.component';
import { MistakePracticeService } from './features/reviews/mistake-practice.service';
import { MemoryLibraryService } from './features/memory/memory-library.service';
import { MemoryLibraryComponent } from './features/memory/memory-library.component';
import { PersonalMemoryService } from './features/memory/personal-memory.service';
import { ChapterProgressService } from './features/chapters/chapter-progress.service';
import { ReadingPracticeComponent } from './features/reading/reading-practice.component';
import { ReadingPracticeService } from './features/reading/reading-practice.service';
import { WordAudioService } from './features/audio/word-audio.service';
import { ReviewSessionComponent } from './features/reviews/review-session.component';
import { ReviewSessionService } from './features/reviews/review-session.service';
import { AssociationExplorerComponent } from './features/associations/association-explorer.component';
import { GuidedLessonComponent } from './features/chapters/guided-lesson.component';
import { GuidedLessonService } from './features/chapters/guided-lesson.service';
import { StudyHubComponent } from './features/study/study-hub.component';
import { OpenSession, StudySection, sectionFor, isReviewAction } from './features/study/study-overview';
import { SettingsComponent } from './features/settings/settings.component';
import { SaveStatusComponent } from './features/settings/save-status.component';
import { DEMO_MODE } from './demo-mode';
import { Component, OnDestroy, OnInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { NgIf } from '@angular/common';
import { Subscription } from 'rxjs';
import { StudyCatalogService } from './core/services/study-catalog.service';
import { KanjiCard } from './features/learn/kanji-engine';
import { StudyHomeComponent } from './features/home/study-home.component';
import { StudyAction, StudyLaunch, StudyView, actionView } from './features/home/study-home';
import { ReviewHistoryComponent } from './features/learn/review-history.component';
import { AccountService } from './features/account/account.service';
import { KanjiPathComponent } from './features/learn/kanji-path.component';
import { EncyclopediaComponent } from './features/encyclopedia/encyclopedia.component';
import { ForgeComponent } from './features/forge/forge.component';

@Component({selector: 'app-root', standalone: true,
  imports: [WordSentenceComponent, ReviewQueueComponent, KanjiComparisonComponent, TroubleSpotsComponent, MistakePracticeComponent, MemoryLibraryComponent, ReadingPracticeComponent, ReviewSessionComponent, AssociationExplorerComponent, GuidedLessonComponent, StudyHubComponent, SaveStatusComponent, SettingsComponent, StudyHomeComponent, ReviewHistoryComponent, NgIf, KanjiPathComponent, EncyclopediaComponent, ForgeComponent],
  templateUrl: './app.component.html', styleUrls: ['./app.component.scss']})
export class AppComponent implements OnInit, OnDestroy {
  readonly demoMode = DEMO_MODE;
  wordSentenceReturn: StudyView='library';
  private wordSentenceExplorer?: {id:string;returnView:StudyView};
  typedReviewReturn: 'reviews'|'review-queue'='reviews';
  comparisonReturn: StudyView = 'library';
  private comparisonExplorer?: {id:string;returnView:StudyView};
  readingReturn: StudyView = 'learning';
  associationId = 'k:休';
  associationReturn: StudyView = 'library';
  menuOpen = false; view: StudyView = 'home'; section: StudySection = 'home'; pathVisited = false; forgeVisited = false;
  @ViewChild(KanjiPathComponent) private path?: KanjiPathComponent;
  @ViewChild(ForgeComponent) private forge?: ForgeComponent;
  private lastSessionView: OpenSession['view']|null = null;
  cards: KanjiCard[] = []; loading = true; error = ''; launch: StudyLaunch | null = null;
  readonly titles: Record<StudyView, string> = {'word-sentence':'Words in sentences','review-queue':'Typed review queue','kanji-comparison':'Compare similar kanji','trouble-spots':'Trouble spots','mistake-practice':'Mistake practice','memory-library':'My memory aids','reading-practice':'Reading practice','typed-review':'Scheduled typed review',associations:'Kanji & word explorer',guided:'Guided chapter',home:'Your study day',learn:'Your kanji journey',forge:'Kanji Forge',catalog:'Visual reference',history:'Review history',settings:'Profile',learning:'Learn',reviews:'Review',library:'Library'};
  readonly subtitles: Record<StudyView, string> = {'word-sentence':'Read · recall · understand','review-queue':'Preview · choose · recall','kanji-comparison':'Notice · compare · connect','trouble-spots':'Notice · connect · practise','mistake-practice':'Retry · understand · remember','memory-library':'My memory aids','reading-practice':'Reading practice','typed-review':'Recall · feedback · next review',associations:'Shapes · kanji · words',guided:'Study · recall · remember',home:'A clear next step',learn:'Learn · recall · repeat',forge:'Learn · temper · master',catalog:'Reading encyclopedia',history:'Your saved attempts',settings:'Account · data & privacy',learning:'Your next lesson',reviews:'Strengthen what you know',library:'Explore Japanese'};
  @ViewChild('mainContent') private content?: ElementRef<HTMLElement>;
  @ViewChild('menuToggle') private menuToggle?: ElementRef<HTMLButtonElement>;
  private readonly media=window.matchMedia('(max-width:850px)');
  compactNavigation=this.media.matches;
  private readonly navChanged=()=>{this.compactNavigation=this.media.matches;this.menuOpen=false;};
  private nextLaunch = 0; private subscription?: Subscription;
  constructor(private readonly wordSentences: WordSentenceService, private readonly queue: ReviewQueueService, private readonly comparison: KanjiComparisonService, private readonly troubleSpots: TroubleSpotsService, public readonly mistakePractice: MistakePracticeService, private readonly memoryLibrary: MemoryLibraryService, private readonly memory: PersonalMemoryService, private readonly chapterProgress: ChapterProgressService, public readonly reading: ReadingPracticeService, private readonly audio: WordAudioService, public readonly reviews: ReviewSessionService, public readonly lessons: GuidedLessonService, public readonly account: AccountService, private readonly catalog: StudyCatalogService) {}
  ngOnInit(): void { this.media.addEventListener('change',this.navChanged);this.loadCatalog(); }
  loadCatalog(): void {
    this.loading = true; this.error = ''; this.subscription?.unsubscribe();
    this.subscription = this.catalog.load().subscribe({next: cards => {this.cards = cards; this.loading = false;},
      error: () => {this.loading = false; this.error = 'Your study catalog could not be loaded. Check your connection and retry.';}});
  }
  navigate(view: StudyView): void {
    this.audio.stop();
    if (view === 'associations' && this.view !== 'associations') this.associationReturn = this.view;
    this.view = view; this.section = sectionFor(view); this.menuOpen = false; this.launch = null;
    if (view === 'learn') this.pathVisited = true;
    if (view === 'forge') this.forgeVisited = true;
    this.focusContent();
  }
  start(action: StudyAction): void {
    this.audio.stop();
    if (action === 'forge-reviews') { this.startTypedReviews(); return; }
    this.view = actionView(action); this.section = isReviewAction(action)?'reviews':'learning'; this.menuOpen = false;
    if (this.view === 'learn') this.pathVisited = true;
    if (this.view === 'forge') this.forgeVisited = true;
    this.lastSessionView=this.view as 'learn'|'forge';
    this.launch = {id: ++this.nextLaunch, action};
    this.focusContent();
  }
  startMistakePractice(): void {
    if (!this.mistakePractice.begin()) return;
    this.lastSessionView='mistake-practice';this.navigate('mistake-practice');
  }
  startTroublePractice(): void {
    if (!this.troubleSpots.ready || !this.mistakePractice.beginTroubleSpots(this.troubleSpots.filters)) return;
    this.lastSessionView='mistake-practice';this.navigate('mistake-practice');
  }
  startChapterReviews(): void {
    const progress = this.chapterProgress.snapshot();
    if (!progress) return;
    this.reviews.begin(20,{label:this.chapterProgress.chapter.title,subjectIds:progress.subjectIds});
    if (!this.reviews.allowed) return;
    this.typedReviewReturn='reviews';
    this.lastSessionView = 'typed-review'; this.navigate('typed-review');
  }
  startTypedReviews(limit = 20): void {
    this.reviews.begin(limit);
    if (!this.reviews.allowed) return;
    this.typedReviewReturn='reviews';
    this.lastSessionView = 'typed-review'; this.navigate('typed-review');
  }
  openWordSentence(id?: string): void {
    if(!this.wordSentences.snapshot()||(id&&!this.wordSentences.begin(id)))return;
    const ownExplorer=this.view==='associations'&&this.associationReturn==='word-sentence';
    if(this.view!=='word-sentence'&&!ownExplorer){
      this.wordSentenceReturn=this.view;
      this.wordSentenceExplorer=this.view==='associations'?{id:this.associationId,returnView:this.associationReturn}:undefined;
    }
    this.lastSessionView='word-sentence';this.navigate('word-sentence');
  }
  returnFromWordSentence(): void {
    this.navigate(this.wordSentenceReturn);
    if(this.wordSentenceReturn==='associations'&&this.wordSentenceExplorer){
      this.associationId=this.wordSentenceExplorer.id;this.associationReturn=this.wordSentenceExplorer.returnView;
    }
  }
  openSubjectQueue(id: string): void {
    if(this.queue.focusSubject(id))this.navigate('review-queue');
  }
  startQueueReviews(): void {
    const scope=this.queue.scopeForBatch();
    if(!scope)return;
    this.reviews.begin(this.queue.batchSize,scope);
    if(!this.reviews.allowed)return;
    this.typedReviewReturn='review-queue';this.lastSessionView='typed-review';this.navigate('typed-review');
  }
  compareKanji(id?: string): void {
    if (!this.comparison.open(id)) return;
    const returningFromComparison=this.view==='associations'&&this.associationReturn==='kanji-comparison';
    if (this.view!=='kanji-comparison'&&!returningFromComparison) {
      this.comparisonReturn=this.view;
      this.comparisonExplorer=this.view==='associations'?{id:this.associationId,returnView:this.associationReturn}:undefined;
    }
    this.navigate('kanji-comparison');
  }
  returnFromComparison(): void {
    this.navigate(this.comparisonReturn);
    if (this.comparisonReturn==='associations'&&this.comparisonExplorer) {
      this.associationId=this.comparisonExplorer.id;this.associationReturn=this.comparisonExplorer.returnView;
    }
  }
  explore(id: string): void { this.associationId = id; this.navigate('associations'); }
  get associationReturnLabel(): string {
    if (this.associationReturn === 'word-sentence') return 'Return to word sentence';
    if (this.associationReturn === 'review-queue') return 'Return to queue preview';
    if (this.associationReturn === 'kanji-comparison') return 'Return to kanji comparison';
    if (this.associationReturn === 'trouble-spots') return 'Return to trouble spots';
    if (this.associationReturn === 'mistake-practice') return 'Return to mistake practice';
    if (this.associationReturn === 'memory-library') return 'Return to my memory aids';
    if (this.associationReturn === 'reading-practice') return 'Return to reading practice';
    if (this.associationReturn === 'typed-review') return 'Return to review session';
    return this.associationReturn === 'guided' ? 'Return to guided chapter' : this.associationReturn === 'learning' ? 'Return to Learn' : 'Return to Library';
  }
  startReading(wordId?: string): void {
    if (!this.reading.canStart) return;
    this.readingReturn = this.view;
    if (wordId || !this.reading.allowed || !this.reading.session || this.reading.session.closed) this.reading.begin(wordId);
    this.lastSessionView = 'reading-practice'; this.navigate('reading-practice');
  }
  returnFromReading(): void {
    this.navigate(this.readingReturn);
    if (this.readingReturn === 'guided') this.lastSessionView = 'guided';
  }
  startGuided(): void {
    this.lessons.restore();
    if (!this.lessons.allowed) return;
    if (!this.lessons.session || this.lessons.completed) this.lessons.begin();
    this.lastSessionView = 'guided';
    this.navigate('guided');
  }
  get openSessions(): OpenSession[] { return [this.wordSentences.openSession,this.path?.openSession,this.forge?.openSession,this.lessons.openSession,this.reviews.openSession,this.reading.openSession,this.mistakePractice.openSession].filter((s):s is OpenSession=>!!s); }
  get currentSession(): OpenSession | null { return this.openSessions.find(s=>s.view===this.lastSessionView)??this.openSessions[0]??null; }
  resume(session: OpenSession): void {
    this.navigate(session.view);this.section=session.review?'reviews':'learning';this.lastSessionView=session.view;
  }
  resetSessions(): void { this.wordSentences.clear();this.wordSentenceReturn='library';this.wordSentenceExplorer=undefined;this.queue.reset();this.typedReviewReturn='reviews';this.comparison.reset();this.comparisonExplorer=undefined;this.comparisonReturn='library';this.troubleSpots.reset();this.mistakePractice.clear();this.memoryLibrary.reset();this.memory.clear();this.audio.stop();this.reading.clear();this.reviews.clear();this.lessons.clear();this.pathVisited=false;this.forgeVisited=false;this.launch=null;this.lastSessionView=null; }
  launched(id: number): void { if (this.launch?.id === id) this.launch = null; }
  toggleNavigation(): void { this.menuOpen=!this.menuOpen; }
  @HostListener('document:keydown.escape') closeNavigation(): void {
    if(this.menuOpen){this.menuOpen=false;this.menuToggle?.nativeElement.focus();}
  }
  @HostListener('window:beforeunload', ['$event'])
  protectMemoryDrafts(event: BeforeUnloadEvent): void {
    if (this.memory.hasUnsaved) { event.preventDefault(); event.returnValue = ''; }
  }
  private focusContent(): void { requestAnimationFrame(()=>this.content?.nativeElement.focus({preventScroll:true})); }
  ngOnDestroy(): void { this.audio.stop();this.subscription?.unsubscribe();this.media.removeEventListener('change',this.navChanged); }
}
