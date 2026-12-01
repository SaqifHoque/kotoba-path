const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const ts=require('typescript'),root=process.argv[2],k=require(path.join(root,'shared/kana-input/kana-input.js'));
for(const [input,expected] of Object.entries({hito:'ひと',nin:'にん',n:'ん',nn:'ん',konnichiha:'こんにちは',konnichiwa:'こんにちわ',gakkou:'がっこう',kya:'きゃ',shi:'し',"kan'i":'かんい',KATAKANA:'カタカナ','こーひー':'こーひー','コーヒー':'コーヒー','人':'人',' hito ひと! ':' ひと ひと! ',xyz:'xyz'}))assert.equal(k.kanaText(input),expected,input);
assert.deepEqual(k.kanaEdit('hito',4),{text:'ひと',start:2,end:2});
assert.deepEqual(k.kanaEdit('hito',0,4),{text:'ひと',start:0,end:2});
assert.deepEqual(k.kanaEdit('ひto',1,3),{text:'ひと',start:1,end:2});
assert.deepEqual(k.kanaEdit('',0),{text:'',start:0,end:0});
const checker=require(path.join(root,'features/learn/answer-checker.js'));
assert.equal(checker.checkReading('hito',['ひと']).status,'retry');
assert.equal(checker.checkReading(k.kanaText('hito'),['ひと']).status,'correct');
assert.equal(checker.checkReading(k.kanaText('hita'),['ひと']).status,'incorrect');
const source=fs.readFileSync(path.join(__dirname,'../src/app/shared/kana-input/kana-input.directive.ts'),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,experimentalDecorators:true}}).outputText;
const exported={};vm.runInNewContext(compiled,{exports:exported,require:id=>id==='@angular/core'?{Directive:()=>target=>target,Input:()=>()=>{},HostListener:()=>()=>{},forwardRef:x=>x}:id==='@angular/forms'?{NG_VALUE_ACCESSOR:Symbol('accessor')}:k});
const input={value:'',selectionStart:0,selectionEnd:0,selectionDirection:'none',disabled:false,readOnly:false,setSelectionRange(start,end,direction){this.selectionStart=start;this.selectionEnd=end;this.selectionDirection=direction;}};
const directive=new exported.KanaInputDirective({nativeElement:input}),changes=[];let touched=0;
directive.registerOnChange(v=>changes.push(v));directive.registerOnTouched(()=>touched++);
function type(value){input.value=value;input.selectionStart=input.selectionEnd=value.length;directive.input({isComposing:false});}
directive.appKanaInput=true;
type('konnichiha');assert.equal(input.value,'konnichiha');assert.equal(changes.at(-1),'konnichiha');
directive.key({key:'Enter',isComposing:false,keyCode:13});assert.equal(input.value,'こんにちは');assert.equal(changes.at(-1),input.value);assert.equal(input.selectionStart,5);
type('nin');directive.blur();assert.equal(input.value,'にん');assert.equal(touched,1);
type('nn');directive.key({key:'Enter',keyCode:13});assert.equal(input.value,'ん');
// During composition neither input, Enter nor blur may transform or publish partial text.
const count=changes.length;directive.startComposition();input.value='ni';directive.input({isComposing:true});directive.key({key:'Enter',isComposing:true,keyCode:229});directive.blur();assert.equal(input.value,'ni');assert.equal(changes.length,count);
input.value='ニン';directive.endComposition();assert.equal(input.value,'ニン');assert.equal(changes.at(-1),'ニン');
// A disabled toggle and meaning fields use the same accessor without conversion.
directive.appKanaInput=false;type('person');directive.blur();assert.equal(input.value,'person');
type('nin');directive.key({key:'Enter',keyCode:13});assert.equal(input.value,'nin');
directive.appKanaInput=true;const beforeWrite=changes.length;directive.writeValue('hito');assert.equal(input.value,'hito');assert.equal(changes.length,beforeWrite); // restored drafts are not silently edited
input.readOnly=true;directive.blur();assert.equal(input.value,'hito');assert.equal(changes.length,beforeWrite);input.readOnly=false;
directive.setDisabledState(true);directive.key({key:'Enter',keyCode:13});assert.equal(input.value,'hito');assert.equal(changes.length,beforeWrite);directive.setDisabledState(false);
// Selection replacement and final conversion retain a bounded caret/selection.
type('hito');input.selectionStart=0;input.selectionEnd=4;input.selectionDirection='backward';directive.blur();assert.equal(input.value,'ひと');assert.equal(input.selectionStart,0);assert.equal(input.selectionEnd,2);assert.equal(input.selectionDirection,'backward');
directive.writeValue(null);assert.equal(input.value,'');
console.log('PASS kana input: complete romaji, terminal n/nn, syllables, small kana, uppercase, native kana/kanji, caret/selection, Angular model/DOM parity, no conversion while editing/composing, Enter/blur, off/meaning mode, restored drafts and disabled/readonly guards.');
