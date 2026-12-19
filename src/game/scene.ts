import {
  ArcRotateCamera, Color3, DirectionalLight, HemisphericLight, Mesh, MeshBuilder,
  PointLight, Scene, StandardMaterial, TransformNode, Vector3, DynamicTexture
} from "@babylonjs/core";
import { MatchState, PITCH } from "./simulation";

function makeMaterial(scene:Scene,name:string,color:Color3,alpha=1):StandardMaterial{
 const mat=new StandardMaterial(name,scene);mat.diffuseColor=color;mat.alpha=alpha;return mat;
}
export interface PlayerRig { arms:TransformNode[]; legs:TransformNode[] }
export interface SceneActors {
 playerRoots:TransformNode[];
 playerRigs:PlayerRig[];
 ball:Mesh;
 camera:ArcRotateCamera;
}

function makeNumberTexture(scene:Scene,number:number):DynamicTexture{
 const texture=new DynamicTexture("shirt-number-"+number,{width:256,height:256},scene,true);
 texture.hasAlpha=true;
 const ctx=texture.getContext() as unknown as CanvasRenderingContext2D;
 ctx.clearRect(0,0,256,256);
 ctx.font="900 156px Arial";
 ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.lineWidth=16;ctx.strokeStyle="#10202e";
 ctx.strokeText(String(number),128,132);
 ctx.fillStyle="#ffffff";ctx.fillText(String(number),128,132);
 texture.update();
 return texture;
}

