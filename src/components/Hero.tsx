import { ArrowUpRight, ArrowDown, CarFront, MapPin } from 'lucide-react';

export default function Hero() {
  return (
    <section className="mast text-white relative isolate bg-accent">
      <img className="absolute inset-0 w-full h-full object-cover object-[64%_center] -z-20"
        src="/port.webp" alt="" fetchPriority="high" />
      <div className="frame flex flex-col justify-center grow pt-28 pb-16">
        <div className="intro">
          <p className="label">Anchor Freight Clearing Services</p>
          <h1>Customs clearance<br/><span>made simple.</span></h1>
          <p className="max-w-lg text-base sm:text-lg leading-relaxed text-white/90">
            From commercial cargo to vehicle imports and duty rebates, our Beitbridge team guides you through Zimbabwean customs.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="#contact" className="action">Start clearance <ArrowUpRight size={20}/></a>
            <a href="#inventory" className="action outline-action"><CarFront size={20}/> View vehicles</a>
          </div>
        </div>
      </div>
      <div className="frame flex items-center justify-between border-t border-white/30 py-6 text-xs sm:text-sm">
        <a className="flex gap-3 items-center group" href="#services">
          <ArrowDown size={19} className="text-primary group-hover:translate-y-1 transition-transform"/>Explore services
        </a>
        <span className="flex gap-2 items-center"><MapPin size={17} className="text-primary"/>Beitbridge, Zimbabwe</span>
      </div>
    </section>
  );
}
