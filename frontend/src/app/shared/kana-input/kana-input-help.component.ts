import { Component, Input } from '@angular/core';
import { KanaInputService } from './kana-input.service';

@Component({selector:'app-kana-input-help',standalone:true,template:`
  <div class="kana-help" [id]="helpId">
    <label [for]="helpId+'-toggle'"><input type="checkbox" [id]="helpId+'-toggle'" [checked]="kana.enabled" (change)="kana.enabled=$any($event.target).checked"> Convert romaji to kana</label>
    <p>Type romaji or use your Japanese keyboard. Romaji converts when you leave this reading field or press Enter, including a final n → ん. Turn conversion off to keep your input as typed. Shared across reading screens; resets on reload.</p>
  </div>`,styles:[`
    :host { display:block; font-size:.85rem; }
    .kana-help { padding:.75rem 0; }
    label { display:flex; align-items:center; gap:.6rem; min-height:44px; cursor:pointer; }
    input { width:1.2rem; height:1.2rem; flex:0 0 auto; }
    input:focus-visible { outline:3px solid #9b6500; outline-offset:3px; }
    p { line-height:1.5; margin:.25rem 0 .75rem; }
  `]})
export class KanaInputHelpComponent {
  @Input() helpId='kana-input-help';
  constructor(public readonly kana: KanaInputService) {}
}
