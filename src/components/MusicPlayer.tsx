import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

const TRACKS = [
  { 
    id: 1, 
    title: 'Midnight Protocol', 
    artist: 'AI_GEN // SYNTHWAVE', 
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' 
  },
  { 
    id: 2, 
    title: 'Quantum Flow', 
    artist: 'AI_GEN // GLITCH-HOP', 
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' 
  },
  { 
    id: 3, 
    title: 'Data Stream', 
    artist: 'AI_GEN // AMBIENT', 
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' 
  },
];

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressIntervalId = useRef<number | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => {
        console.error("Audio play failed:", e);
        setIsPlaying(false);
      });
      progressIntervalId.current = window.setInterval(() => {
        if (audioRef.current) {
          const { currentTime, duration } = audioRef.current;
          setCurrentTime(currentTime);
          setDuration(duration || 0);
          setProgress((currentTime / (duration || 1)) * 100);
        }
      }, 500);
    } else {
      audioRef.current?.pause();
      if (progressIntervalId.current) {
        clearInterval(progressIntervalId.current);
      }
    }
    
    return () => {
      if (progressIntervalId.current) clearInterval(progressIntervalId.current);
    };
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleTrackEnded = () => {
    nextTrack();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - bounds.left) / bounds.width;
      audioRef.current.currentTime = percent * audioRef.current.duration;
      setProgress(percent * 100);
      setCurrentTime(percent * audioRef.current.duration);
    }
  };

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const bounds = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
    setVolume(percent);
    if (percent > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full font-sans text-white relative">
      
      {/* Top Section / Track List */}
      <div className="flex-1 flex flex-col pt-2 pb-8 px-4 lg:px-0">
        <h2 className="text-[10px] uppercase tracking-[0.2em] mb-6 text-[#00ff9f]">Now Playing</h2>
        <div className="space-y-6 flex-1 overflow-y-auto pr-2">
          {TRACKS.map((track, i) => {
            const isPlayingThis = currentTrackIndex === i;
            return (
              <div 
                key={track.id} 
                className={`group cursor-pointer transition-all ${isPlayingThis ? 'border-l-2 border-[#00ff9f] pl-4' : ''}`}
                onClick={() => {
                  setCurrentTrackIndex(i);
                  setIsPlaying(true);
                  setProgress(0);
                  setCurrentTime(0);
                }}
              >
                <div className={`text-xs mb-1 ${isPlayingThis ? 'text-[#00ff9f] font-mono' : 'opacity-40'}`}>
                  {isPlayingThis ? 'PLAYING_NOW' : `0${i + 1}`}
                </div>
                <div className={`text-lg font-light tracking-tight transition-colors ${isPlayingThis ? 'text-white' : 'group-hover:text-[#00ff9f]'}`}>
                  {track.title}
                </div>
                <div className={`text-[10px] uppercase tracking-widest mt-1 ${isPlayingThis ? 'opacity-50 italic' : 'opacity-50'}`}>
                  {track.artist}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visualizer Section */}
      <div className="border-t border-white/10 pt-8 mt-auto px-4 lg:px-0 pb-6 lg:pb-0">
        <div className="text-[10px] uppercase tracking-widest opacity-40 mb-4">Visualizer</div>
        <div className="flex items-end gap-1 h-12 relative overflow-hidden">
         {[...Array(16)].map((_, i) => (
           <div 
             key={i} 
             className={`flex-1 bg-[#00ff9f] shadow-[0_0_10px_#00ff9f] ${isPlaying ? 'animate-bounce' : ''}`}
             style={{ 
                height: `${Math.random() * 80 + 20}%`,
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${Math.random() * 0.5 + 0.3}s`,
                opacity: isPlaying ? 1 : 0.3
             }}
           />
         ))}
        </div>
      </div>

      {/* Embedded footer-like player controls */}
      <div className="mt-8 pt-6 border-t border-white/10 flex flex-col gap-6 w-full shrink-0">
        {/* Progress */}
        <div className="flex flex-col gap-2 w-full">
          <div className="flex justify-between text-[10px] font-mono opacity-50 uppercase tracking-tighter">
            <span>{formatTime(currentTime)}</span>
            <span>{duration ? formatTime(duration) : '00:00'}</span>
          </div>
          <div 
            className="h-1 bg-white/10 relative overflow-hidden cursor-pointer"
            onClick={handleProgressClick}
          >
            <div className="absolute h-full bg-[#00ff9f] shadow-[0_0_10px_#00ff9f] transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={prevTrack} className="opacity-50 hover:opacity-100 transition-opacity">
               <SkipBack className="w-5 h-5" />
            </button>
            <button onClick={togglePlay} className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center hover:bg-white hover:text-black transition-all">
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 ml-1 fill-current" />}
            </button>
            <button onClick={nextTrack} className="opacity-50 hover:opacity-100 transition-opacity">
               <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile Vol */}
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMuted(!isMuted)} className="text-white/50 hover:text-white transition-colors">
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4"/> : <Volume2 className="w-4 h-4"/>}
            </button>
            <div className="w-20 h-[2px] bg-white/10 relative cursor-pointer" onClick={handleVolumeClick}>
               <div className="absolute h-full bg-white transition-all" style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}></div>
               <div className="absolute h-3 w-3 rounded-full bg-white -top-1 opacity-0 hover:opacity-100 hover:shadow-lg transition-opacity" style={{ left: `calc(${(isMuted ? 0 : volume) * 100}% - 6px)` }}></div>
            </div>
          </div>
        </div>
      </div>

      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleTrackEnded}
      />
    </div>
  );
}
