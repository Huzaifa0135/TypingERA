import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AppSettings } from "../../data/settings-store";

export type Tab = "course" | "play" | "test" | "battle" | "analytics" | "leaderboard";
const NAV: Array<{id:Tab;label:string;icon:ReactNode}> = [
 {id:"course",label:"Course",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4 2 9l10 5 10-5-10-5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/><path d="M22 9v5"/></svg>},
 {id:"play",label:"Play",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/></svg>},
 {id:"test",label:"Test",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4a3 3 0 0 1 6 0"/><path d="m9 14 2 2 4-4"/></svg>},
 {id:"battle",label:"Battle",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4l11 11M20 4L9 15"/><path d="M14.5 14.5 20 20M9.5 14.5 4 20"/></svg>},
 {id:"analytics",label:"Analytics",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 20v-6M11 20V6M17 20v-9M3 20h19"/></svg>},
 {id:"leaderboard",label:"Leaderboard",icon:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1"/></svg>},
];
function Logo(){return <div className="flex items-center gap-2.5">
  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 font-black text-white shadow-md shadow-indigo-200">T</span>
  <span className="text-[21px] font-extrabold tracking-tight text-[#0F1E3D]">Typing<span className="text-indigo-600">ERA</span></span></div>;}
interface ShellProps{tab:Tab;onTabChange:(t:Tab)=>void;soundOn:boolean;onToggleSound:()=>void;
  challengeActive:boolean;level:number;levelPct:number;levelTitle:string;streak:number;settings:AppSettings;
  onSettingsChange:(s:AppSettings)=>void;children:ReactNode;}
export function AppShell({tab,onTabChange,soundOn,onToggleSound,challengeActive,level,levelPct,levelTitle,streak,settings,onSettingsChange,children}:ShellProps){
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [draft,setDraft]=useState(settings);
  const openSettings=()=>{setDraft(settings);setSettingsOpen(true);};
  const initials=(settings.accountName||"H").trim().split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
  return <div className="app-bg min-h-screen">
    <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-slate-200 bg-white/90 px-4 py-6 backdrop-blur md:flex lg:w-[260px]">
      <div className="px-2"><Logo/><p className="mt-1.5 text-xs text-slate-500">Learn in Course. Prove in Test.</p></div>
      <nav className="mt-8 space-y-1" aria-label="Main">
        {NAV.map(item=>{const active=tab===item.id;return (
          <button key={item.id} onClick={()=>onTabChange(item.id)} aria-current={active?"page":undefined}
            className={`relative flex min-h-[48px] w-full items-center gap-3.5 rounded-xl px-4 text-[15px] font-semibold transition-colors ${active?"text-white":"text-slate-600 hover:bg-indigo-50 hover:text-[#0F1E3D]"}`}>
            {active&&<motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-700 to-blue-600 shadow-md shadow-indigo-200" transition={{type:"spring",stiffness:420,damping:36}}/>}
            <span className="relative">{item.icon}</span><span className="relative">{item.label}</span>
            {item.id==="battle"&&challengeActive&&<span className="relative ml-auto h-2 w-2 rounded-full bg-amber-500"/>}
          </button>);})}
      </nav>
      <div className="mt-auto space-y-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-black text-white">{initials}</span>
            <div className="min-w-0"><div className="truncate text-[15px] font-bold text-[#0F1E3D]">{settings.accountName}</div>
            <div className="text-xs text-slate-500">Level {level} · {levelTitle}{streak>0&&<span className="font-bold text-amber-600"> · 🔥 {streak}</span>}</div></div>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all" style={{width:`${Math.min(100,levelPct)}%`}}/></div>
        </div>
        <button onClick={onToggleSound} aria-pressed={soundOn} className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-indigo-50">
          <span>{soundOn?"Sound on":"Sound off"}</span>
          <span className={`relative ml-auto inline-flex h-6 w-11 items-center rounded-full transition-colors ${soundOn?"bg-indigo-600":"bg-slate-300"}`}>
            <span className={`h-5 w-5 rounded-full bg-white shadow transition-all ${soundOn?"ml-[22px]":"ml-0.5"}`}/></span>
        </button>
        <button onClick={openSettings} className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-indigo-50">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/></svg>
          Settings</button>
        <p className="px-3 text-[11px] text-slate-400">Progress stored on this device</p>
      </div>
    </aside>
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur md:hidden">
      <div className="flex items-center justify-between px-4 py-3"><Logo/>
        <div className="flex items-center gap-2">
          <button onClick={onToggleSound} aria-label="Toggle sound" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600">{soundOn?"♪":"—"}</button>
          <button onClick={openSettings} aria-label="Settings" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg></button>
        </div></div>
    </header>
    <div className="relative md:pl-[240px] lg:pl-[260px]">
      <main className="mx-auto w-full max-w-[1400px] px-4 pb-28 pt-6 sm:px-6 md:pb-12 lg:px-8">{children}
        <footer className="no-print pt-8 text-center text-xs text-slate-400 md:text-left">TypingERA — Learn in Course, prove in Test, get your stamped report.</footer>
      </main>
    </div>
    <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden" aria-label="Main">
      <div className="grid grid-cols-6" style={{paddingBottom:"env(safe-area-inset-bottom)"}}>
        {NAV.map(item=>{const active=tab===item.id;return (
          <button key={item.id} onClick={()=>onTabChange(item.id)} aria-current={active?"page":undefined}
            className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[10px] font-semibold ${active?"text-indigo-700":"text-slate-500"}`}>
            {active&&<span className="absolute inset-x-2 bottom-1.5 top-1.5 rounded-xl bg-indigo-50"/>}
            <span className="relative">{item.icon}</span><span className="relative max-w-full truncate px-0.5">{item.label}</span>
          </button>);})}
      </div>
    </nav>
    <AnimatePresence>{settingsOpen&&(
      <motion.div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-[#0F1E3D]/40 p-4 sm:items-center"
        initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setSettingsOpen(false)}>
        <motion.div role="dialog" aria-label="Settings" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          initial={{y:24,opacity:0}} animate={{y:0,opacity:1}} exit={{y:24,opacity:0}} onClick={e=>e.stopPropagation()}>
          <h2 className="text-lg font-extrabold text-[#0F1E3D]">Settings</h2>
          <p className="mt-1 text-sm text-slate-500">Used on your test report.</p>
          <div className="mt-5 space-y-4">
            <label className="block"><span className="label">Account name</span>
              <input className="select mt-1.5" value={draft.accountName} onChange={e=>setDraft({...draft,accountName:e.target.value})} placeholder="Your name"/></label>
            <label className="block"><span className="label">Institute name</span>
              <input className="select mt-1.5" value={draft.instituteName} onChange={e=>setDraft({...draft,instituteName:e.target.value})} placeholder="TypingERA Institute"/></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className="label">Pass speed (WPM)</span>
                <input type="number" min={1} max={200} className="select mt-1.5" value={draft.minWpm} onChange={e=>setDraft({...draft,minWpm:Number(e.target.value)})}/></label>
              <label className="block"><span className="label">Pass accuracy %</span>
                <input type="number" min={1} max={100} className="select mt-1.5" value={draft.minAccuracy} onChange={e=>setDraft({...draft,minAccuracy:Number(e.target.value)})}/></label>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <button className="btn flex-1" onClick={()=>{onSettingsChange({...draft,accountName:draft.accountName.trim()||"Huzaifa",instituteName:draft.instituteName.trim()||"TypingERA Institute",minWpm:Math.max(1,draft.minWpm||30),minAccuracy:Math.min(100,Math.max(1,draft.minAccuracy||90))});setSettingsOpen(false);}}>Save settings</button>
            <button className="btn-ghost" onClick={()=>setSettingsOpen(false)}>Cancel</button>
          </div>
        </motion.div></motion.div>)}
    </AnimatePresence>
  </div>;
}
export function PageHeader({title,description,elo,level,levelTitle,streak}:{title:string;description:string;elo:number;level:number;levelTitle:string;streak:number}){
  return <div className="no-print mb-6 flex flex-wrap items-start justify-between gap-4">
    <div><h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-[#0F1E3D] sm:text-[34px]">{title}</h1>
    <p className="mt-1 flex items-center gap-2 text-[15px] text-slate-500">{description}<span className="h-1.5 w-1.5 rounded-full bg-indigo-500"/></p></div>
    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
      <span className="text-sm font-bold text-[#0F1E3D]">Level {level} · {levelTitle}</span>{streak>0&&<><span className="h-5 w-px bg-slate-200"/><span className="text-sm font-bold text-amber-600">🔥 {streak}</span></>}<span className="h-5 w-px bg-slate-200"/>
      <span className="text-sm font-semibold text-slate-600">{elo.toLocaleString()} Elo</span>
    </div></div>;
}
