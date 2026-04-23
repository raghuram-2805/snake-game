import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="w-full h-screen bg-[#050505] text-[#f0f0f0] font-sans overflow-hidden flex flex-col relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

      <nav className="h-16 border-b border-white/10 flex items-center justify-between px-4 md:px-8 z-10 w-full shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 rounded-full bg-[#00ff9f] shadow-[0_0_8px_#00ff9f]"></div>
          <span className="text-xs font-bold tracking-[0.3em] uppercase">Neon Protocol // Snake OS</span>
        </div>
        <div className="hidden md:flex gap-8 text-[10px] uppercase tracking-widest font-medium opacity-60">
          <span>Mode: Arcade</span>
          <span>Buffer: 128kbps</span>
          <span>System: Stable</span>
        </div>
      </nav>

      <main className="flex-1 flex flex-col lg:flex-row gap-0 z-10 w-full overflow-hidden">
        <aside className="w-full lg:w-80 xl:w-96 border-b lg:border-b-0 lg:border-r border-white/10 p-6 xl:p-8 flex flex-col gap-10 shrink-0 h-full overflow-y-auto">
          <MusicPlayer />
        </aside>

        <section className="flex-1 flex flex-col items-center justify-center bg-black/40 relative p-4 lg:p-8 h-full overflow-y-auto">
          <SnakeGame />
        </section>
      </main>
    </div>
  );
}
