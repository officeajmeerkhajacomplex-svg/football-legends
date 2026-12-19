import {
  ArcRotateCamera, Color3, HemisphericLight, Mesh, MeshBuilder, Scene,
  StandardMaterial, TransformNode, Vector3, DirectionalLight
} from "@babylonjs/core";
import { MatchState, PITCH } from "./simulation";

function makeMaterial(scene:Scene,name:string,color:Color3):StandardMaterial{
 const m=new StandardMaterial(name,scene);m.diffuseColor=color;return m;
}
export interface SceneActors{playerRoots:TransformNode[];ball:Mesh;camera:ArcRotateCamera}

export function buildFootballScene(scene:Scene,state:MatchState):SceneActors{
 scene.clearColor=new Color3(0.025,0.055,0.085).toColor4(1);
 new HemisphericLight("ambient",new Vector3(0,1,0),scene).intensity=0.82;
 const key=new DirectionalLight("stadium-key",new Vector3(-0.45,-1,0.25),scene);key.intensity=1.1;
 const grassA=makeMaterial(scene,"grass-dark",new Color3(0.055,0.24,0.14));
 const grassB=makeMaterial(scene,"grass-light",new Color3(0.07,0.29,0.17));
 const white=makeMaterial(scene,"pitch-lines",new Color3(0.84,0.91,0.83));
 const blue=makeMaterial(scene,"northstar-kit",new Color3(0.06,0.42,0.92));
 const red=makeMaterial(scene,"redhaven-kit",new Color3(0.9,0.25,0.14));
 const shorts=makeMaterial(scene,"shorts",new Color3(0.035,0.055,0.075));
 const skin=makeMaterial(scene,"skin",new Color3(0.69,0.46,0.31));
 const boots=makeMaterial(scene,"boots",new Color3(0.025,0.03,0.035));
 const ballMat=makeMaterial(scene,"football-material",new Color3(0.94,0.96,0.91));
 const standMat=makeMaterial(scene,"stand-material",new Color3(0.075,0.12,0.17));
 const seatA=makeMaterial(scene,"seat-a",new Color3(0.12,0.2,0.28));
 const seatB=makeMaterial(scene,"seat-b",new Color3(0.18,0.25,0.3));

 const ground=MeshBuilder.CreateGround("pitch", {width:PITCH.width,height:PITCH.length,subdivisions:1},scene);
 ground.position.y=-0.08;ground.material=grassA;
 for(let i=0;i<10;i++){
  const stripe=MeshBuilder.CreateGround("stripe-"+i,{width:PITCH.width,height:PITCH.length/10,subdivisions:1},scene);
  stripe.position.z=-PITCH.halfL+PITCH.length/20+i*PITCH.length/10;stripe.position.y=-0.06;stripe.material=i%2===0?grassB:grassA;
 }
 const line=(name:string,points:Vector3[])=>{
  const m=MeshBuilder.CreateLines(name,{points},scene);m.color=white.diffuseColor;m.position.y=0.025;return m;
 };
 const rect=(name:string,x1:number,z1:number,x2:number,z2:number)=>line(name,[
  new Vector3(x1,0,z1),new Vector3(x2,0,z1),new Vector3(x2,0,z2),new Vector3(x1,0,z2),new Vector3(x1,0,z1)
 ]);
 const circlePoints=(radius:number,z:number,x=0)=>{
  const pts:Vector3[]=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;pts.push(new Vector3(x+Math.cos(a)*radius,0,z+Math.sin(a)*radius));}return pts;
 };
 rect("touch-lines",-34,-52.5,34,52.5);
 line("halfway-line",[new Vector3(-34,0,0),new Vector3(34,0,0)]);
 line("centre-circle",circlePoints(9.15,0));
 const centre=MeshBuilder.CreateSphere("centre-spot",{diameter:0.22,segments:12},scene);centre.position.y=0.08;centre.material=white;
 rect("top-penalty-area",-20.16,52.5,20.16,36);rect("bottom-penalty-area",-20.16,-52.5,20.16,-36);
 rect("top-six-yard",-9.16,52.5,9.16,47);rect("bottom-six-yard",-9.16,-52.5,9.16,-47);
 line("corner-1",circlePoints(1,52.5,-34));line("corner-2",circlePoints(1,52.5,34));
 line("corner-3",circlePoints(1,-52.5,-34));line("corner-4",circlePoints(1,-52.5,34));

 const makeGoal=(z:number,direction:number)=>{
  for(const x of [-3.66,3.66]){
   const post=MeshBuilder.CreateBox("goal-post-"+z+"-"+x,{width:0.16,height:2.44,depth:0.16},scene);
   post.position.set(x,1.22,z);post.material=white;
  }
  const bar=MeshBuilder.CreateBox("goal-crossbar-"+z,{width:7.45,height:0.16,depth:0.16},scene);
  bar.position.set(0,2.44,z);bar.material=white;
  for(let i=0;i<=8;i++){
   const x=-3.66+i*7.32/8,back=z+direction*2.4;
   line("net-vertical-"+z+"-"+i,[new Vector3(x,0,z),new Vector3(x,2.42,z),new Vector3(x,2.42,back),new Vector3(x,0,back)]);
  }
  for(let j=0;j<=4;j++){
   const y=j*0.6;
   line("net-horizontal-"+z+"-"+j,[new Vector3(-3.66,y,z+direction*(j===4?0:2.4)),new Vector3(3.66,y,z+direction*(j===4?0:2.4))]);
  }
 };
 makeGoal(-52.5,-1);makeGoal(52.5,1);

 for(const side of [-1,1]){
  const stand=MeshBuilder.CreateBox("side-stand-"+side,{width:11,height:9,depth:120},scene);
  stand.position.set(side*40,4.4,0);stand.material=standMat;
  for(let row=0;row<8;row++){
   const seats=MeshBuilder.CreateBox("side-seats-"+side+"-"+row,{width:10.2,height:0.26,depth:112},scene);
   seats.position.set(side*(35.5+row*1.1),1+row*1.03,0);seats.material=row%2?seatA:seatB;
  }
 }
 for(const end of [-1,1]){
  const stand=MeshBuilder.CreateBox("end-stand-"+end,{width:90,height:8,depth:10},scene);
  stand.position.set(0,4,end*60);stand.material=standMat;
 }

 const playerRoots:TransformNode[]=[];
 for(const player of state.players){
  const root=new TransformNode("player-root-"+player.id,scene),kit=player.team===0?blue:red;
  const shirt=MeshBuilder.CreateBox("shirt-"+player.id,{width:0.72,height:1,depth:0.36},scene);
  shirt.parent=root;shirt.position.y=1.45;shirt.material=kit;
  const head=MeshBuilder.CreateSphere("head-"+player.id,{diameter:0.43,segments:12},scene);
  head.parent=root;head.position.y=2.22;head.material=skin;
  const shortsMesh=MeshBuilder.CreateBox("shorts-"+player.id,{width:0.66,height:0.38,depth:0.36},scene);
  shortsMesh.parent=root;shortsMesh.position.y=0.78;shortsMesh.material=shorts;
  for(const side of [-1,1]){
   const arm=MeshBuilder.CreateCylinder("arm-"+player.id+"-"+side,{height:0.92,diameter:0.2},scene);
   arm.parent=root;arm.position.set(side*0.49,1.5,0);arm.rotation.z=side*0.12;arm.material=kit;
   const leg=MeshBuilder.CreateCylinder("leg-"+player.id+"-"+side,{height:0.72,diameter:0.22},scene);
   leg.parent=root;leg.position.set(side*0.19,0.35,0);leg.material=shorts;
   const boot=MeshBuilder.CreateBox("boot-"+player.id+"-"+side,{width:0.22,height:0.13,depth:0.4},scene);
   boot.parent=root;boot.position.set(side*0.19,0.06,0.1);boot.material=boots;
  }
  root.position.set(player.position.x,0,player.position.z);playerRoots.push(root);
 }
 const ball=MeshBuilder.CreateSphere("football",{diameter:0.44,segments:20},scene);
 ball.material=ballMat;ball.position.set(0,0.22,0);
 const camera=new ArcRotateCamera("broadcast-camera",-Math.PI/2,1.12,92,new Vector3(0,0,0),scene);
 camera.lowerRadiusLimit=58;camera.upperRadiusLimit=115;camera.lowerBetaLimit=0.75;camera.upperBetaLimit=1.35;
 camera.inputs.clear();
 return {playerRoots,ball,camera};
}

