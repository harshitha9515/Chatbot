import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { TypingText } from '../animations/TypingText'
import { TYPING_PHRASES } from '../../data/languages'
import { useMousePosition } from '../../hooks/useMousePosition'

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 18 },
  },
}

const STATS = [
  { value: '100+', label: 'Languages' },
  { value: '< 1s', label: 'Response time' },
  { value: '24/7', label: 'Availability' },
]

export function Hero() {
  const mouse = useMousePosition()

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-24 pb-16">
      {/* Depth parallax layers */}
      <motion.div
        aria-hidden="true"
        style={{
          translateX: mouse.x * -18,
          translateY: mouse.y * -18,
        }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute left-[20%] top-[15%] h-[260px] w-[260px] rounded-full bg-cyan-500/15 blur-[100px]" />
        <div className="absolute right-[18%] top-[45%] h-[300px] w-[300px] rounded-full bg-fuchsia-600/15 blur-[110px]" />
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center"
      >
        {/* Badge */}
        <motion.div variants={itemVariants}>
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-white/70">
            <Sparkles size={13} className="text-cyan-300" />
            100+ languages · Instant · Free demo
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          variants={itemVariants}
          className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          Talk in <span className="text-gradient">Any Language</span>.
          <br />
          Think Without <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(120deg,#22d3ee,#3b82f6)' }}>Limits.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p variants={itemVariants} className="mt-6 max-w-2xl text-base text-white/55 sm:text-lg">
          PolyMind AI is your next-generation multilingual companion — it detects your language
          automatically, keeps up with mixed conversations, and renders code, tables and rich content beautifully.
        </motion.p>

        {/* Typing effect */}
        <motion.div variants={itemVariants} className="mt-6 text-lg sm:text-2xl">
          <TypingText phrases={TYPING_PHRASES} />
        </motion.div>

        {/* CTAs */}
        <motion.div variants={itemVariants} className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <a href="#/chat" className="btn-primary group text-base">
            Start Chatting
            <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </a>
          <a href="#features" className="btn-ghost text-base">
            Explore Features
          </a>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={itemVariants}
          className="mt-14 grid w-full max-w-lg grid-cols-3 gap-4"
        >
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="glass-card rounded-2xl px-4 py-4"
            >
              <p className="text-xl font-bold text-gradient-soft sm:text-2xl">{stat.value}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-white/40">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll hint */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/30"
        aria-hidden="true"
      >
        <svg width="24" height="36" viewBox="0 0 24 36" fill="none">
          <rect x="1" y="1" width="22" height="34" rx="11" stroke="currentColor" strokeWidth="2" opacity="0.5" />
          <circle cx="12" cy="10" r="3" fill="currentColor" />
        </svg>
      </motion.div>
    </section>
  )
}
