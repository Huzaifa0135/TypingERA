import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { LessonEngine } from "../../engine/lesson-engine";
import { playErrorSound, playKeySound } from "../../data/audio-service";
import { formatElapsed } from "../../utils/format";

export interface TypingProgress {
  wpm: number; accuracy: number; errors: number; index: number;
  progress: number; elapsedMs: number;
  correctChars: number; totalChars: number;
  errorCountByKey: Record<string, number>;
}
interface Props {
  targetText: string; resetKey?: number; soundOn?: boolean;
  /** Compact paragraph: only ~3 lines visible, text scrolls as you type. */
  compact?: boolean;
  /** When false, typing is locked (e.g. test not started / finished). */
  enabled?: boolean;
  autoFocus?: boolean;
  onComplete: (wpm:number,accuracy:number,errorCountByKey:Record<string,number>,events:{key:string;timestamp:number;correct:boolean}[])=>void;
  onProgress?: (p:TypingProgress)=>void;
  /** Called when user is near the end so caller can append more text (timed test). */
  onNearEnd?: ()=>void;
  /** Zen Mode: no timer/WPM/progress shown, gentle colours, no error buzz. */
  zen?: boolean;
}
const LINE_H = 1.75;
export function TypingArea({targetText,resetKey=0,soundOn=true,compact=true,enabled=true,autoFocus=false,onComplete,onProgress,onNearEnd,zen=false}:Props){
  const engineRef=useRef(new LessonEngine({targetText}));
  const prevTextRef=useRef(targetText);
  const cb=useRef({onComplete,onProgress,onNearEnd}); cb.current={onComplete,onProgress,onNearEnd};
  const inputRef=useRef<HTMLInputElement>(null);
  const textRef=useRef<HTMLParagraphElement>(null);
  const charRefs=useRef<Array<HTMLSpanElement|null>>([]);
  const [currentIndex,setCurrentIndex]=useState(0);
  const [wrong,setWrong]=useState<Set<number>>(new Set());
  const [stats,setStats]=useState({wpm:0,accuracy:100,errors:0});
  const statsRef=useRef(stats); statsRef.current=stats;
  const [elapsedMs,setElapsedMs]=useState(0);
  const [startedAt,setStartedAt]=useState<number|null>(null);
  const startedRef=useRef<number|null>(null);
  const [focused,setFocused]=useState(false);
  const [caret,setCaret]=useState<{x:number;y:number;h:number}|null>(null);
  const [lineOffset,setLineOffset]=useState(0);
  const doneRef=useRef(false);
  const nearEndFiredFor=useRef(0);

  const emit=useCallback((index:number)=>{
    const s=engineRef.current.getStats();
    cb.current.onProgress?.({wpm:s.wpm,accuracy:s.accuracy,errors:s.totalChars-s.correctChars,index,
      progress:engineRef.current.getTargetText().length?index/engineRef.current.getTargetText().length:0,
      elapsedMs:startedRef.current?Date.now()-startedRef.current:0,
      correctChars:s.correctChars,totalChars:s.totalChars,errorCountByKey:s.errorCountByKey});
  },[]);

  const reset=useCallback(()=>{
    engineRef.current=new LessonEngine({targetText:prevTextRef.current});
    doneRef.current=false; nearEndFiredFor.current=0;
    setCurrentIndex(0); setWrong(new Set()); setStats({wpm:0,accuracy:100,errors:0});
    setElapsedMs(0); setStartedAt(null); startedRef.current=null; setLineOffset(0);
  },[]);
  useEffect(()=>{reset();},[reset,resetKey]);
  // Append support: if new text extends old, keep typing state.
  useEffect(()=>{
    const prev=prevTextRef.current;
    if(targetText===prev) return;
    if(targetText.startsWith(prev)&&prev.length>0){ engineRef.current.extendText(targetText); }
    else { prevTextRef.current=targetText; reset(); return; }
    prevTextRef.current=targetText;
  },[targetText,reset]);
  useEffect(()=>{ if(autoFocus&&enabled) inputRef.current?.focus(); },[autoFocus,enabled,resetKey]);

  useEffect(()=>{
    if(startedAt===null) return;
    const t=window.setInterval(()=>{ setElapsedMs(Date.now()-startedAt); emit(engineRef.current.getCurrentIndex()); },250);
    return ()=>window.clearInterval(t);
  },[startedAt,emit]);

  const fontPx=22;
  const measure=useCallback(()=>{
    const c=textRef.current; const el=charRefs.current[currentIndex]??charRefs.current[targetText.length-1];
    if(!c||!el) return;
    const cr=c.getBoundingClientRect(), r=el.getBoundingClientRect();
    const y=r.top-cr.top;
    setCaret({x:r.left-cr.left,y,h:r.height});
    if(compact){ const lh=fontPx*LINE_H; setLineOffset(Math.max(0,Math.floor(y/lh-0.5)*lh)); }
  },[currentIndex,targetText.length,compact]);
  useLayoutEffect(measure,[measure,targetText]);
  useEffect(()=>{ window.addEventListener("resize",measure); document.fonts?.ready.then(measure).catch(()=>undefined);
    return ()=>window.removeEventListener("resize",measure); },[measure]);

  const handleChar=useCallback((key:string)=>{
    if(!enabled||doneRef.current||key.length!==1) return;
    const engine=engineRef.current; const before=engine.getCurrentIndex();
    const expected=engine.getTargetText()[before]; if(expected===undefined) return;
    const correct=key===expected;
    if(startedRef.current===null){ const now=Date.now(); startedRef.current=now; setStartedAt(now); }
    engine.handleKey(key);
    const idx=engine.getCurrentIndex(); setCurrentIndex(idx);
    if(!correct){ setWrong(p=>new Set(p).add(before)); if(soundOn&&!zen) playErrorSound(); }
    else if(soundOn) playKeySound();
    const s=engine.getStats(); setStats({wpm:s.wpm,accuracy:s.accuracy,errors:s.totalChars-s.correctChars});
    emit(idx);
    const remaining=engine.getTargetText().length-idx;
    if(remaining<120&&nearEndFiredFor.current!==engine.getTargetText().length){
      nearEndFiredFor.current=engine.getTargetText().length; cb.current.onNearEnd?.();
    }
    if(engine.isComplete()){ doneRef.current=true; cb.current.onComplete(s.wpm,s.accuracy,s.errorCountByKey,engine.getEvents()); }
  },[enabled,soundOn,emit,zen]);

  useEffect(()=>{
    const h=(e:KeyboardEvent)=>{
      if(e.metaKey||e.ctrlKey||e.altKey) return;
      const t=e.target as HTMLElement|null;
      if(t&&(t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable||(t.tagName==="INPUT"&&t!==inputRef.current))) return;
      if(t?.tagName==="BUTTON"&&e.key===" ") return;
      if(e.key.length!==1) return;
      e.preventDefault(); handleChar(e.key);
    };
    window.addEventListener("keydown",h); return ()=>window.removeEventListener("keydown",h);
  },[handleChar]);

  const progress=targetText.length?Math.round(currentIndex/targetText.length*100):0;
  const wordBounds=useMemo(()=>{ let s=currentIndex; while(s>0&&targetText[s-1]!==" ")s--;
    let e=currentIndex; while(e<targetText.length&&targetText[e]!==" ")e++; return{start:s,end:e}; },[currentIndex,targetText]);

  return (
    <div>
      <div role="button" tabIndex={0} aria-label="Typing area. Click and start typing."
        className={`relative cursor-text rounded-2xl border bg-[#F8FAFF] px-5 py-5 transition-colors sm:px-7 ${focused?"border-indigo-300 ring-4 ring-indigo-100":"border-slate-200"}`}
        onClick={()=>inputRef.current?.focus()}>
        <input ref={inputRef} className="pointer-events-none absolute h-0 w-0 opacity-0" aria-label="Typing input"
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
          onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
          onChange={e=>{const v=e.target.value; if(v)handleChar(v[v.length-1]); e.target.value="";}} />
        {!zen&&<div className="mb-2 flex items-center justify-between text-xs">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-bold tracking-widest ${startedAt?"bg-indigo-100 text-indigo-700":"bg-slate-100 text-slate-500"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${startedAt?"animate-pulse bg-indigo-600":"bg-slate-400"}`}/>{startedAt?"LIVE":"READY"}
          </span>
          <span className="font-mono tabular-nums text-slate-500">{formatElapsed(elapsedMs)}</span>
        </div>}
        <div className="relative overflow-hidden" style={compact?{height:`${fontPx*LINE_H*3.15}px`}:undefined}>
          <motion.p ref={textRef} animate={{y:-lineOffset}} transition={{type:"spring",stiffness:260,damping:32}}
            className="relative whitespace-pre-wrap break-words font-medium text-slate-400"
            style={{fontSize:`clamp(18px,2vw,${fontPx}px)`,lineHeight:LINE_H}}>
            {caret&&<motion.span aria-hidden className="pointer-events-none absolute left-0 top-0 w-[2.5px] rounded bg-indigo-600"
              initial={false} animate={{x:caret.x-1,y:caret.y+4,height:Math.max(18,caret.h-8)}}
              transition={{type:"spring",stiffness:700,damping:42,mass:0.6}}/>}
            {targetText.split("").map((char,i)=>{
              const inWord=i>=wordBounds.start&&i<wordBounds.end;
              let cls=inWord?"text-slate-600":"text-slate-400";
              if(i<currentIndex) cls=wrong.has(i)?(zen?"text-amber-600 underline decoration-amber-300 underline-offset-4":"text-red-600 underline decoration-red-400 decoration-wavy underline-offset-4"):(zen?"text-teal-700":"text-indigo-700");
              else if(i===currentIndex) cls="text-[#0F1E3D]";
              return <span key={i} ref={el=>{charRefs.current[i]=el;}}
                className={`${cls} ${inWord&&i>=currentIndex?"rounded bg-indigo-50":""} transition-colors duration-100`}>{char}</span>;
            })}
          </motion.p>
          {compact&&<div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#F8FAFF] to-transparent"/>}
        </div>
        {zen&&!startedAt&&<p className="mt-4 text-center text-sm text-slate-400">Click here and type slowly. No timer, no score.</p>}
        {!zen&&<><div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span className="font-mono tabular-nums">{stats.wpm} WPM{!startedAt&&<span className="ml-2 font-sans">{enabled?"Click here and start typing":"Press Start when you are ready"}</span>}</span>
          <span className="font-mono tabular-nums">{progress}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all duration-300" style={{width:`${progress}%`}}/>
        </div></>}
      </div>
    </div>
  );
}
