import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowDown, Pause, Play } from 'lucide-react';

export default function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = video.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (reduced.matches) player.pause();
      else player.play().catch(() => setPlaying(false));
    };
    sync();
    reduced.addEventListener('change', sync);
    return () => reduced.removeEventListener('change', sync);
  }, []);

  function toggleMotion() {
    const player = video.current!;
    if (player.paused) player.play().catch(() => setPlaying(false));
    else player.pause();
  }

  return (
    <section className="mast text-white relative isolate">
      <video ref={video} muted loop playsInline preload="none" aria-hidden="true"
        poster="/voyage.webp" src="/voyage.mp4"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className="frame flex flex-col justify-center grow">
        <div className="intro">
          <p className="label">Beitbridge, Zimbabwe</p>
          <h1>Freight<br/>clearance<span>.</span></h1>
          <p className="max-w-md text-base sm:text-lg leading-relaxed text-white/90">
            Our Beitbridge team helps you clear commercial cargo, import vehicles and apply for duty rebates.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <a href="#contact" className="action">Start clearance <ArrowUpRight size={20}/></a>
            <a href="#inventory" className="action outline-action">View vehicles</a>
          </div>
        </div>
      </div>
      <div className="frame flex items-center justify-between border-t border-white/30 py-4 text-sm">
        <a className="flex gap-3 items-center group" href="#services">
          <ArrowDown size={19} className="text-primary group-hover:translate-y-1 transition-transform"/>Explore services
        </a>
        <button type="button" onClick={toggleMotion} aria-label={playing ? 'Pause ship video' : 'Play ship video'}
          className="rounded-full bg-black/30 border border-white/60 p-3 cursor-pointer hover:bg-black/60">
          {playing ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}
        </button>
      </div>
    </section>
  );
}
