import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, ReactNode } from 'react';
import { hasApi, recognizeFormula, type FormulaRecognitionResponse } from './api';
import './App.css';

type IconName = 'upload' | 'image' | 'arrow' | 'copy' | 'download' | 'close' | 'check' | 'spark' | 'code' | 'clipboard';
const paths: Record<IconName, ReactNode> = {
 upload: <><path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 16v4h16v-4"/></>,
 image: <><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/></>,
 arrow: <path d="M4 12h16m-6-6 6 6-6 6"/>,
 copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></>,
 download: <><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></>,
 close: <path d="m6 6 12 12M18 6 6 18"/>, check: <path d="m5 12 4 4L19 6"/>,
 spark: <><path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2Z"/></>,
 code: <><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/></>,
 clipboard: <><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1"/><path d="M9 12h6m-6 4h6"/></>,
};
function Icon({name, size=20}: {name:IconName; size?:number}) {return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>}
function Fox(){return <svg viewBox="0 0 48 48" width="39" height="39" aria-hidden="true"><path fill="#d95f2d" d="M4 4 19 14h10L44 4l-3 25-17 15L7 29Z"/><path fill="#f2a15e" d="M4 4 19 14 7 29Zm40 0L29 14l12 15Z"/><path fill="#fff7e9" d="m7 29 17-8 17 8-17 15Z"/><path fill="#282620" d="m19 33 5 5 5-5-5-2Z"/><path stroke="#282620" strokeWidth="2.5" strokeLinecap="round" d="m12 24 5 2m19-2-5 2"/></svg>}
const MAX_BYTES = 20 * 1024 * 1024;
function App() {
 const [file,setFile] = useState<File|null>(null);
 const [preview,setPreview] = useState<string|null>(null);
 const [result,setResult] = useState<FormulaRecognitionResponse|null>(null);
 const [latex,setLatex] = useState('');
 const [error,setError] = useState('');
 const [notice,setNotice] = useState('');
 const [busy,setBusy] = useState(false);
 const [dragging,setDragging] = useState(false);
 const input = useRef<HTMLInputElement>(null);
 const output = useRef<HTMLTextAreaElement>(null);
 const request = useRef(0);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 const choose = useCallback((next:File|null)=>{
   if(!next)return;
   if(!next.type.startsWith('image/')){setError('Выберите изображение, например PNG, JPEG или WebP.');return;}
   if(next.size===0 || next.size>MAX_BYTES){setError('Размер изображения должен быть от 1 байта до 20 МБ.');return;}
   request.current++;setFile(next);setPreview(URL.createObjectURL(next));setResult(null);setLatex('');setError('');setNotice('');setBusy(false);
 },[]);
 useEffect(()=>{ const onPaste=(e:ClipboardEvent)=>{const items=Array.from(e.clipboardData?.items??[]);const item=items.find(i=>i.kind==='file'&&i.type.startsWith('image/'));if(item){const f=item.getAsFile();if(f){e.preventDefault();choose(f);}}};window.addEventListener('paste',onPaste);return()=>window.removeEventListener('paste',onPaste);},[choose]);
 function loadDemo(){
   const sample = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="220" viewBox="0 0 640 220"><rect width="640" height="220" fill="white"/><text x="320" y="132" font-size="56" font-family="serif" text-anchor="middle" fill="#222">x² + 2x + 1 = (x + 1)²</text></svg>`;
   choose(new File([sample], 'example.svg', {type:'image/svg+xml'}));
   setResult({latex:'x^{2} + 2x + 1 = (x + 1)^{2}',engine:'Демо',warnings:[]});
   setLatex('x^{2} + 2x + 1 = (x + 1)^{2}');
   setNotice('Демонстрационный пример: заранее подготовленный LaTeX, без вызова модели.');
 }
 function clear(){request.current++;setFile(null);setPreview(null);setResult(null);setLatex('');setError('');setNotice('');setBusy(false);if(input.current)input.current.value='';}
 function drop(e:DragEvent){e.preventDefault();setDragging(false);choose(e.dataTransfer.files[0]??null);}
 function select(e:ChangeEvent<HTMLInputElement>){choose(e.target.files?.[0]??null);e.target.value='';}
 async function recognize(){if(!file||busy||!hasApi)return;const id=++request.current;setBusy(true);setError('');setNotice('');setResult(null);setLatex('');try{const data=await recognizeFormula(file);if(id!==request.current)return;setResult(data);setLatex(data.latex??'');if(!data.latex?.trim())setNotice('Модель вернула пустой результат. Попробуйте более чёткое изображение.');}catch(e){if(id===request.current)setError(e instanceof Error?e.message:'Не удалось распознать изображение.');}finally{if(id===request.current)setBusy(false);}}
 async function copy(){if(!latex)return;try{await navigator.clipboard.writeText(latex);setNotice('LaTeX скопирован');}catch{output.current?.focus();output.current?.select();setNotice('Выделили код. Нажмите Ctrl+C или ⌘C, чтобы скопировать.');}}
 function download(){const url=URL.createObjectURL(new Blob([latex],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=(file?.name.replace(/\.[^.]+$/,'')||'formula')+'.tex';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <div className="site"><header className="header"><div className="shell header-inner"><a className="brand" href="#top" aria-label="ЛисТех, главная"><Fox/><span>Лис<span className="brand-accent">Тех</span><small>LISTEX</small></span></a><nav aria-label="Навигация"><a href="#workspace">Распознавание</a><a href="#how">Как это работает</a></nav><span className="prototype"><span/> Прототип</span></div></header>
 <main id="top" className="shell"><section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> ИНСТРУМЕНТ ДЛЯ НАУКИ И ОБРАЗОВАНИЯ</div><h1>Формулы —<br/> <em>в цифровой вид.</em></h1><p>Превращайте изображения математических формул в редактируемый LaTeX. Меньше ручного набора, больше времени на главное.</p></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="art-card paper"><span className="art-label">ИЗОБРАЖЕНИЕ</span><div className="equation">∫<sub>0</sub><sup>∞</sup> e<sup>−x²</sup> dx = <span className="fraction"><span>√π</span><span>2</span></span></div><span className="paper-lines"/></div><div className="art-arrow"><Icon name="spark" size={23}/></div><div className="art-card code"><span className="art-label">LATEX</span><code>{'\\int_0^\\infty e^{-x^2}\\,dx' }<br/>{'= \\frac{\\sqrt{\\pi}}{2}'}</code></div></div></section>
 {!hasApi&&<aside className="demo-banner"><div><strong>Демонстрационная версия</strong><p>Сервер распознавания пока не подключён. Можно загрузить изображение для предпросмотра или открыть готовый пример с редактируемым LaTeX.</p></div><button className="secondary" onClick={loadDemo}>Открыть пример</button></aside>}
 <section id="workspace" className="workspace" aria-label="Распознавание формул"><div className="workspace-top"><div><div className="section-kicker">РАБОЧАЯ ОБЛАСТЬ</div><h2>Распознавание формул</h2></div><span className="workspace-meta"><Icon name="spark" size={16}/> На основе нейросети</span></div><div className="panels"><section className="panel"><div className="panel-head"><div className="panel-title"><span className="step">01</span><div><h3>Исходное изображение</h3><p>Фото, скриншот или фрагмент документа</p></div></div>{file&&<button className="icon-button" onClick={clear} aria-label="Удалить изображение" title="Удалить изображение"><Icon name="close"/></button>}</div><input ref={input} type="file" accept="image/*" className="file-input" onChange={select} aria-label="Выбрать изображение"/><div className={'drop-zone'+(dragging?' dragging':'')+(file?' has-file':'')} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={drop}>
 {preview&&file?<><div className="preview-image"><img src={preview} alt="Загруженная формула" onError={()=>setError('Не удалось показать изображение. Попробуйте PNG или JPEG.')}/></div><div className="file-info"><Icon name="image" size={17}/><span title={file.name}>{file.name}</span><small>{(file.size/1024).toFixed(0)} КБ</small><button className="text-button" onClick={()=>input.current?.click()}>Заменить</button></div></>:<><div className="upload-symbol"><Icon name="upload" size={28}/></div><strong>Перетащите изображение сюда</strong><span>или выберите файл с устройства</span><button className="secondary" onClick={()=>input.current?.click()}>Выбрать файл</button><small>PNG, JPG, WebP · до 20 МБ</small></>}
 </div><div className="upload-tip"><Icon name="clipboard" size={16}/> Можно вставить скриншот: <kbd>Ctrl</kbd> + <kbd>V</kbd></div><button className="primary" disabled={!file||busy||!hasApi} onClick={recognize}>{busy?<><span className="spinner"/> Распознаём формулу…</>:<>Распознать формулу <Icon name="arrow"/></>}</button>{error&&<div role="alert" className="error">{error}</div>}</section>
 <section className="panel result-panel"><div className="panel-head"><div className="panel-title"><span className="step">02</span><div><h3>Результат LaTeX</h3><p>Проверьте и при необходимости отредактируйте</p></div></div></div><div className="editor"><div className="editor-top"><span><Icon name="code" size={16}/> formula.tex</span><span>{result?result.engine:'LaTeX'}</span></div>{busy?<div className="editor-empty"><span className="spinner"/><strong>Обрабатываем изображение</strong><p>Первый запуск модели может занять больше времени.</p></div>:result?<textarea ref={output} value={latex} onChange={e=>{setLatex(e.target.value);setNotice('')}} spellCheck={false} aria-label="Редактируемый LaTeX" placeholder="Введите LaTeX…"/>:<div className="editor-empty"><div className="empty-code"><Icon name="code" size={29}/></div><strong>Здесь появится ваш LaTeX</strong><p>Загрузите изображение и запустите распознавание.</p></div>}</div><div className="result-note" aria-live="polite">{notice|| (result?.engine==='Демо'?'Демонстрационный пример, не результат распознавания.':result?'Результат можно редактировать прямо в поле.':'Исходный код готов к копированию после распознавания.')}</div><div className="result-actions"><button className="secondary" disabled={!latex||busy} onClick={copy}><Icon name={notice==='LaTeX скопирован'?'check':'copy'}/> Копировать</button><button className="secondary" disabled={!latex||busy} onClick={download}><Icon name="download"/> Скачать .tex</button></div>{!!result?.warnings?.length&&<div className="warnings"><strong>Замечания модели</strong><ul>{result.warnings.map((w,i)=><li key={i}>{w}</li>)}</ul></div>}</section></div></section>
 <section id="how" className="how"><div className="how-intro"><div className="section-kicker">ПРОСТОЙ ПРОЦЕСС</div><h2>От изображения до кода</h2></div><div className="how-grid">{([{icon:'image',title:'Загрузите',desc:'Выберите снимок формулы или вставьте скриншот.'},{icon:'spark',title:'Распознайте',desc:'Нейросеть преобразует изображение в LaTeX.'},{icon:'code',title:'Используйте',desc:'Отредактируйте код и перенесите его в документ.'}] as const).map((s,i)=><div className="how-item" key={s.title}><span className="how-icon"><Icon name={s.icon}/></span><div><h3>{s.title}</h3><p>{s.desc}</p></div><span className="how-num">0{i+1}</span></div>)}</div></section></main><footer><div className="shell footer-inner"><span><b>ЛисТех</b> / OCR для науки и образования</span><span>Исследовательский прототип · Проверяйте результат модели</span></div></footer></div>
}
export default App;
