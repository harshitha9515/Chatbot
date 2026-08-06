import { BrainCircuit, Github, Heart, Twitter } from 'lucide-react'

const FOOTER_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Languages', href: '#languages' },
]

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-deep/60 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400">
              <BrainCircuit className="h-4.5 w-4.5 text-white" size={18} />
            </span>
            <span className="font-bold text-white">
              PolyMind <span className="text-gradient">AI</span>
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-8">
            {FOOTER_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm text-white/50 transition-colors hover:text-white"
              >
                {l.label}
              </a>
            ))}
          </div>

          {/* Socials */}
          <div className="flex items-center gap-3">
            <a
              href="#"
              aria-label="GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-lg glass text-white/60 transition-all hover:text-white hover:border-violet-500/60"
            >
              <Github size={17} />
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="flex h-9 w-9 items-center justify-center rounded-lg glass text-white/60 transition-all hover:text-white hover:border-cyan-500/60"
            >
              <Twitter size={17} />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 text-xs text-white/40 sm:flex-row">
          <span>© {new Date().getFullYear()} PolyMind AI. Crafted with precision.</span>
          <span className="flex items-center gap-1.5">
            Built with <Heart size={12} className="fill-pink-500 text-pink-500" /> and zero limits
          </span>
        </div>
      </div>
    </footer>
  )
}
