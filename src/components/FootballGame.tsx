import { useEffect, useRef, useState } from "react";
import { Engine, Scene } from "@babylonjs/core";
import { buildFootballScene, syncFootballScene } from "../game/scene";
import {
 applyCommand, createInitialMatch, FIXED_DT, formatClock, getActivePlayer, stepMatch,
 type MatchCommand, type MatchState
} from "../game/simulation";

interface Props { onExit:()=>void }
const commandKeys:Record<string,MatchCommand>={j:"shoot",k:"pass",l:"through",e:"cross",q:"switch"," ":"touch"};

export function FootballGame({onExit}:Props){
 const canvasRef=useRef<HTMLCanvasElement>(null);
 const matchRef=useRef<MatchState>(createInitialMatch(180));
 const keysRef=useRef(new Set<string>());
 const commandsRef=useRef<MatchCommand[]>([]);
 const pausedRef=useRef(false);
 const [hud,setHud]=useState({home:0,away:0,clock:"00:00",phase:"live",active:"PLAYER 10",paused:false});

 useEffect(()=>{
  const canvas=canvasRef.current;if(!canvas)return;
  const engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,antialias:true});
  const scene=new Scene(engine),state=matchRef.current,actors=buildFootballScene(scene,state);
  let accumulator=0,last=performance.now(),hudElapsed=0;
  const onKeyDown=(event:KeyboardEvent)=>{
   const key=event.key.toLowerCase();
   if(["w","a","s","d","shift","j","k","l","e","q"," ","escape"].includes(key))event.preventDefault();
   if(key==="escape"){pausedRef.current=!pausedRef.current;setHud(h=>({...h,paused:pausedRef.current}));return;}
   if(commandKeys[key]&&!keysRef.current.has(key))commandsRef.current.push(commandKeys[key]);
   keysRef.current.add(key);
  };
  const onKeyUp=(event:KeyboardEvent)=>keysRef.current.delete(event.key.toLowerCase());
  const resize=()=>engine.resize();
  window.addEventListener("keydown",onKeyDown);window.addEventListener("keyup",onKeyUp);window.addEventListener("resize",resize);

  engine.runRenderLoop(()=>{
   const now=performance.now(),frame=Math.min(0.05,(now-last)/1000);last=now;
   if(!pausedRef.current&&state.phase!=="finished"){
    accumulator+=frame;
    while(accumulator>=FIXED_DT){
     const keys=keysRef.current;
     const controls={
      x:(keys.has("d")?1:0)-(keys.has("a")?1:0),
      z:(keys.has("w")?1:0)-(keys.has("s")?1:0),
      sprint:keys.has("shift")
     };
     if(commandsRef.current.length)applyCommand(state,commandsRef.current.shift()!);
     stepMatch(state,controls,FIXED_DT);accumulator-=FIXED_DT;hudElapsed+=FIXED_DT;
    }
   }
   syncFootballScene(actors,state,frame||FIXED_DT);scene.render();
   if(hudElapsed>0.12){
    hudElapsed=0;const active=getActivePlayer(state);
    setHud({home:state.stats.goals[0],away:state.stats.goals[1],clock:formatClock(state.time),
     phase:state.phase,active:"PLAYER "+active.number,paused:pausedRef.current});
   }
  });
  return ()=>{
   engine.stopRenderLoop();window.removeEventListener("keydown",onKeyDown);
   window.removeEventListener("keyup",onKeyUp);window.removeEventListener("resize",resize);
   scene.dispose();engine.dispose();
  };
 },[]);

 const reset=()=>{
  Object.assign(matchRef.current,createInitialMatch(180));pausedRef.current=false;
  keysRef.current.clear();commandsRef.current=[];
  setHud({home:0,away:0,clock:"00:00",phase:"live",active:"PLAYER 10",paused:false});
 };
 const phaseText=hud.phase==="goal"?matchRef.current.goalMessage:hud.phase==="finished"?"FULL TIME":hud.paused?"MATCH PAUSED":"LIVE MATCH";
 return <main className="game">
  <canvas ref={canvasRef} aria-label="3D football match" />
  <div className="topbar">
   <button className="back" onClick={onExit}>← MENU</button>
   <div className="score">
    <span className="home">NORTHSTAR FC</span><b>{hud.home} <i>:</i> {hud.away}</b>
    <span className="away">REDHAVEN UNITED</span><small>{hud.clock}</small>
   </div>
   <button className="pause" onClick={()=>{pausedRef.current=!pausedRef.current;setHud(h=>({...h,paused:pausedRef.current}));}}>{hud.paused?"RESUME":"PAUSE"}</button>
  </div>
  {hud.phase==="goal"&&<div className="banner"><b>{phaseText}</b><small>THE CROWD GOES WILD</small></div>}
  {(hud.paused||hud.phase==="finished")&&<div className="modal">
   <label>{hud.phase==="finished"?"MATCH COMPLETE":"PAUSE MENU"}</label>
   <h2>{hud.phase==="finished"?"FULL TIME":"TAKE A BREATHER."}</h2>
   <strong>{hud.home} — {hud.away}</strong>
   <p>{hud.phase==="finished"?"Your match has ended. Start another quick match to play again.":"The match clock is stopped while the game is paused."}</p>
   <button onClick={hud.phase==="finished"?reset:()=>{pausedRef.current=false;setHud(h=>({...h,paused:false}));}}>{hud.phase==="finished"?"PLAY AGAIN":"RESUME MATCH"}</button>
   <button className="secondary" onClick={onExit}>BACK TO MAIN MENU</button>
  </div>}
  <div className="state">● {phaseText}<small>CONTROLLED PLAYER · {hud.active}</small></div>
  <div className="help"><b>W A S D</b> MOVE <b>SHIFT</b> SPRINT <b>J</b> SHOOT <b>K</b> PASS <b>L</b> THROUGH <b>E</b> CROSS <b>Q</b> SWITCH</div>
 </main>;
}