export function buildFootballScene(scene:Scene,state:MatchState):SceneActors{
 scene.clearColor=new Color3(0.018,0.04,0.065).toColor4(1);
 scene.ambientColor=new Color3(0.23,0.25,0.28);
 new HemisphericLight("stadium-ambient",new Vector3(0,1,0),scene).intensity=0.72;
 const key=new DirectionalLight("stadium-key",new Vector3(-0.4,-1,0.25),scene);
 key.intensity=1.05;

 const grassDark=makeMaterial(scene,"grass-dark",new Color3(0.025,0.18,0.105));
 const grassLight=makeMaterial(scene,"grass-light",new Color3(0.035,0.235,0.135));
 const lineMat=makeMaterial(scene,"pitch-lines",new Color3(0.88,0.94,0.88));
 const homeKit=makeMaterial(scene,"northstar-blue",new Color3(0.035,0.26,0.78));
 const awayKit=makeMaterial(scene,"redhaven-red",new Color3(0.78,0.095,0.075));
 const keeperKit=makeMaterial(scene,"keeper-gold",new Color3(0.94,0.63,0.08));
 const shorts=makeMaterial(scene,"shorts",new Color3(0.035,0.045,0.065));
 const socksHome=makeMaterial(scene,"home-socks",new Color3(0.9,0.93,1));
 const socksAway=makeMaterial(scene,"away-socks",new Color3(0.93,0.86,0.8));
 const skin=makeMaterial(scene,"skin",new Color3(0.67,0.43,0.29));
 const hair=makeMaterial(scene,"hair",new Color3(0.055,0.035,0.025));
 const boots=makeMaterial(scene,"boots",new Color3(0.018,0.023,0.03));
 const ballMat=makeMaterial(scene,"football-white",new Color3(0.96,0.97,0.91));
 const ballPatch=makeMaterial(scene,"football-dark-panels",new Color3(0.06,0.08,0.1));
 const standMat=makeMaterial(scene,"stadium-structure",new Color3(0.045,0.075,0.105));
 const seatA=makeMaterial(scene,"seats-a",new Color3(0.08,0.15,0.21));
 const seatB=makeMaterial(scene,"seats-b",new Color3(0.12,0.2,0.27));
 const crowdMats=[
  makeMaterial(scene,"crowd-blue",new Color3(0.13,0.34,0.53)),
  makeMaterial(scene,"crowd-light",new Color3(0.72,0.77,0.8)),
  makeMaterial(scene,"crowd-red",new Color3(0.55,0.16,0.14)),
  makeMaterial(scene,"crowd-gold",new Color3(0.71,0.48,0.16))
 ];

 // Grass is a set of alternating mowing bands.
 const ground=MeshBuilder.CreateGround("pitch-ground",{width:PITCH.width,height:PITCH.length,subdivisions:1},scene);
 ground.position.y=-0.08;ground.material=grassDark;
 for(let i=0;i<10;i++){
  const stripe=MeshBuilder.CreateGround("mowing-band-"+i,{width:PITCH.width,height:PITCH.length/10,subdivisions:1},scene);
  stripe.position.set(0,-0.055,-PITCH.halfL+PITCH.length/20+i*PITCH.length/10);
  stripe.material=i%2===0?grassLight:grassDark;
 }
 const drawLine=(name:string,points:Vector3[])=>{
  const mesh=MeshBuilder.CreateLines(name,{points},scene);mesh.color=lineMat.diffuseColor;mesh.position.y=0.025;return mesh;
 };
 const rect=(name:string,x1:number,z1:number,x2:number,z2:number)=>drawLine(name,[
  new Vector3(x1,0,z1),new Vector3(x2,0,z1),new Vector3(x2,0,z2),
  new Vector3(x1,0,z2),new Vector3(x1,0,z1)
 ]);
 const arc=(name:string,cx:number,cz:number,radius:number,start:number,end:number)=>{
  const pts:Vector3[]=[];for(let i=0;i<=28;i++){const a=start+(end-start)*i/28;pts.push(new Vector3(cx+Math.cos(a)*radius,0,cz+Math.sin(a)*radius));}
  drawLine(name,pts);
 };
 rect("pitch-boundary",-34,-52.5,34,52.5);
 drawLine("halfway-line",[new Vector3(-34,0,0),new Vector3(34,0,0)]);
 arc("centre-circle",0,0,9.15,0,Math.PI*2);
 const centreSpot=MeshBuilder.CreateSphere("centre-spot",{diameter:0.22,segments:12},scene);
 centreSpot.position.y=0.07;centreSpot.material=lineMat;
 rect("north-penalty-area",-20.16,52.5,20.16,36);
 rect("south-penalty-area",-20.16,-52.5,20.16,-36);
 rect("north-six-yard-box",-9.16,52.5,9.16,47);
 rect("south-six-yard-box",-9.16,-52.5,9.16,-47);
 for(const x of [-34,34]){arc("corner-arc-"+x+"-north",x,52.5,1,x===-34?0:Math.PI/2,x===-34?Math.PI/2:Math.PI);arc("corner-arc-"+x+"-south",x,-52.5,1,x===-34?3*Math.PI/2:Math.PI,x===-34?2*Math.PI:3*Math.PI/2);}

 // Goals have visible posts, crossbars and depth netting.
 const makeGoal=(z:number,direction:number)=>{
  for(const x of [-3.66,3.66]){
   const post=MeshBuilder.CreateCylinder("goal-post-"+z+"-"+x,{height:2.44,diameter:0.14,tessellation:12},scene);
   post.position.set(x,1.22,z);post.material=lineMat;
  }
  const crossbar=MeshBuilder.CreateCylinder("goal-crossbar-"+z,{height:7.4,diameter:0.14,tessellation:12},scene);
  crossbar.rotation.z=Math.PI/2;crossbar.position.set(0,2.44,z);crossbar.material=lineMat;
  const back=z+direction*2.5;
  for(let i=0;i<=10;i++){
   const x=-3.66+i*7.32/10;
   drawLine("net-depth-"+z+"-"+i,[new Vector3(x,0,z),new Vector3(x,2.4,z),new Vector3(x,2.4,back),new Vector3(x,0,back)]);
  }
  for(let j=0;j<=5;j++){
   const y=j*0.48;
   drawLine("net-roof-"+z+"-"+j,[new Vector3(-3.66,y,z+direction*(j===5?0:2.5)),new Vector3(3.66,y,z+direction*(j===5?0:2.5))]);
  }
  for(let i=0;i<=8;i++){
   const x=-3.66+i*7.32/8;
   drawLine("net-back-"+z+"-"+i,[new Vector3(x,0,back),new Vector3(x,2.4,back)]);
  }
 };
 makeGoal(-52.5,-1);makeGoal(52.5,1);

 // Stands, tiered seating and lightweight audience instances.
 for(const side of [-1,1]){
  const stand=MeshBuilder.CreateBox("long-stand-"+side,{width:11,height:10,depth:118},scene);
  stand.position.set(side*40,4.5,0);stand.material=standMat;
  for(let row=0;row<7;row++){
   const seat=MeshBuilder.CreateBox("seat-tier-"+side+"-"+row,{width:10.2,height:0.28,depth:114},scene);
   seat.position.set(side*(35.5+row*1.12),1.1+row*1.05,0);seat.material=row%2?seatA:seatB;
  }
 }
 for(const end of [-1,1]){
  const stand=MeshBuilder.CreateBox("end-stand-"+end,{width:90,height:10,depth:10},scene);
  stand.position.set(0,4.5,end*59.5);stand.material=standMat;
  for(let row=0;row<5;row++){
   const tier=MeshBuilder.CreateBox("end-seat-"+end+"-"+row,{width:86,height:0.28,depth:9},scene);
   tier.position.set(0,1.1+row*1.15,end*(55.2+row*0.12));tier.material=row%2?seatA:seatB;
  }
 }
 const crowdBases=crowdMats.map((mat,i)=>{
  const base=MeshBuilder.CreateSphere("crowd-instance-base-"+i,{diameter:0.25,segments:5},scene);
  base.material=mat;base.position.y=-100;base.scaling.setAll(0.01);return base;
 });
 let crowdIndex=0;
 for(const side of [-1,1]){
  for(let row=0;row<7;row++){
   for(let col=0;col<48;col++){
    const z=-54+col*2.28;
    const x=side*(36.2+row*1.05);
    const base=crowdBases[(row*3+col+ (side===1?1:0))%crowdBases.length];
    const person=base.createInstance("crowd-"+crowdIndex++);
    person.position.set(x,1.8+row*0.9,z);
    person.scaling.set(0.75,1.15,0.75);
   }
  }
 }
 for(const end of [-1,1]){
  for(let row=0;row<5;row++){
   for(let col=0;col<34;col++){
    const x=-40+col*2.42, z=end*(55.7+row*0.1);
    const base=crowdBases[(row+col+(end===1?2:0))%crowdBases.length];
    const person=base.createInstance("end-crowd-"+crowdIndex++);
    person.position.set(x,1.8+row*1.0,z);person.scaling.set(0.75,1.1,0.75);
   }
  }
 }

 // Four floodlight towers make the stadium read as a venue rather than an empty field.
 for(const x of [-1,1]){
  for(const z of [-1,1]){
   const pole=MeshBuilder.CreateCylinder("floodlight-pole-"+x+"-"+z,{height:17,diameter:0.42,tessellation:10},scene);
   pole.position.set(x*46,8.5,z*57);pole.material=standMat;
   const rig=MeshBuilder.CreateBox("floodlight-rig-"+x+"-"+z,{width:3.8,height:0.65,depth:0.65},scene);
   rig.position.set(x*45,16.9,z*56);rig.material=lineMat;
   const glow=MeshBuilder.CreateSphere("floodlight-glow-"+x+"-"+z,{diameter:0.85,segments:10},scene);
   glow.position.set(x*45,16.8,z*56);glow.material=makeMaterial(scene,"lamp-"+x+"-"+z,new Color3(0.8,0.9,1));
   const light=new PointLight("floodlight-"+x+"-"+z,new Vector3(x*-44,15,z*-48),scene);
   light.position.set(x*45,16.3,z*56);light.intensity=0.55;light.range=110;
  }
 }

 // Build readable, stylized humanoid players with animated limb pivots.
 const playerRoots:TransformNode[]=[],playerRigs:PlayerRig[]=[];
 for(const player of state.players){
  const root=new TransformNode("player-root-"+player.id,scene);
  const kit=player.role==="GK"?keeperKit:(player.team===0?homeKit:awayKit);
  const socks=player.team===0?socksHome:socksAway;
  const shadowMat=makeMaterial(scene,"player-shadow-"+player.id,new Color3(0.005,0.012,0.018),0.28);
  shadowMat.disableLighting=true;
  const shadow=MeshBuilder.CreateCylinder("shadow-"+player.id,{height:0.012,diameter:1.05,tessellation:16},scene);
  shadow.parent=root;shadow.position.y=0.018;shadow.material=shadowMat;
  const body=MeshBuilder.CreateCapsule("torso-"+player.id,{height:1.12,radius:0.34,tessellation:12},scene);
  body.parent=root;body.position.y=1.48;body.material=kit;
  const collar=MeshBuilder.CreateCylinder("neck-"+player.id,{height:0.2,diameter:0.2,tessellation:10},scene);
  collar.parent=root;collar.position.y=2.08;collar.material=skin;
  const head=MeshBuilder.CreateSphere("head-"+player.id,{diameter:0.42,segments:16},scene);
  head.parent=root;head.position.y=2.34;head.material=skin;
  const hairCap=MeshBuilder.CreateSphere("hair-"+player.id,{diameter:0.43,segments:12},scene);
  hairCap.parent=root;hairCap.position.set(0,2.48,-0.015);hairCap.scaling.y=0.38;hairCap.material=hair;
  const shortsMesh=MeshBuilder.CreateBox("shorts-"+player.id,{width:0.62,height:0.38,depth:0.34},scene);
  shortsMesh.parent=root;shortsMesh.position.y=0.83;shortsMesh.material=shorts;

  const arms:TransformNode[]=[],legs:TransformNode[]=[];
  for(const side of [-1,1]){
   const armPivot=new TransformNode("arm-pivot-"+player.id+"-"+side,scene);
   armPivot.parent=root;armPivot.position.set(side*0.39,1.85,0);arms.push(armPivot);
   const upperArm=MeshBuilder.CreateCapsule("upper-arm-"+player.id+"-"+side,{height:0.74,radius:0.115,tessellation:10},scene);
   upperArm.parent=armPivot;upperArm.position.y=-0.34;upperArm.material=kit;
   const hand=MeshBuilder.CreateSphere("hand-"+player.id+"-"+side,{diameter:0.2,segments:8},scene);
   hand.parent=armPivot;hand.position.y=-0.73;hand.material=skin;

   const legPivot=new TransformNode("leg-pivot-"+player.id+"-"+side,scene);
   legPivot.parent=root;legPivot.position.set(side*0.18,0.79,0);legs.push(legPivot);
   const thigh=MeshBuilder.CreateCapsule("thigh-"+player.id+"-"+side,{height:0.57,radius:0.14,tessellation:10},scene);
   thigh.parent=legPivot;thigh.position.y=-0.25;thigh.material=shorts;
   const sock=MeshBuilder.CreateCylinder("sock-"+player.id+"-"+side,{height:0.42,diameterTop:0.19,diameterBottom:0.22,tessellation:10},scene);
   sock.parent=legPivot;sock.position.y=-0.62;sock.material=socks;
   const boot=MeshBuilder.CreateSphere("boot-"+player.id+"-"+side,{diameter:0.3,segments:10},scene);
   boot.parent=legPivot;boot.position.set(0,-0.83,0.11);boot.scaling.set(0.8,0.46,1.45);boot.material=boots;
  }
  // The number is camera-facing so it stays readable during play.
  const numberTexture=makeNumberTexture(scene,player.number);
  const numberMat=new StandardMaterial("number-material-"+player.id,scene);
  numberMat.diffuseTexture=numberTexture;numberMat.opacityTexture=numberTexture;
  numberMat.emissiveColor=new Color3(0.8,0.85,0.95);numberMat.backFaceCulling=false;
  const number=MeshBuilder.CreatePlane("shirt-number-"+player.id,{width:0.27,height:0.3},scene);
  number.parent=root;number.position.set(0,1.52,0);number.billboardMode=Mesh.BILLBOARDMODE_ALL;number.material=numberMat;

  root.position.set(player.position.x,0,player.position.z);
  playerRoots.push(root);playerRigs.push({arms,legs});
 }

 const ball=MeshBuilder.CreateSphere("football",{diameter:0.44,segments:24},scene);
 ball.material=ballMat;ball.position.set(0,0.22,0);
 for(let i=0;i<6;i++){
  const angle=i*Math.PI/3;
  const patch=MeshBuilder.CreateSphere("ball-panel-"+i,{diameter:0.105,segments:8},scene);
  patch.parent=ball;
  patch.position.set(Math.cos(angle)*0.13,Math.sin(angle)*0.13,0.16*Math.cos(angle*0.5));
  patch.scaling.set(1,1,0.28);patch.material=ballPatch;
 }
 const camera=new ArcRotateCamera("broadcast-camera",Math.PI,1.13,112,new Vector3(0,0,0),scene);
 camera.lowerRadiusLimit=88;camera.upperRadiusLimit=145;camera.lowerBetaLimit=0.86;camera.upperBetaLimit=1.32;
 camera.fov=0.72;camera.inputs.clear();
 scene.activeCamera=camera;
 return {playerRoots,playerRigs,ball,camera};
}

