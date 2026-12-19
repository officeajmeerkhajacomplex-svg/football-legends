export type TeamId = 0 | 1;
export type MatchPhase = "live" | "goal" | "finished";
export interface Vec2 { x: number; z: number }
export interface PlayerState {
  id:number; team:TeamId; number:number; role:"GK"|"DEF"|"MID"|"ATT";
  position:Vec2; velocity:Vec2; home:Vec2; facing:number; stamina:number;
}
export interface BallState { position:Vec2; height:number; velocity:Vec2; verticalVelocity:number }
export interface MatchStats {
  goals:[number,number]; shots:[number,number]; passes:[number,number];
  saves:[number,number]; possession:[number,number];
}
export interface MatchState {
  players:PlayerState[]; ball:BallState; activePlayerId:number; phase:MatchPhase;
  time:number; duration:number; goalPause:number; stats:MatchStats;
  lastTouch:TeamId|null; possessorId:number|null; goalMessage:string;
}
export interface Controls { x:number; z:number; sprint:boolean }
export type MatchCommand="shoot"|"pass"|"through"|"cross"|"touch"|"switch";
export const PITCH={width:68,length:105,halfW:34,halfL:52.5,goalW:7.32,goalH:2.44};
export const FIXED_DT=1/60;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const length=(v:Vec2)=>Math.hypot(v.x,v.z);
const subtract=(a:Vec2,b:Vec2):Vec2=>({x:a.x-b.x,z:a.z-b.z});
const normalize=(v:Vec2):Vec2=>{const n=length(v)||1;return{x:v.x/n,z:v.z/n};};
const formation:Vec2[]=[
 {x:0,z:-47},{x:-24,z:-34},{x:-8,z:-36},{x:8,z:-36},{x:24,z:-34},
 {x:-22,z:-11},{x:-7,z:-15},{x:7,z:-15},{x:22,z:-11},{x:-10,z:12},{x:10,z:12}
];
export function homePosition(team:TeamId,index:number):Vec2{
 const p=formation[index];return{x:p.x,z:p.z*(team===0?1:-1)};
}
export function createInitialMatch(duration=180):MatchState{
 const players:PlayerState[]=[];
 for(const team of [0,1] as const){
  formation.forEach((_,i)=>{
   const home=homePosition(team,i);
   players.push({id:team*11+i,team,number:i===0?1:i+4,role:i===0?"GK":i<5?"DEF":i<9?"MID":"ATT",
    position:{...home},velocity:{x:0,z:0},home,facing:team===0?0:Math.PI,stamina:100});
  });
 }
 // Place the selected attacker near the opening kickoff so the first touch is playable.
 const kickoffPlayer=players[9];
 kickoffPlayer.position={x:-2,z:-1.5};
 kickoffPlayer.home={x:-2,z:-1.5};
 return {players,ball:{position:{x:0,z:0},height:0.22,velocity:{x:0,z:0},verticalVelocity:0},
  activePlayerId:9,phase:"live",time:0,duration,goalPause:0,
  stats:{goals:[0,0],shots:[0,0],passes:[0,0],saves:[0,0],possession:[0,0]},
  lastTouch:null,possessorId:null,goalMessage:""};
}
export function getActivePlayer(s:MatchState):PlayerState{
 return s.players.find(p=>p.id===s.activePlayerId)??s.players[9];
}
export function switchPlayer(s:MatchState):void{
 const candidates=s.players.filter(p=>p.team===0&&p.role!=="GK");
 candidates.sort((a,b)=>length(subtract(a.position,s.ball.position))-length(subtract(b.position,s.ball.position)));
 const current=candidates.findIndex(p=>p.id===s.activePlayerId);
 s.activePlayerId=candidates[(current+1)%candidates.length]?.id??candidates[0].id;
}
export function applyCommand(s:MatchState,command:MatchCommand):void{
 if(s.phase!=="live")return;
 const player=getActivePlayer(s),distance=length(subtract(s.ball.position,player.position));
 if(command==="switch"){switchPlayer(s);return;}
 if(command==="touch"){
  if(distance<3.2){
   const aim=normalize({x:s.ball.position.x-player.position.x,z:s.ball.position.z-player.position.z+0.4});
   s.ball.velocity.x+=aim.x*2.8;s.ball.velocity.z+=aim.z*2.8;
   s.lastTouch=player.team;s.possessorId=player.id;
  }
  return;
 }
 const hasControl=s.possessorId===player.id;
 if(s.possessorId!==null&&!hasControl)return;
 if(distance>(hasControl?4.5:2.7)||s.ball.height>1.1)return;
 s.possessorId=null;
 let direction=normalize({x:-s.ball.position.x*0.12,z:1}),power=0;
 if(command==="shoot"){power=22;s.ball.verticalVelocity=3.3;s.stats.shots[0]++;}
 else{
  const targets=s.players.filter(p=>p.team===0&&p.id!==player.id&&p.role!=="GK")
   .map(p=>({p,score:p.position.z-player.position.z-Math.abs(p.position.x-player.position.x)*0.05}))
   .filter(v=>command!=="through"||v.score>0).sort((a,b)=>b.score-a.score);
  direction=targets[0]?normalize(subtract(targets[0].p.position,s.ball.position)):{x:0,z:1};
  power=command==="cross"?17:command==="through"?15:12;
  s.ball.verticalVelocity=command==="cross"?4.5:command==="through"?0.9:0.15;s.stats.passes[0]++;
 }
 s.ball.velocity.x=direction.x*power+player.velocity.x*0.25;
 s.ball.velocity.z=direction.z*power+player.velocity.z*0.25;s.lastTouch=0;
}
function moveToward(p:PlayerState,target:Vec2,maxSpeed:number,dt:number):void{
 const delta=subtract(target,p.position),distance=length(delta);
 const desired=distance>0.05?{x:delta.x/distance*Math.min(maxSpeed,distance*2.4),z:delta.z/distance*Math.min(maxSpeed,distance*2.4)}:{x:0,z:0};
 p.velocity.x+=(desired.x-p.velocity.x)*Math.min(1,dt*4.8);
 p.velocity.z+=(desired.z-p.velocity.z)*Math.min(1,dt*4.8);
 p.position.x=clamp(p.position.x+p.velocity.x*dt,-PITCH.halfW+1.5,PITCH.halfW-1.5);
 p.position.z=clamp(p.position.z+p.velocity.z*dt,-PITCH.halfL+1.5,PITCH.halfL-1.5);
 if(length(p.velocity)>0.3)p.facing=Math.atan2(p.velocity.x,p.velocity.z);
}
function updateAi(s:MatchState,dt:number):void{
 for(const p of s.players){
  if(p.id===s.activePlayerId&&p.team===0)continue;
  const sign=p.team===0?1:-1,ownGoalZ=p.team===0?-PITCH.halfL:PITCH.halfL,ball=s.ball.position;
  let target={...p.home};
  if(p.role==="GK"){
   target={x:clamp(ball.x*0.36,-3.2,3.2),z:ownGoalZ+sign*2.8};
   if(Math.abs(ball.z-ownGoalZ)<19)target.x=clamp(ball.x*0.56,-4.2,4.2);
  }else if(s.possessorId===p.id){
   target={x:clamp(p.position.x*0.72,-15,15),z:clamp(p.position.z+sign*7,-PITCH.halfL+3,PITCH.halfL-3)};
  }else{
   const teammates=s.players.filter(q=>q.team===p.team&&q.role!=="GK");
   const nearest=teammates.reduce((best,q)=>length(subtract(q.position,ball))<length(subtract(best.position,ball))?q:best);
   const distance=length(subtract(p.position,ball)),ballInAttackingHalf=p.team===0?ball.z>-12:ball.z<12;
   if(ballInAttackingHalf&&nearest.id===p.id)target={x:ball.x,z:ball.z-sign*1.4};
   else{
    target.x+=clamp(ball.x*0.13,-4,4);target.z+=clamp((ball.z-p.home.z)*0.12,-5,5);
    if(p.role==="ATT"&&distance<24)target.z+=sign*3.5;
   }
   if(distance<5&&p.team!==(s.lastTouch??0))target={x:ball.x,z:ball.z-sign*1.1};
  }
  moveToward(p,target,p.role==="GK"?5.2:5.8,dt);
 }
}
function updateBall(s:MatchState,dt:number):void{
 const b=s.ball;b.position.x+=b.velocity.x*dt;b.position.z+=b.velocity.z*dt;
 b.height+=b.verticalVelocity*dt;b.verticalVelocity-=9.81*dt;
 if(b.height<0.22){
  b.height=0.22;if(b.verticalVelocity< -1.4)b.verticalVelocity*=-0.34;else b.verticalVelocity=0;
  b.velocity.x*=Math.pow(0.91,dt*60);b.velocity.z*=Math.pow(0.91,dt*60);
 }else{b.velocity.x*=Math.pow(0.996,dt*60);b.velocity.z*=Math.pow(0.996,dt*60);}
 if(Math.abs(b.position.x)>PITCH.halfW-0.25){
  b.position.x=clamp(b.position.x,-PITCH.halfW+0.25,PITCH.halfW-0.25);b.velocity.x*=-0.55;
 }
 const nearGoal=Math.abs(b.position.z)>PITCH.halfL-0.8;
 if(nearGoal&&Math.abs(b.position.x)<PITCH.goalW/2+0.4&&b.height>PITCH.goalH-0.35&&b.height<PITCH.goalH+0.3){
  b.verticalVelocity=Math.abs(b.verticalVelocity)*0.65+1;b.velocity.z*=-0.6;
 }
}
function updateContacts(s:MatchState,dt:number):void{
 const b=s.ball;
 for(const p of s.players){
  const dx=b.position.x-p.position.x,dz=b.position.z-p.position.z,distance=Math.hypot(dx,dz);
  if(p.role==="GK"&&distance<1.35&&b.height<2.55){
   const headingToGoal=p.team===0?b.velocity.z< -0.4:b.velocity.z>0.4;
   if(headingToGoal){
    s.stats.saves[p.team]++;
    b.velocity.x+=clamp(dx*2.4,-4,4);
    b.velocity.z=p.team===0?Math.abs(b.velocity.z)*0.58+4.2:-(Math.abs(b.velocity.z)*0.58+4.2);
    b.verticalVelocity=Math.max(2.2,Math.abs(b.verticalVelocity)*0.55);
    s.possessorId=null;s.lastTouch=p.team;
    continue;
   }
  }
  if(distance<0.86&&b.height<0.85){
   const speed=Math.hypot(b.velocity.x,b.velocity.z);
   if(s.possessorId===null&&speed<8.5){
    s.possessorId=p.id;s.lastTouch=p.team;
   }else if(s.possessorId!==p.id&&speed>3.5){
    const n=distance>0.001?{x:dx/distance,z:dz/distance}:{x:0,z:p.team===0?1:-1};
    b.velocity.x+=n.x*1.1*dt*12;b.velocity.z+=n.z*1.1*dt*12;
   }
  }
 }
 if(s.possessorId!==null){
  const owner=s.players.find(p=>p.id===s.possessorId);
  if(!owner||Math.hypot(b.position.x-owner.position.x,b.position.z-owner.position.z)>2.2||b.height>1.1)s.possessorId=null;
 }
}
function updateDribble(s:MatchState,dt:number):void{
 if(s.possessorId===null)return;
 const owner=s.players.find(p=>p.id===s.possessorId);
 if(!owner){s.possessorId=null;return;}
 const target={
  x:owner.position.x+Math.sin(owner.facing)*0.72,
  z:owner.position.z+Math.cos(owner.facing)*0.72
 };
 const dx=target.x-s.ball.position.x,dz=target.z-s.ball.position.z;
 s.ball.velocity.x+=(dx*17-s.ball.velocity.x*5.2)*dt;
 s.ball.velocity.z+=(dz*17-s.ball.velocity.z*5.2)*dt;
 const maxSpeed=Math.max(3.2,Math.hypot(owner.velocity.x,owner.velocity.z)+2.2);
 const speed=Math.hypot(s.ball.velocity.x,s.ball.velocity.z);
 if(speed>maxSpeed){s.ball.velocity.x=s.ball.velocity.x/speed*maxSpeed;s.ball.velocity.z=s.ball.velocity.z/speed*maxSpeed;}
 s.ball.height=0.22;s.ball.verticalVelocity=0;
}

