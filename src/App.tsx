import { useState } from "react";
import { FootballGame } from "./components/FootballGame";

export default function App() {
  const [playing, setPlaying] = useState(false);
  if (playing) return <FootballGame onExit={() => setPlaying(false)} />;
  return <main className="menu">
    <header className="brand"><div className="crest">FL</div><div><b>FOOTBALL <i>LEGENDS</i></b><small>THE NEXT MATCH STARTS HERE</small></div><span className="status">● OFFLINE BUILD · 0.1</span></header>
    <section className="hero">
      <div className="copy"><label>FIRST PLAYABLE BUILD</label><h1>MAKE<br/><em>YOUR</em> MOMENT.</h1><p>Step onto the pitch. Take control of your side. Every match starts with a single touch.</p><button onClick={() => setPlaying(true)}>▶ &nbsp; PLAY QUICK MATCH</button><small>NO ACCOUNT REQUIRED · DESKTOP KEYBOARD</small></div>
      <div className="stadium-art"><div className="pitch"><span className="half"/><span className="circle"/><span className="box top"/><span className="box bottom"/><i className="dot d1"/><i className="dot d2"/><i className="dot d3"/><i className="dot d4"/><i className="dot ball"/></div><small>11 V 11 · YOUR GAME</small></div>
    </section>
    <section className="features"><div><b>22</b><small>PLAYERS ON THE PITCH</small></div><div><b>3D</b><small>REAL-TIME MATCH SCENE</small></div><div><b>AI</b><small>TEAMMATES & OPPOSITION</small></div><div><b>01</b><small>PLAYABLE OFFLINE MODE</small></div></section>
    <footer>FOOTBALL LEGENDS © 2026 <span>CAREER · ONLINE · TOURNAMENT — IN DEVELOPMENT</span></footer>
  </main>;
}