export function syncFootballScene(actors:SceneActors,state:MatchState,dt:number):void{
 state.players.forEach((player,index)=>{
  const root=actors.playerRoots[index],rig=actors.playerRigs[index];
  root.position.x+=(player.position.x-root.position.x)*Math.min(1,dt*15);
  root.position.z+=(player.position.z-root.position.z)*Math.min(1,dt*15);
  root.rotation.y=player.facing;
  const speed=Math.hypot(player.velocity.x,player.velocity.z);
  const stride=Math.min(1,speed/6);
  const cycle=performance.now()/115+player.id*0.73;
  rig.legs[0].rotation.x=Math.sin(cycle)*0.62*stride;
  rig.legs[1].rotation.x=-Math.sin(cycle)*0.62*stride;
  rig.arms[0].rotation.x=-Math.sin(cycle)*0.42*stride;
  rig.arms[1].rotation.x=Math.sin(cycle)*0.42*stride;
  root.scaling.y=player.id===state.activePlayerId?1.025:1;
 });
 actors.ball.position.set(state.ball.position.x,state.ball.height,state.ball.position.z);
 actors.ball.rotation.x+=state.ball.velocity.z*dt*2.1;
 actors.ball.rotation.z-=state.ball.velocity.x*dt*2.1;
 const target=new Vector3(state.ball.position.x*0.18,0.25,state.ball.position.z*0.22);
 actors.camera.target=Vector3.Lerp(actors.camera.target,target,Math.min(1,dt*1.15));
}