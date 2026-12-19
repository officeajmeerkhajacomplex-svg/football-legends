import { describe, expect, it } from "vitest";
import { applyCommand, createInitialMatch, PITCH, stepMatch } from "./simulation";

describe("football match simulation",()=>{
 it("creates 22 unique players in two teams",()=>{
  const m=createInitialMatch();expect(m.players).toHaveLength(22);
  expect(new Set(m.players.map(p=>p.id)).size).toBe(22);
  expect(m.players.filter(p=>p.team===0)).toHaveLength(11);
  expect(m.players.filter(p=>p.team===1)).toHaveLength(11);
 });
 it("advances time in fixed simulation steps",()=>{
  const m=createInitialMatch(10);for(let i=0;i<60;i++)stepMatch(m,{x:0,z:0,sprint:false},1/60);
  expect(m.time).toBeCloseTo(1,5);
 });
 it("moves the user-controlled player",()=>{
  const m=createInitialMatch(),p=m.players.find(q=>q.id===m.activePlayerId)!;const before=p.position.z;
  for(let i=0;i<30;i++)stepMatch(m,{x:0,z:1,sprint:false},1/60);expect(p.position.z).toBeGreaterThan(before);
 });
 it("applies a shot impulse when the ball is close",()=>{
  const m=createInitialMatch(),p=m.players.find(q=>q.id===m.activePlayerId)!;
  m.ball.position={x:p.position.x,z:p.position.z+0.5};applyCommand(m,"shoot");
  expect(m.stats.shots[0]).toBe(1);expect(m.ball.velocity.z).toBeGreaterThan(0);
 });
 it("detects a goal once the ball crosses the goal line",()=>{
  const m=createInitialMatch();m.ball.position={x:0,z:PITCH.halfL};m.ball.height=0.5;m.ball.velocity={x:0,z:18};
  stepMatch(m,{x:0,z:0,sprint:false},1/60);expect(m.phase).toBe("goal");expect(m.stats.goals[0]).toBe(1);
 });
 it("ends a short match at its configured duration",()=>{
  const m=createInitialMatch(0.1);for(let i=0;i<20;i++)stepMatch(m,{x:0,z:0,sprint:false},1/60);
  expect(m.phase).toBe("finished");
 });

 it("acquires close control and keeps the ball moving with the dribbler",()=>{
  const m=createInitialMatch(),p=m.players.find(q=>q.id===m.activePlayerId)!;
  m.ball.position={x:p.position.x,z:p.position.z+0.4};
  stepMatch(m,{x:0,z:1,sprint:false},1/60);
  expect(m.possessorId).toBe(p.id);
  const before=m.ball.position.z;
  for(let i=0;i<8;i++)stepMatch(m,{x:0,z:1,sprint:false},1/60);
  expect(m.ball.position.z).toBeGreaterThan(before);
 });
});