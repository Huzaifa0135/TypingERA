import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell, PageHeader, type Tab } from "./components/layout/AppShell";
import { CoursePage } from "./pages/CoursePage";
import { PlayPage } from "./pages/PlayPage";
import { TestPage } from "./pages/TestPage";
import { BattlePage } from "./pages/BattlePage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { Leaderboard } from "./components/battle/Leaderboard";
import { getAllSessions, getTestResults, getCourseProgress, getTopWeakKeys, type SessionRecord, type TestResultRecord } from "./data/progress-store";
import { getGhosts, type GhostReplay } from "./data/ghost-store";
import { loadElo } from "./data/elo-store";
import { loadSettings, saveSettings, type AppSettings } from "./data/settings-store";
import { ALL_LESSONS } from "./data/courses";
import { overallProgressPct, type LessonProgress } from "./engine/course-progress";
import { readChallengeFromUrl, type Challenge } from "./utils/challenge";
import { sessionXp } from "./utils/format";
import { levelInfo, streakFrom, earnedBadgeIds, isPersonalBest, type BadgeStats } from "./engine/gamification";
import { loadGamification, unlockBadges, type GamificationState } from "./data/gamification-store";

const PAGE_META: Record<Tab,{title:string;description:string}> = {
  course:{title:"Course",description:"Learn typing step by step, Basic to Advance"},
  play:{title:"Play",description:"Daily Challenge, Zen typing, levels and badges — enjoy it"},
  test:{title:"Typing Test",description:"Random paragraph, timed test, stamped report"},
  battle:{title:"Ghost battles",description:"Race your past self and shared challenges. Free plan: 3 battles per week."},
  analytics:{title:"Analytics",description:"Course progress, test history, weak keys — stored on this device."},
  leaderboard:{title:"Leaderboard",description:"Local rankings from this device only. No fake players."},
};
export default function App(){
  const [challenge]=useState<Challenge|null>(()=>readChallengeFromUrl());
  const [tab,setTab]=useState<Tab>(challenge?"battle":"course");
  const [sessions,setSessions]=useState<SessionRecord[]>([]);
  const [ghosts,setGhosts]=useState<GhostReplay[]>([]);
  const [testResults,setTestResults]=useState<TestResultRecord[]>([]);
  const [courseProgress,setCourseProgress]=useState<Record<string,LessonProgress>>({});
  const [eloRating,setEloRating]=useState(()=>loadElo().rating);
  const [settings,setSettings]=useState<AppSettings>(()=>loadSettings());
  const [game,setGame]=useState<GamificationState>(()=>loadGamification());
  const [toasts,setToasts]=useState<Array<{id:number;message:string}>>([]);
  const [soundOn,setSoundOn]=useState(()=>{try{return localStorage.getItem("typingera-sound")!=="0";}catch{return true;}});
  const refresh=useCallback(()=>{
    getAllSessions().then(setSessions).catch(()=>setSessions([]));
    getGhosts().then(setGhosts).catch(()=>setGhosts([]));
    getTestResults().then(setTestResults).catch(()=>setTestResults([]));
    getCourseProgress().then(setCourseProgress).catch(()=>setCourseProgress({}));
    setEloRating(loadElo().rating);
    setGame(loadGamification());
  },[]);
  useEffect(refresh,[refresh,tab]);
  useEffect(()=>{
    const onToast=(e:Event)=>{
      const message=(e as CustomEvent<string>).detail;
      const id=Date.now()+Math.random();
      setToasts(prev=>[...prev.slice(-2),{id,message}]);
      window.setTimeout(()=>setToasts(prev=>prev.filter(x=>x.id!==id)),4500);
    };
    window.addEventListener("typingera-toast",onToast);
    return ()=>window.removeEventListener("typingera-toast",onToast);
  },[]);
  useEffect(()=>{try{localStorage.setItem("typingera-sound",soundOn?"1":"0");}catch{}},[soundOn]);
  const updateSettings=(s:AppSettings)=>{setSettings(s);saveSettings(s);};
  const totalXp=useMemo(
    ()=>sessions.reduce((a,s)=>a+sessionXp(s.wpm,s.accuracy),0)+game.bonusXp,
    [sessions,game.bonusXp]);
  const level=useMemo(()=>levelInfo(totalXp),[totalXp]);
  const streak=useMemo(()=>streakFrom(Object.keys(game.daily)),[game.daily]);
  const badgeStats=useMemo<BadgeStats>(()=>({
    lessonsPassed:ALL_LESSONS.filter(l=>courseProgress[l.id]?.passed).length,
    testsPassed:testResults.filter(r=>r.passed).length,
    bestWpm:sessions.reduce((m,s)=>Math.max(m,s.wpm),0),
    streak,
    dailyCompleted:Object.keys(game.daily).length,
    zeroMistake:
      sessions.some(s=>Object.keys(s.errorCountByKey).length===0&&s.accuracy>=100)||
      testResults.some(r=>r.mistakes===0&&r.totalChars>0),
    battlesPlayed:sessions.filter(s=>s.textId.startsWith("battle:")||s.textId==="challenge").length,
    zenCompleted:game.zenCompleted,
  }),[courseProgress,testResults,sessions,streak,game.daily,game.zenCompleted]);
  // Unlock badges as soon as real stats qualify; toast comes from the store.
  useEffect(()=>{
    if(sessions.length===0&&badgeStats.lessonsPassed===0&&badgeStats.dailyCompleted===0&&badgeStats.zenCompleted===0) return;
    const fresh=unlockBadges(earnedBadgeIds(badgeStats));
    if(fresh.length) setGame(loadGamification());
  },[badgeStats,sessions.length]);
  // Personal-best celebration (not on first load).
  const prevBestRef=useRef<number|null>(null);
  useEffect(()=>{
    const best=badgeStats.bestWpm;
    if(prevBestRef.current===null){prevBestRef.current=best;return;}
    if(isPersonalBest(prevBestRef.current,best)){
      const id=Date.now()+Math.random();
      setToasts(prev=>[...prev.slice(-2),{id,message:`🎉 New personal best — ${best} WPM!`}]);
      window.setTimeout(()=>setToasts(prev=>prev.filter(x=>x.id!==id)),4500);
    }
    if(best>prevBestRef.current) prevBestRef.current=best;
  },[badgeStats.bestWpm]);
  const weakKeys=useMemo(()=>{
    const merged:Record<string,number>={};
    for(const s of sessions.slice(0,10)) for(const [k,v] of Object.entries(s.errorCountByKey)) merged[k]=(merged[k]??0)+v;
    return getTopWeakKeys(merged,5).map(w=>w.key);
  },[sessions]);
  const meta=PAGE_META[tab];
  return (
    <AppShell tab={tab} onTabChange={setTab} soundOn={soundOn} onToggleSound={()=>setSoundOn(v=>!v)}
      challengeActive={Boolean(challenge)} level={level.level} levelPct={level.pct} levelTitle={level.title} streak={streak}
      settings={settings} onSettingsChange={updateSettings}>
      <PageHeader title={meta.title} description={meta.description} elo={eloRating} level={level.level} levelTitle={level.title} streak={streak}/>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}
          transition={{type:"spring",stiffness:320,damping:32}}>
          {tab==="course"&&<CoursePage soundOn={soundOn} onSessionSaved={refresh} sessionsWeakKeys={weakKeys.slice(0,3)} onNavigate={setTab}/>}
          {tab==="play"&&<PlayPage soundOn={soundOn} totalXp={totalXp} stats={badgeStats} onSessionSaved={refresh}/>}
          {tab==="test"&&<TestPage soundOn={soundOn} settings={settings} onSettingsChange={updateSettings}
            onSessionSaved={refresh} courseProgress={courseProgress}
            bestWpm={sessions.reduce((m,s)=>Math.max(m,s.wpm),0)} testsTaken={testResults.length}
            weakKeys={weakKeys} onNavigate={setTab}/>}
          {tab==="battle"&&<BattlePage soundOn={soundOn} challenge={challenge} onSessionSaved={refresh}/>}
          {tab==="analytics"&&<AnalyticsPage sessions={sessions} testResults={testResults}
            courseProgressPct={overallProgressPct(courseProgress)}
            lessonsDone={ALL_LESSONS.filter(l=>courseProgress[l.id]?.passed).length}
            lessonsTotal={ALL_LESSONS.length}/>}
          {tab==="leaderboard"&&<Leaderboard sessions={sessions} ghosts={ghosts}/>}
        </motion.div>
      </AnimatePresence>
      <div className="no-print pointer-events-none fixed bottom-24 left-1/2 z-[60] flex w-full max-w-md -translate-x-1/2 flex-col items-center gap-2 px-4 md:bottom-8" aria-live="polite">
        <AnimatePresence>
          {toasts.map(toastItem=>(
            <motion.div key={toastItem.id} initial={{opacity:0,y:16,scale:0.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:8}}
              className="rounded-2xl bg-[#0F1E3D] px-5 py-3 text-center text-sm font-bold text-white shadow-2xl">
              {toastItem.message}
            </motion.div>))}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
