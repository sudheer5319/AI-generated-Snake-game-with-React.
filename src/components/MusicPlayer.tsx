import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Cybernetic Dreams // AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Neon Grid Runner // AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Synthwave Protocols // AI_GEN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log('Autoplay prevented', e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      setProgress(duration ? (current / duration) * 100 : 0);
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !audioRef.current.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    audioRef.current.currentTime = percentage * audioRef.current.duration;
  };

  return (
    <div className="w-full bg-[#000]/80 backdrop-blur-md border-2 border-[#f0f] p-5 shadow-[5px_5px_0_rgba(255,0,255,0.3)] flex flex-col gap-5 relative overflow-hidden glitch-box">
      {/* Decorative neon accents */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#f0f] to-transparent"></div>
      
      <audio 
        ref={audioRef} 
        src={TRACKS[currentTrackIndex].url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Track Info */}
      <div className="flex items-center gap-4 border-b border-[#0ff] pb-4">
        <div className="relative w-14 h-14 shrink-0 bg-[#000] border-2 border-[#0ff] flex items-center justify-center shadow-[2px_2px_0_#f0f] overflow-hidden">
          <div className={`absolute inset-0 bg-[#0ff]/20 transition-opacity duration-100 ${isPlaying ? 'opacity-100' : 'opacity-0'}`}></div>
          <Music className={`text-[#0ff] w-6 h-6 relative z-10 ${isPlaying ? 'animate-pulse drop-shadow-[0_0_8px_#0ff]' : ''}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full bg-[#f0f] opacity-75 ${isPlaying ? 'block' : 'hidden'}`}></span>
              <span className={`relative inline-flex h-2 w-2 ${isPlaying ? 'bg-[#f0f]' : 'bg-[#000] border border-[#f0f]'}`}></span>
            </span>
            <p className="text-[#f0f] text-xs uppercase tracking-[0.2em] glitch-text" data-text="AUDIO_SUB">AUDIO_SUB</p>
          </div>
          <h3 className="text-[#0ff] text-lg font-bold tracking-wider truncate drop-shadow-[1px_1px_0_#f0f]">
            {TRACKS[currentTrackIndex].title}
          </h3>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="group cursor-pointer py-1" onClick={handleProgressClick}>
        <div className="h-2 w-full bg-[#000] border border-[#f0f] overflow-hidden relative">
          <div 
            className="absolute top-0 left-0 h-full bg-[#0ff] shadow-[0_0_10px_#0ff]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-2 w-[100px]">
          <button 
            onClick={() => setIsMuted(!isMuted)} 
            className="p-1 text-gray-500 hover:text-[#0ff] transition-colors focus:outline-none"
          >
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input 
            type="range" 
            min="0" max="1" step="0.01" 
            value={volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-16 h-2 bg-[#000] border border-[#f0f] appearance-none cursor-pointer accent-[#0ff] hover:accent-[#f0f] transition-colors"
            style={{
               background: `linear-gradient(to right, #00FFFF ${(volume * 100)}%, #000000 ${(volume * 100)}%)`
            }}
          />
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={handlePrev} 
            className="text-[#0ff] hover:text-[#f0f] transition-all hover:drop-shadow-[0_0_8px_#f0f]"
          >
            <SkipBack className="w-6 h-6 fill-current" />
          </button>
          <button 
            onClick={togglePlay} 
            className="flex items-center justify-center w-12 h-12 bg-[#000] border-2 border-[#0ff] hover:border-[#f0f] hover:bg-[#000] transition-all hover:scale-110 shadow-[2px_2px_0_#0ff] hover:shadow-[2px_2px_0_#f0f] relative group"
          >
            {isPlaying ? 
              <Pause className="w-5 h-5 text-[#f0f] fill-current relative z-10 drop-shadow-[0_0_5px_#f0f]" /> : 
              <Play className="w-5 h-5 ml-1 text-[#0ff] fill-current relative z-10 drop-shadow-[0_0_5px_#0ff]" />
            }
          </button>
          <button 
            onClick={handleNext} 
            className="text-[#0ff] hover:text-[#f0f] transition-all hover:drop-shadow-[0_0_8px_#f0f]"
          >
            <SkipForward className="w-6 h-6 fill-current" />
          </button>
        </div>
        
        {/* Placeholder to balance the flex space with the volume control */}
        <div className="w-[100px] flex justify-end">
           <span className="text-xs text-[#0ff] uppercase tracking-widest bg-[#000] px-2 py-1 border border-[#f0f] shadow-[1px_1px_0_#0ff]">
             V.1.0
           </span>
        </div>
      </div>
    </div>
  );
}