function updateAiPossession(s:MatchState):void{
 if(s.possessorId===null)return;
 const carrier=s.players.find(p=>p.id===s.possessorId);
 if(!carrier||carrier.id===s.activePlayerId&&carrier.team===0)return;
 const sign=carrier.team===0?1:-1;
 const goal={x:clamp(-s.ball.position.x*0.12,-2.8,2.8),z:sign*PITCH.halfL};
 const toGoal=subtract(goal,s.ball.position),distance=length(toGoal);
 if(distance<23&&Math.abs(s.ball.position.x)<15){
  const aim=normalize(toGoal);
  s.ball.velocity.x=aim.x*17;s.ball.velocity.z=aim.z*17;
  s.ball.verticalVelocity=2.0;s.stats.shots[carrier.team]++;
  s.lastTouch=carrier.team;s.possessorId=null;
  return;
 }
 const defenders=s.players.filter(p=>p.team!==carrier.team&&p.role!=="GK");
 const pressure=defenders.some(p=>length(subtract(p.position,carrier.position))<2.3);
 if(pressure){
  const teammate=s.players.filter(p=>p.team===carrier.team&&p.id!==carrier.id&&p.role!=="GK")
   .filter(p=>(p.position.z-carrier.position.z)*sign>3)
   .sort((a,b)=>length(subtract(a.position,carrier.position))-length(subtract(b.position,carrier.position)))[0];
  if(teammate){
   const aim=normalize(subtract(teammate.position,s.ball.position));
   s.ball.velocity.x=aim.x*12;s.ball.velocity.z=aim.z*12;
   s.ball.verticalVelocity=0.4;s.stats.passes[carrier.team]++;
   s.lastTouch=carrier.team;s.possessorId=null;
  }
 }
}
function checkGoal(s:MatchState):void{
 const p=s.ball.position,radius=0.22;
 const crossed=Math.abs(p.z)>PITCH.halfL+radius;
 const inside=Math.abs(p.x)<PITCH.goalW/2-radius;
 const underBar=s.ball.height+radius<PITCH.goalH;
 if(crossed&&inside&&underBar){
  const team:TeamId=p.z>0?0:1;s.stats.goals[team]++;s.phase="goal";s.goalPause=2.2;
  s.goalMessage=team===0?"GOAL! NORTHSTAR FC":"GOAL! REDHAVEN UNITED";
  s.ball.velocity={x:0,z:0};s.possessorId=null;
 }else if(crossed){s.ball.position.z=Math.sign(p.z)*(PITCH.halfL-0.3);s.ball.velocity.z*=-0.45;}
}
export function stepMatch(s:MatchState,controls:Controls,dt=FIXED_DT):void{
 if(s.phase==="finished")return;
 if(s.phase==="goal"){
  s.goalPause-=dt;
  if(s.goalPause<=0){
   s.phase="live";s.ball={position:{x:0,z:0},height:0.22,velocity:{x:0,z:0},verticalVelocity:0};
   s.players.forEach(p=>{p.position={...p.home};p.velocity={x:0,z:0};});
   const kickoff=s.players.find(p=>p.id===9);if(kickoff){kickoff.position={x:-2,z:-1.5};kickoff.home={x:-2,z:-1.5};}
   s.lastTouch=null;s.possessorId=null;
  }return;
 }
 s.time+=dt;if(s.time>=s.duration){s.time=s.duration;s.phase="finished";return;}
 const active=getActivePlayer(s),mag=Math.min(1,Math.hypot(controls.x,controls.z)),speed=controls.sprint?9.2:6.2;
 const divisor=mag>1?mag:1,targetX=controls.x/divisor*speed,targetZ=controls.z/divisor*speed;
 active.velocity.x+=(targetX-active.velocity.x)*Math.min(1,dt*8);
 active.velocity.z+=(targetZ-active.velocity.z)*Math.min(1,dt*8);
 active.position.x=clamp(active.position.x+active.velocity.x*dt,-PITCH.halfW+1.4,PITCH.halfW-1.4);
 active.position.z=clamp(active.position.z+active.velocity.z*dt,-PITCH.halfL+1.4,PITCH.halfL-1.4);
 if(mag>0.1)active.facing=Math.atan2(controls.x,controls.z);
 updateAi(s,dt);updateBall(s,dt);updateContacts(s,dt);updateAiPossession(s);updateDribble(s,dt);checkGoal(s);
 if(s.lastTouch!==null)s.stats.possession[s.lastTouch]+=dt;
}
export function formatClock(seconds:number):string{
 const n=Math.max(0,Math.floor(seconds));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
}