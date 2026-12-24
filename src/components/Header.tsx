import { useState } from 'react';
import { Menu, X, Anchor, ArrowUpRight } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useMotionValueEvent, useScroll } from 'motion/react';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const admin = useLocation().pathname === '/admin';
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', y => setScrolled(y > 32));

  return (
    <header className={'fixed inset-x-0 top-0 z-50 text-white transition-colors border-b border-white/20 ' +
      (admin || open || scrolled ? 'bg-accent' : '')}
      onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
      <div className="frame h-18 lg:h-21 flex justify-between items-center">
        <a href="/" className="flex gap-2 items-center font-extrabold text-xl tracking-tight">
          <Anchor className="text-primary" size={34} strokeWidth={2.5}/>
          <span>ANCHOR<span className="text-primary">FREIGHT</span></span>
        </a>
        <button aria-label="Toggle navigation" aria-expanded={open} aria-controls="nav"
          className="p-2 lg:hidden" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
        <nav id="nav" onClick={() => setOpen(false)}
          className={'max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:bg-accent max-lg:p-6 max-lg:flex-col flex items-center gap-6 lg:gap-9 font-medium text-sm ' + (open ? '' : 'max-lg:hidden')}>
          <a href="/">Home</a>
          <a href="/#services">Services</a>
          <a href="/#inventory">Vehicles</a>
          <a href="/#contact">Contact</a>
          <a href={admin ? '/' : '/admin'}>{admin ? 'Public site' : 'Staff login'}</a>
          <a className="action" href="https://wa.me/263712510721" target="_blank" rel="noopener noreferrer">
            WhatsApp us <ArrowUpRight size={18}/>
          </a>
        </nav>
      </div>
    </header>
  );
}
