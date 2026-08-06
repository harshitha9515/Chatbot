import { motion } from 'framer-motion'
import { LANGUAGE_CLOUD } from '../../data/features'
import { Globe } from 'lucide-react'

/**
 * Floating orbital language cloud. Chips drift on individual paths,
 * each sized by index to create a lively, organic swarm.
 */
export function LanguageCloud() {
  return (
    <div className="relative mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-3 py-10">
      {/* Center glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-violet-500/25 to-cyan-400/25 blur-3xl"
        aria-hidden="true"
      />
      <Globe className="pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-white/20" />

      {LANGUAGE_CLOUD.map((lang, i) => {
        const size = 0.8 + ((i % 3) * 0.15)
        const duration = 4.5 + ((i * 37) % 30) / 10
        const delay = ((i * 53) % 40) / 10
        const xDrift = (i % 2 === 0 ? 1 : -1) * (4 + ((i * 13) % 14))
        const yDrift = (i % 3 === 0 ? 1 : -1) * (4 + ((i * 7) % 16))

        return (
          <motion.span
            key={lang.code}
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: size }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 120, damping: 14, delay: delay * 0.08 }}
            animate={{ y: [0, yDrift, 0], x: [0, xDrift, 0] }}
            className="glass inline-flex cursor-default items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-white/75 transition-colors duration-300 hover:text-white"
            style={{
              animationDuration: `${duration}s`,
              boxShadow: '0 0 24px -6px rgba(139,92,246,0.25)',
            }}
            whileHover={{ scale: size * 1.15, transition: { type: 'spring', stiffness: 300, damping: 15 } }}
          >
            {lang.text}
          </motion.span>
        )
      })}
    </div>
  )
}