export function syncFootballScene(actors:SceneActors,state:MatchState,dt:number):void{
 state.players.forEach((player,index)=>{
  const root=actors.playerRoots[index];
  root.position.x+=(player.position.x-root.position.x)*Math.min(1,dt*14);
  root.position.z+=(player.position.z-root.position.z)*Math.min(1,dt*14);
  root.rotation.y=player.facing;
  const moving=Math.hypot(player.velocity.x,player.velocity.z)>0.8;
  root.getChildMeshes().forEach((mesh,partIndex)=>{
   if(mesh.name.startsWith("leg-")||mesh.name.startsWith("arm-")){
    const swing=moving?Math.sin(performance.now()/100+player.id)*0.08:0;
    mesh.rotation.x=partIndex%2===0?swing:-swing;
   }
  });
  root.scaling.y=player.id===state.activePlayerId?1.04:1;
 });
 actors.ball.position.set(state.ball.position.x,state.ball.height,state.ball.position.z);
 actors.ball.rotation.x+=state.ball.velocity.z*dt*1.8;
 actors.ball.rotation.z-=state.ball.velocity.x*dt*1.8;
 const target=new Vector3(state.ball.position.x*0.34,0,state.ball.position.z*0.34);
 actors.camera.target=Vector3.Lerp(actors.camera.target,target,Math.min(1,dt*1.4));
}