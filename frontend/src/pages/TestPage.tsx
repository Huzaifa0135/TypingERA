import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TypingArea, type TypingProgress } from "../components/typing/TypingArea";
import { pickRandomParagraph, type TestParagraph } from "../data/test-paragraphs";
import { evaluateTest } from "../engine/test-report";
import { saveTestResult, saveSession, getTopWeakKeys } from "../data/progress-store";
import { COURSES } from "../data/courses";
import { courseProgressPct, type LessonProgress } from "../engine/course-progress";
import type { AppSettings } from "../data/settings-store";
import type { Tab } from "../components/layout/AppShell";
import { XP_AWARDS } from "../engine/gamification";
import { awardBonusXp, toast } from "../data/gamification-store";

interface Props{soundOn:boolean;settings:AppSettings;onSettingsChange:(s:AppSettings)=>void;
  onSessionSaved:()=>void;courseProgress:Record<string,LessonProgress>;
  bestWpm:number;testsTaken:number;weakKeys:string[];onNavigate:(t:Tab)=>void;}
interface Report{grossWpm:number;netWpm:number;accuracy:number;mistakes:number;totalChars:number;
  correctChars:number;wordsTyped:number;passed:boolean;weakKeys:string[];date:number;}
const DURATIONS=[2,5,10];

