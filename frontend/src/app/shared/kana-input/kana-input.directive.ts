import { Directive, ElementRef, HostListener, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { kanaEdit } from './kana-input';

/** Owns the form value as well as the DOM, so Angular grades the displayed text. */
@Directive({selector:'input[appKanaInput]',standalone:true,providers:[
  {provide:NG_VALUE_ACCESSOR,useExisting:forwardRef(()=>KanaInputDirective),multi:true}
]})
export class KanaInputDirective implements ControlValueAccessor {
  @Input() appKanaInput=false;
  private composing=false;
  private change: (value:string)=>void=()=>{};
  private touched: ()=>void=()=>{};
  constructor(private readonly element: ElementRef<HTMLInputElement>) {}
  writeValue(value: unknown): void { this.element.nativeElement.value=typeof value==='string'?value:''; }
  registerOnChange(change: (value:string)=>void): void { this.change=change; }
  registerOnTouched(touched: ()=>void): void { this.touched=touched; }
  setDisabledState(disabled: boolean): void { this.element.nativeElement.disabled=disabled; }
  @HostListener('compositionstart') startComposition(): void { this.composing=true; }
  @HostListener('compositionend') endComposition(): void { this.composing=false;this.update(); }
  @HostListener('input',['$event']) input(event: InputEvent): void { if(!this.composing&&!event.isComposing)this.update(); }
  @HostListener('keydown',['$event']) key(event: KeyboardEvent): void {
    if(event.key==='Enter'&&!event.isComposing&&event.keyCode!==229&&!this.composing)this.update(true);
  }
  @HostListener('blur') blur(): void { if(!this.composing)this.update(true);this.touched(); }
  private update(final = false): void {
    const input=this.element.nativeElement;
    if(input.disabled||input.readOnly)return;
    if(this.appKanaInput&&final) {
      const edit=kanaEdit(input.value,input.selectionStart??input.value.length,input.selectionEnd??input.value.length);
      if(edit.text!==input.value) {
        const direction=input.selectionDirection??'none';
        input.value=edit.text;input.setSelectionRange(edit.start,edit.end,direction);
      }
    }
    this.change(input.value);
  }
}
