import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { COURSES, ALL_LESSONS, findLesson, nextLesson, type CourseLesson } from "../data/courses";
import { isLessonUnlocked, courseProgressPct, overallProgressPct, lessonPassed, type LessonProgress } from "../engine/course-progress";
import { getCourseProgress, saveLessonProgress, saveSession } from "../data/progress-store";
import { TypingArea, type TypingProgress } from "../components/typing/TypingArea";
import { generateDrillText } from "../engine/drill-generator";
import { computeSkillScore } from "../engine/skill-score";
import { dailyParagraph, dateKey, streakFrom, XP_AWARDS } from "../engine/gamification";
import { loadGamification, awardBonusXp, toast } from "../data/gamification-store";
import type { Tab } from "../components/layout/AppShell";

interface Props{soundOn:boolean;onSessionSaved:()=>void;sessionsWeakKeys:string[];onNavigate:(t:Tab)=>void;}
type View={kind:"home"}|{kind:"lesson";lessonId:string}|{kind:"extra";title:string;text:string};
const LEVEL_STYLE:Record<string,string>={Basic:"bg-teal-50 text-teal-700",Intermediate:"bg-indigo-50 text-indigo-700",Advanced:"bg-amber-50 text-amber-700",Special:"bg-violet-50 text-violet-700"};