export function TestPage({soundOn,settings,onSettingsChange,onSessionSaved,courseProgress,bestWpm,testsTaken,weakKeys,onNavigate}:Props){
  const [duration,setDuration]=useState(2);
  const [paragraph,setParagraph]=useState<TestParagraph>(()=>pickRandomParagraph());
  const [extraText,setExtraText]=useState("");
  const [phase,setPhase]=useState<"ready"|"running"|"done">("ready");
  const [resetKey,setResetKey]=useState(0);
  const [live,setLive]=useState<TypingProgress|null>(null);
  const [timeLeftMs,setTimeLeftMs]=useState(2*60000);
  const [report,setReport]=useState<Report|null>(null);
  const startedAtRef=useRef<number|null>(null);
  const liveRef=useRef<TypingProgress|null>(null); liveRef.current=live;
  const finishedRef=useRef(false);
  const targetText=paragraph.text+extraText;

  const setup=(mins:number,para:TestParagraph)=>{
    setDuration(mins); setParagraph(para); setExtraText(""); setPhase("ready");
    setLive(null); setReport(null); setTimeLeftMs(mins*60000);
    startedAtRef.current=null; finishedRef.current=false; setResetKey(k=>k+1);
  };
  const changeParagraph=()=>setup(duration,pickRandomParagraph(paragraph.id));
  const start=()=>{ setPhase("running"); };
  // Timer starts on first keystroke (live progress), counts down to report.
  useEffect(()=>{
    if(phase!=="running"||!live||live.totalChars===0) return;
    if(startedAtRef.current===null) startedAtRef.current=Date.now()-live.elapsedMs;
  },[phase,live]);
  const finish=useCallback(async()=>{
    if(finishedRef.current) return; finishedRef.current=true;
    const l=liveRef.current;
    const elapsed=startedAtRef.current?Math.min(Date.now()-startedAtRef.current,duration*60000):duration*60000;
    const total=l?.totalChars??0, correct=l?.correctChars??0;
    const r=evaluateTest({correctChars:correct,totalChars:total,elapsedMs:Math.max(elapsed,1000),
      criteria:{minWpm:settings.minWpm,minAccuracy:settings.minAccuracy}});
    const weak=getTopWeakKeys(l?.errorCountByKey??{},5).map(w=>w.key);
    const rep:Report={...r,totalChars:total,correctChars:correct,weakKeys:weak,date:Date.now()};
    setReport(rep); setPhase("done"); setTimeLeftMs(0);
    const xpGain=XP_AWARDS.testComplete+(r.passed?XP_AWARDS.testPassBonus:0);
    awardBonusXp(xpGain); toast(r.passed?`🏅 Test passed — +${xpGain} XP`:`Test complete — +${xpGain} XP. Every attempt counts.`);
    try{
      await saveTestResult({accountName:settings.accountName,instituteName:settings.instituteName,
        durationMinutes:duration,wpm:r.netWpm,grossWpm:r.grossWpm,accuracy:r.accuracy,
        mistakes:r.mistakes,totalChars:total,correctChars:correct,weakKeys:weak,passed:r.passed,completedAt:rep.date});
      await saveSession({textId:`test-${duration}m`,wpm:r.netWpm,accuracy:r.accuracy,
        errorCountByKey:l?.errorCountByKey??{},completedAt:rep.date});
    }catch{/* storage unavailable — report still shown */}
    onSessionSaved();
  },[duration,settings,onSessionSaved]);
  useEffect(()=>{
    if(phase!=="running") return;
    const t=window.setInterval(()=>{
      if(startedAtRef.current===null) return;
      const left=duration*60000-(Date.now()-startedAtRef.current);
      setTimeLeftMs(Math.max(0,left));
      if(left<=0) void finish();
    },200);
    return ()=>window.clearInterval(t);
  },[phase,duration,finish]);

  const appendMore=useCallback(()=>{
    setExtraText(prev=>prev+" "+pickRandomParagraph(paragraph.id).text);
  },[paragraph.id]);
  const mm=Math.floor(timeLeftMs/60000), ss=Math.floor(timeLeftMs%60000/1000);
  const courseRows=useMemo(()=>COURSES.slice(0,3).map(c=>({course:c,pct:courseProgressPct(c,courseProgress)})),[courseProgress]);

  const downloadReport=()=>{
    if(!report) return;
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Typing Test Report</title>
<style>body{font-family:Arial,sans-serif;color:#0F1E3D;max-width:760px;margin:40px auto;padding:32px;border:2px solid #4F46E5;border-radius:16px}
h1{text-align:center}table{width:100%;border-collapse:collapse}td{padding:10px;border-bottom:1px solid #E2E8F0}
.stamp{display:inline-block;transform:rotate(-8deg);border:4px solid ${report.passed?"#0D9488":"#DC2626"};color:${report.passed?"#0D9488":"#DC2626"};padding:8px 22px;font-size:28px;font-weight:900;border-radius:10px}</style></head>
<body><h1>${settings.instituteName}</h1><p style="text-align:center">Typing Test Report</p><table>
<tr><td>Account name</td><td><b>${settings.accountName}</b></td></tr>
<tr><td>Date</td><td>${new Date(report.date).toLocaleString()}</td></tr>
<tr><td>Duration</td><td>${duration} minutes</td></tr>
<tr><td>Typing speed (net)</td><td><b>${report.netWpm} WPM</b> (gross ${report.grossWpm} WPM)</td></tr>
<tr><td>Accuracy</td><td>${report.accuracy}%</td></tr>
<tr><td>Mistakes</td><td>${report.mistakes}</td></tr>
<tr><td>Characters typed</td><td>${report.totalChars} (${report.correctChars} correct)</td></tr>
<tr><td>Weak keys</td><td>${report.weakKeys.join(", ")||"None"}</td></tr>
<tr><td>Pass criteria</td><td>${settings.minWpm} WPM and ${settings.minAccuracy}% accuracy</td></tr></table>
<p style="text-align:right;margin-top:36px"><span class="stamp">${report.passed?"PASSED":"FAILED"}</span></p></body></html>`;
    const url=URL.createObjectURL(new Blob([html],{type:"text/html"}));
    const a=document.createElement("a"); a.href=url; a.download=`TypingERA-test-report-${settings.accountName.replace(/\s+/g,"-")}.html`;
    a.click(); URL.revokeObjectURL(url);
  };

  return <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
    <div className="panel p-5 sm:p-7">
      {phase!=="done"&&<>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Test duration">
            {DURATIONS.map(d=><button key={d} disabled={phase==="running"} onClick={()=>setup(d,paragraph)}
              className={`min-h-[44px] rounded-lg px-4 text-sm font-bold transition-colors disabled:opacity-50 ${duration===d?"bg-indigo-600 text-white shadow":"text-slate-600 hover:text-[#0F1E3D]"}`}>{d} minutes</button>)}
          </div>
          <button className="btn-ghost ml-auto" disabled={phase==="running"} onClick={changeParagraph}>↻ Change paragraph</button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="label">Account name</span>
            <input className="select mt-1.5" value={settings.accountName} disabled={phase==="running"}
              onChange={e=>onSettingsChange({...settings,accountName:e.target.value})} placeholder="Your name"/></label>
          <label className="block"><span className="label">Institute name</span>
            <input className="select mt-1.5" value={settings.instituteName} disabled={phase==="running"}
              onChange={e=>onSettingsChange({...settings,instituteName:e.target.value})} placeholder="TypingERA Institute"/></label>
        </div>
        <p className="mt-3 text-sm text-slate-500">Random paragraph every test. Pass: <b className="text-[#0F1E3D]">{settings.minWpm} WPM</b> and <b className="text-[#0F1E3D]">{settings.minAccuracy}% accuracy</b>. Timer starts on your first keystroke.</p>
        <div className="mt-4">
          <TypingArea targetText={targetText} resetKey={resetKey} soundOn={soundOn}
            enabled={phase==="running"} autoFocus={phase==="running"}
            onProgress={setLive} onNearEnd={appendMore}
            onComplete={()=>{/* paragraph appended, test ends by timer; if append failed, finish */ if(phase==="running") appendMore();}}/>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[["Speed",`${live?.wpm??0} WPM`],["Accuracy",`${live?.accuracy??100}%`],
            ["Mistakes",String(live?.errors??0)],["Time left",`${String(mm).padStart(2,"0")}:${String(ss).padStart(2,"0")}`]].map(([l,v])=>
            <div key={l}><p className="label">{l}</p><p className="mt-1 text-2xl font-black tabular-nums text-[#0F1E3D]">{v}</p></div>)}
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all"
            style={{width:`${phase==="running"?100-timeLeftMs/(duration*60000)*100:0}%`}}/></div>
        <div className="mt-5 flex flex-wrap gap-3">
          {phase==="ready"&&<button className="btn px-7" onClick={start}>▶ Start Test</button>}
          {phase==="running"&&<button className="btn px-7" onClick={()=>void finish()}>Finish test now</button>}
          <button className="btn-ghost" onClick={()=>setup(duration,pickRandomParagraph(paragraph.id))}>Restart with new paragraph</button>
        </div>
      </>}
      {phase==="done"&&report&&<motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
        <div className="print-area relative overflow-hidden rounded-2xl border-2 border-indigo-200 bg-white p-6 sm:p-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-indigo-600">Typing Test Report</p>
            <h2 className="mt-2 text-3xl font-black text-[#0F1E3D]">{settings.instituteName}</h2>
            <p className="mt-1 text-sm text-slate-500">Certificate of typing proficiency</p>
          </div>
          <dl className="mt-7 grid gap-x-8 gap-y-3 text-[15px] sm:grid-cols-2">
            {[["Account name",settings.accountName],["Date",new Date(report.date).toLocaleString()],
              ["Test duration",`${duration} minutes`],["Typing speed",`${report.netWpm} WPM (net) · ${report.grossWpm} WPM (gross)`],
              ["Accuracy",`${report.accuracy}%`],["Mistakes",String(report.mistakes)],
              ["Characters typed",`${report.totalChars} (${report.correctChars} correct)`],
              ["Words typed",String(report.wordsTyped)],
              ["Weak keys",report.weakKeys.length?report.weakKeys.join(", "):"None"],
              ["Pass criteria",`${settings.minWpm} WPM and ${settings.minAccuracy}% accuracy`]].map(([k,v])=>
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">{k}</dt><dd className="text-right font-bold text-[#0F1E3D]">{v}</dd></div>)}
          </dl>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div><p className="font-serif text-xl italic text-slate-600">{settings.instituteName}</p>
              <p className="mt-1 border-t border-slate-300 pt-1 text-xs text-slate-400">Authorized signature</p></div>
            <span className={report.passed?"stamp-pass":"stamp-fail"}>{report.passed?"✓ PASSED":"✗ FAILED"}</span>
          </div>
        </div>
        <div className="no-print mt-5 flex flex-wrap gap-3">
          <button className="btn px-6" onClick={()=>window.print()}>Print report</button>
          <button className="btn-ghost" onClick={downloadReport}>Download report</button>
          <button className="btn-ghost" onClick={()=>setup(duration,pickRandomParagraph(paragraph.id))}>Take another test</button>
        </div>
      </motion.div>}
    </div>
    <div className="no-print space-y-6">
      <section className="panel p-5">
        <div className="flex items-center justify-between"><h2 className="card-title">Course: Basic to Advance</h2>
          <button className="min-h-[44px] text-sm font-bold text-indigo-600" onClick={()=>onNavigate("course")}>View all →</button></div>
        <div className="mt-4 space-y-4">
          {courseRows.map(({course,pct})=><div key={course.id}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-bold text-[#0F1E3D]">{course.level==="Basic"?"Basic":course.title}</p>
              <p className={`font-black ${pct===100?"text-teal-600":"text-[#0F1E3D]"}`}>{pct===100?"✓ ":""}{pct}%</p></div>
            <p className="text-xs text-slate-500">{course.description}</p>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${pct===100?"bg-teal-500":"bg-indigo-600"}`} style={{width:`${pct}%`}}/></div>
          </div>)}
        </div>
        <button className="btn mt-5 w-full" onClick={()=>onNavigate("course")}>Continue course →</button>
      </section>
      <section className="panel p-5">
        <h2 className="card-title">Your progress</h2>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div><p className="label">Best speed</p><p className="mt-1 text-2xl font-black text-[#0F1E3D]">{bestWpm||"—"} {bestWpm?<span className="text-sm font-bold text-slate-400">WPM</span>:null}</p></div>
          <div><p className="label">Tests taken</p><p className="mt-1 text-2xl font-black text-[#0F1E3D]">{testsTaken}</p></div>
        </div>
        <p className="label mt-5">Weak keys</p>
        {weakKeys.length?<div className="mt-2 flex flex-wrap gap-2">{weakKeys.map(k=>
          <span key={k} className="rounded-lg bg-red-50 px-2.5 py-1 font-mono text-sm font-bold text-red-600">{k}</span>)}</div>
          :<p className="mt-2 text-sm text-slate-500">No weak keys yet — finish a lesson or test.</p>}
      </section>
    </div>
  </div>;
}
