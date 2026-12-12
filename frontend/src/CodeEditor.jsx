// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import Editor,{loader} from '@monaco-editor/react';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import 'monaco-editor/esm/vs/basic-languages/monaco.contribution';
import 'monaco-editor/esm/vs/language/typescript/monaco.contribution';
import 'monaco-editor/esm/vs/language/json/monaco.contribution';
import 'monaco-editor/esm/vs/language/css/monaco.contribution';
import 'monaco-editor/esm/vs/language/html/monaco.contribution';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import TsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import JsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import CssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import HtmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
self.MonacoEnvironment={getWorker(_id,label){if(['typescript','javascript'].includes(label))return new TsWorker();if(label==='json')return new JsonWorker();if(['css','scss','less'].includes(label))return new CssWorker();if(['html','handlebars','razor'].includes(label))return new HtmlWorker();return new EditorWorker();}};
loader.config({monaco});
monaco.editor.defineTheme('hope-dark',{base:'vs-dark',inherit:true,rules:[],colors:{'editor.background':'#10151d','editorLineNumber.foreground':'#68748d','editor.lineHighlightBackground':'#1c2233','editorCursor.foreground':'#33e7df','editor.selectionBackground':'#37466e'}});
export default function CodeEditor({value,onChange,mode,dark,font,onRun}){const actual=monaco.languages.getLanguages().some(x=>x.id===mode)?mode:'plaintext';return <Editor height="100%" language={actual} value={value} theme={dark?'hope-dark':'vs'} onChange={v=>onChange(v??'')} onMount={editor=>editor.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter,()=>onRun.current())} loading={<div className="editor-loading">Loading Monaco editor…</div>} options={{fontSize:font,minimap:{enabled:false},automaticLayout:true,padding:{top:14,bottom:14},wordWrap:'on',scrollBeyondLastLine:false,tabSize:4,quickSuggestions:true,suggestOnTriggerCharacters:true,accessibilitySupport:'auto',fontFamily:'JetBrains Mono, Fira Code, Consolas, monospace',fontLigatures:true}}/>;}