export function CoursePage({soundOn,onSessionSaved,sessionsWeakKeys,onNavigate}:Props){
  const [progress,setProgress]=useState<Record<string,LessonProgress>>({});
  const [view,setView]=useState<View>({kind:"home"});
  const [openCourse,setOpenCourse]=useState<string>(COURSES[0].id);
  const [started,setStarted]=useState(false);
  const [resetKey,setResetKey]=useState(0);
  const [live,setLive]=useState<TypingProgress|null>(null);
  const [result,setResult]=useState<{wpm:number;accuracy:number;passed:boolean}|null>(null);
  const [customText,setCustomText]=useState("");
  const refresh=useCallback(()=>{getCourseProgress().then(setProgress).catch(()=>setProgress({}));},[]);
  useEffect(refresh,[refresh]);
  const overall=useMemo(()=>overallProgressPct(progress),[progress]);
  const currentNext=useMemo(()=>ALL_LESSONS.find(l=>isLessonUnlocked(l.id,progress)&&!progress[l.id]?.passed),[progress]);

  const openLesson=(id:string)=>{setView({kind:"lesson",lessonId:id});setStarted(false);setResult(null);setLive(null);setResetKey(k=>k+1);window.scrollTo({top:0});};
  const lesson:CourseLesson|undefined=view.kind==="lesson"?findLesson(view.lessonId):undefined;
  const exerciseText=view.kind==="lesson"?lesson?.exerciseText??"":view.kind==="extra"?view.text:"";

  const handleComplete=async(wpm:number,accuracy:number,errorCountByKey:Record<string,number>,events:{key:string;timestamp:number;correct:boolean}[])=>{
    if(view.kind==="lesson"&&lesson){
      const passed=lessonPassed(wpm,accuracy,lesson);
      setResult({wpm,accuracy,passed});
      if(passed){awardBonusXp(XP_AWARDS.lessonPass);toast(`🎓 Lesson passed — +${XP_AWARDS.lessonPass} XP`);}
      try{ await saveLessonProgress({lessonId:lesson.id,completed:true,passed,bestWpm:wpm,bestAccuracy:accuracy,attempts:1,updatedAt:Date.now()});
        await saveSession({textId:`course-${lesson.id}`,wpm,accuracy,errorCountByKey,skillScore:computeSkillScore({wpm,accuracy,events}),completedAt:Date.now()});
      }catch{/* storage unavailable */}
      refresh(); onSessionSaved();
    } else {
      setResult({wpm,accuracy,passed:accuracy>=90});
      try{ await saveSession({textId:"course-extra",wpm,accuracy,errorCountByKey,skillScore:computeSkillScore({wpm,accuracy,events}),completedAt:Date.now()}); }catch{}
      onSessionSaved();
    }
  };

  if(view.kind!=="home"){
    const nxt=view.kind==="lesson"?nextLesson(view.lessonId):undefined;
    return <div className="mx-auto max-w-4xl">
      <button className="btn-ghost mb-4" onClick={()=>setView({kind:"home"})}>← All courses</button>
      <div className="panel p-5 sm:p-7">
        <p className="label">{view.kind==="lesson"?`Course lesson`:"Extra exercise"}</p>
        <h2 className="mt-1 text-2xl font-extrabold text-[#0F1E3D]">{view.kind==="lesson"?lesson?.title:view.title}</h2>
        {view.kind==="lesson"&&lesson&&<div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
          <p className="text-sm font-bold text-indigo-900">Instructions</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{lesson.instructions}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {lesson.targetKeys.map(k=><span key={k} className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 font-mono text-sm font-bold text-indigo-700">{k===" "?"Space":k}</span>)}
            <span className="ml-auto text-sm font-semibold text-slate-500">Pass: {lesson.passWpm} WPM · {lesson.passAccuracy}% accuracy</span>
          </div></div>}
        <div className="mt-5">
          <TypingArea targetText={exerciseText} resetKey={resetKey} soundOn={soundOn} enabled={started&&!result}
            autoFocus={started} onComplete={handleComplete} onProgress={setLive}/>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!started&&!result&&<button className="btn px-6" onClick={()=>setStarted(true)}>Start lesson</button>}
          {started&&!result&&<span className="text-sm font-semibold text-slate-500">{live?`${live.wpm} WPM · ${live.accuracy}% accuracy · ${live.errors} mistakes`:"Start typing when ready"}</span>}
          <button className="btn-ghost" onClick={()=>{setResult(null);setStarted(true);setResetKey(k=>k+1);}}>Restart</button>
        </div>
        {result&&<motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}
          className={`mt-6 rounded-2xl border p-5 ${result.passed?"border-teal-200 bg-teal-50":"border-amber-200 bg-amber-50"}`}>
          <h3 className="text-lg font-extrabold text-[#0F1E3D]">{result.passed?"Lesson passed — well done":"Not passed yet — try once more"}</h3>
          <p className="mt-1 text-sm text-slate-600">Speed <b>{result.wpm} WPM</b> · Accuracy <b>{result.accuracy}%</b>
            {view.kind==="lesson"&&lesson&&<> · Target {lesson.passWpm} WPM / {lesson.passAccuracy}%</>}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {result.passed&&nxt&&<button className="btn px-6" onClick={()=>openLesson(nxt.id)}>Next lesson: {nxt.title} →</button>}
            {result.passed&&!nxt&&view.kind==="lesson"&&<button className="btn px-6" onClick={()=>setView({kind:"home"})}>Course complete — view courses</button>}
            <button className="btn-ghost" onClick={()=>{setResult(null);setStarted(true);setResetKey(k=>k+1);}}>Try again</button>
          </div></motion.div>}
      </div>
    </div>;
  }

  return <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
    <div className="space-y-4">
      {COURSES.map(course=>{
        const pct=courseProgressPct(course,progress); const open=openCourse===course.id;
        return <section key={course.id} className="panel overflow-hidden">
          <button className="flex min-h-[44px] w-full items-center gap-4 p-5 text-left" onClick={()=>setOpenCourse(open?"":course.id)} aria-expanded={open}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-black text-white">{course.number}</span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2"><span className="text-lg font-extrabold text-[#0F1E3D]">Course {course.number}: {course.title}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${LEVEL_STYLE[course.level]}`}>{course.level}</span></span>
              <span className="mt-0.5 block text-sm text-slate-500">{course.description}</span>
              <span className="mt-2.5 block h-2 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all" style={{width:`${pct}%`}}/></span>
            </span>
            <span className="shrink-0 text-right"><span className="block text-lg font-extrabold text-[#0F1E3D]">{pct}%</span>
            <span className="text-xs text-slate-400">{course.lessons.filter(l=>progress[l.id]?.passed).length}/{course.lessons.length} lessons</span></span>
          </button>
          {open&&<div className="border-t border-slate-100 px-3 py-2 sm:px-4">
            {course.lessons.map((l,i)=>{
              const p=progress[l.id]; const unlocked=isLessonUnlocked(l.id,progress);
              const state=p?.passed?"done":unlocked?"current":"locked";
              return <button key={l.id} disabled={!unlocked} onClick={()=>openLesson(l.id)}
                className={`flex min-h-[56px] w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors ${unlocked?"hover:bg-indigo-50":"cursor-not-allowed opacity-55"}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${state==="done"?"bg-teal-500 text-white":state==="current"?"bg-indigo-600 text-white":"bg-slate-100 text-slate-400"}`}>
                  {state==="done"?"✓":state==="locked"?"–":i+1}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-bold text-[#0F1E3D]">{l.title}</span>
                <span className="block truncate text-xs text-slate-500">{l.instructions}</span></span>
                <span className="shrink-0 text-right text-xs font-semibold text-slate-400">
                  {p?`Best ${p.bestWpm} WPM · ${p.bestAccuracy}%`:`Pass ${l.passWpm} WPM · ${l.passAccuracy}%`}</span>
              </button>;})}
          </div>}
        </section>;})}
    </div>
    <div className="space-y-6">
      {(()=>{const game=loadGamification();const done=Boolean(game.daily[dateKey(new Date())]);
        const streak=streakFrom(Object.keys(game.daily));return (
      <section className="panel overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-700 to-blue-600 p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-100">Daily Challenge</p>
            <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold text-amber-200">🔥 {streak} day{streak===1?"":"s"}</span>
          </div>
          <h2 className="mt-2 text-xl font-extrabold">{dailyParagraph().title}</h2>
          <p className="mt-1 text-sm text-indigo-100">{done?"Done today — new paragraph tomorrow.":"One short paragraph today. +60 XP, streak saved."}</p>
        </div>
        <div className="p-5"><button className="btn w-full" onClick={()=>onNavigate("play")}>{done?"✓ Done today — open Play":"▶ Start today's challenge"}</button></div>
      </section>);})()}
      <section className="panel p-5">
        <h2 className="card-title">Your course progress</h2>
        <p className="mt-3 text-4xl font-black text-[#0F1E3D]">{overall}%</p>
        <p className="mt-1 text-sm text-slate-500">{ALL_LESSONS.filter(l=>progress[l.id]?.passed).length} of {ALL_LESSONS.length} lessons passed</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500" style={{width:`${overall}%`}}/></div>
        {currentNext?<button className="btn mt-5 w-full" onClick={()=>openLesson(currentNext.id)}>Continue: {currentNext.title} →</button>
          :<p className="mt-5 rounded-xl bg-teal-50 p-3 text-sm font-semibold text-teal-800">All lessons passed. Take a Test to get your stamped report.</p>}
      </section>
      <section className="panel p-5">
        <h2 className="card-title">Extra exercises</h2>
        <p className="mt-1 text-sm text-slate-500">Inside Course — no separate Practice section needed.</p>
        <button className="btn-ghost mt-4 w-full justify-between" disabled={sessionsWeakKeys.length===0}
          onClick={()=>{setView({kind:"extra",title:`Weak-key drill: ${sessionsWeakKeys.join(", ")}`,text:generateDrillText(sessionsWeakKeys,30)});setStarted(false);setResult(null);setResetKey(k=>k+1);}}>
          Weak-key drill {sessionsWeakKeys.length?`(${sessionsWeakKeys.join(", ")})`:"— finish a lesson first"}</button>
        <label className="mt-4 block"><span className="label">Custom text</span>
          <textarea className="select mt-1.5 min-h-[88px]" value={customText} onChange={e=>setCustomText(e.target.value)} placeholder="Paste or type your own paragraph…"/></label>
        <button className="btn mt-3 w-full" disabled={customText.trim().length<20}
          onClick={()=>{setView({kind:"extra",title:"Custom text exercise",text:customText.trim()});setStarted(false);setResult(null);setResetKey(k=>k+1);}}>Start custom exercise</button>
      </section>
    </div>
  </div>;
}
