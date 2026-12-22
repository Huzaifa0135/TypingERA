import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell, PageHeader, type Tab } from "./components/layout/AppShell";
import { CoursePage } from "./pages/CoursePage";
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
import { levelFromXp, sessionXp } from "./utils/format";

const PAGE_META: Record<Tab,{title:string;description:string}> = {
  course:{title:"Course",description:"Learn typing step by step, Basic to Advance"},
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
  const [soundOn,setSoundOn]=useState(()=>{try{return localStorage.getItem("typingera-sound")!=="0";}catch{return true;}});
  const refresh=useCallback(()=>{
    getAllSessions().then(setSessions).catch(()=>setSessions([]));
    getGhosts().then(setGhosts).catch(()=>setGhosts([]));
    getTestResults().then(setTestResults).catch(()=>setTestResults([]));
    getCourseProgress().then(setCourseProgress).catch(()=>setCourseProgress({}));
    setEloRating(loadElo().rating);
  },[]);
  useEffect(refresh,[refresh,tab]);
  useEffect(()=>{try{localStorage.setItem("typingera-sound",soundOn?"1":"0");}catch{}},[soundOn]);
  const updateSettings=(s:AppSettings)=>{setSettings(s);saveSettings(s);};
  const levelInfo=useMemo(()=>{
    const xp=sessions.reduce((a,s)=>a+sessionXp(s.wpm,s.accuracy),0);
    const info=levelFromXp(xp);
    return {level:info.level,pct:(info.intoLevel/info.nextLevelAt)*100};
  },[sessions]);
  const weakKeys=useMemo(()=>{
    const merged:Record<string,number>={};
    for(const s of sessions.slice(0,10)) for(const [k,v] of Object.entries(s.errorCountByKey)) merged[k]=(merged[k]??0)+v;
    return getTopWeakKeys(merged,5).map(w=>w.key);
  },[sessions]);
  const meta=PAGE_META[tab];
  return (
    <AppShell tab={tab} onTabChange={setTab} soundOn={soundOn} onToggleSound={()=>setSoundOn(v=>!v)}
      challengeActive={Boolean(challenge)} level={levelInfo.level} levelPct={levelInfo.pct}
      settings={settings} onSettingsChange={updateSettings}>
      <PageHeader title={meta.title} description={meta.description} elo={eloRating} level={levelInfo.level}/>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}
          transition={{type:"spring",stiffness:320,damping:32}}>
          {tab==="course"&&<CoursePage soundOn={soundOn} onSessionSaved={refresh} sessionsWeakKeys={weakKeys.slice(0,3)}/>}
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
    </AppShell>
  );
}
