import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Terminal, Gamepad2, Activity } from 'lucide-react';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-[#000] text-[#0ff] font-sans selection:bg-[#f0f] selection:text-white flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Glitch CRT Noise and Scanlines overlays */}
      <div className="static-noise"></div>
      <div className="scanlines"></div>

      {/* Deep Space / Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0ff_2px,transparent_2px),linear-gradient(to_bottom,#0ff_2px,transparent_2px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_70%,transparent_110%)] opacity-[0.1]"></div>
      
      {/* Neon Atmosphere Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#0ff]/20 blur-[120px] rounded-full pointer-events-none mix-blend-screen"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#f0f]/10 blur-[130px] rounded-full pointer-events-none mix-blend-screen"></div>

      <div className="max-w-5xl w-full z-10 flex flex-col lg:flex-row gap-8 lg:gap-12 items-center lg:items-start xl:px-10 relative">
        
        {/* Left Column: Game Player */}
        <div className="flex-1 w-full max-w-lg relative group glitch-box space-y-0">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#0ff] via-[#f0f] to-[#0ff] blur opacity-40 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#000] border-2 border-[#0ff] p-6 shadow-[0_0_20px_#f0f] flex flex-col gap-6">
            
            {/* Header / Top HUD */}
            <div className="flex items-center justify-between border-b-2 border-[#f0f] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#0ff]/10 border-2 border-[#0ff] shadow-[0_0_15px_#0ff] text-[#f0f]">
                  <Gamepad2 className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-widest text-[#0ff] uppercase glitch-text" data-text="SYS.SNAKE">
                    SYS.SNAKE
                  </h1>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-[#f0f] animate-pulse shadow-[0_0_10px_#f0f]"></span>
                    <span className="text-xs text-[#f0f] tracking-widest uppercase">System Online</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-[#0ff] uppercase tracking-[0.2em] mb-1 glitch-text" data-text="SCORE_">SCORE_</p>
                <div className="text-4xl font-bold text-[#f0f] drop-shadow-[2px_2px_0_#0ff]">
                  {score.toString().padStart(5, '0')}
                </div>
              </div>
            </div>

            {/* Game Screen Container */}
            <div className="bg-[#000] p-2 border-2 border-[#0ff] shadow-[inset_0_0_15px_#0ff] relative">
               <SnakeGame onScoreUpdate={setScore} />
               {/* Reflection effect */}
               <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-white/10 to-transparent pointer-events-none mix-blend-overlay"></div>
            </div>

          </div>
        </div>

        {/* Right Column: Audio & Stats */}
        <div className="w-full lg:w-[380px] flex flex-col gap-6 lg:mt-8">
          
          {/* Decorative Terminal Box */}
          <div className="bg-[#000]/80 backdrop-blur-md border border-[#f0f] p-5 relative overflow-hidden glitch-box">
             <div className="absolute top-0 right-0 w-2 h-full bg-[#f0f] shadow-[0_0_10px_#f0f]"></div>
             <div className="flex items-center gap-2 mb-4">
                <Terminal className="text-[#f0f] w-5 h-5" />
                <h2 className="text-lg text-[#0ff] tracking-[0.2em] uppercase glitch-text" data-text="TERMINAL01">TERMINAL01</h2>
             </div>
             <div className="text-base text-[#0ff] flex flex-col gap-2">
                <p className="opacity-90">&gt; INITIALIZING PROTOCOL...</p>
                <p className="opacity-90 text-[#f0f] drop-shadow-[0_0_5px_#f0f]">&gt; MODULE LOADED.</p>
                <p className="opacity-90">&gt; AWAITING USER INPUT [SPACEBAR].</p>
                <p className="opacity-90 mt-2 text-white">&gt; AUDIO SUBSYSTEM: READY</p>
             </div>
          </div>

          <MusicPlayer />

          {/* Activity Graph / Deco */}
          <div className="hidden lg:flex items-center justify-between p-4 bg-[#000] border-2 border-[#0ff] relative glitch-box">
             <Activity className="w-8 h-8 text-[#f0f]" />
             <div className="flex gap-2 items-end h-12 border-b-2 border-[#0ff] pb-1 w-full ml-4">
                {[...Array(10)].map((_, i) => (
                   <div 
                     key={i} 
                     className="w-3 bg-[#0ff] border border-[#f0f]"
                     style={{ 
                       height: `${Math.random() * 100}%`,
                       animation: `pulse-height ${0.2 + Math.random() * 0.5}s infinite alternate`
                     }}
                   />
                ))}
             </div>
          </div>

        </div>

      </div>
      
      {/* Global Styles for custom animations used inline */}
      <style>{`
        @keyframes pulse-height {
          0% { transform: scaleY(0.4); opacity: 0.5; }
          100% { transform: scaleY(1); opacity: 1; filter: hue-rotate(90deg); }
        }
      `}</style>
    </div>
  );
}
