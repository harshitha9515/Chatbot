import { Check, Languages, BrainCircuit, AudioWaveform, Sparkles, ArrowRight, type LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import type { FeatureItem } from '../../types'
import { FlipCard } from '../animations/FlipCard'

const ICONS: Record<string, LucideIcon> = {
  Languages,
  BrainCircuit,
  AudioWaveform,
  Sparkles,
}

interface FeatureCardProps {
  feature: FeatureItem
  index: number
}

/**
 * Premium feature card that FLIPS on hover/tap to reveal more detail —
 * front acts as a teaser, back surfaces the full checklist.
 */
export function FeatureCard({ feature, index }: FeatureCardProps) {
  const Icon = ICONS[feature.icon] ?? Sparkles

  const face = (
    <div
      className="relative flex h-full flex-col overflow-hidden rounded-[1.3rem] bg-[#0b1120] p-6"
      style={{ boxShadow: `0 8px 32px -8px ${feature.glow}` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: `inset 0 0 60px -20px ${feature.glow}` }}
      />
      {/* Floating icon */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
        className="mb-5"
      >
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.gradient}`}
          style={{ boxShadow: `0 8px 32px -6px ${feature.glow}` }}
        >
          <Icon size={26} className="text-white" />
        </div>
      </motion.div>

      <h3 className="text-lg font-bold text-white">{feature.title}</h3>
      <p className="mt-1 text-sm text-white/50">{feature.subtitle}</p>

      <span className="mt-auto flex items-center gap-1 pt-6 text-[11px] font-medium uppercase tracking-wider text-white/30">
        Hover to flip
        <ArrowRight size={12} />
      </span>
    </div>
  )

  const back = (
    <div
      className="relative flex h-full flex-col overflow-hidden rounded-[1.3rem] p-6 text-white"
      style={{
        background: `linear-gradient(135deg, ${feature.glow.replace(/[\d.]+\)/, '0.35)')}, #0b1120 70%)`,
      }}
    >
      <div className="absolute inset-0 bg-[#0b1120]/85" aria-hidden="true" />
      <div className="relative">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${feature.gradient}`}
        >
          <Icon size={11} className="text-white" />
          Key highlights
        </span>

        <ul className="mt-5 space-y-3">
          {feature.details.map((detail) => (
            <li key={detail} className="flex items-start gap-2.5 text-sm text-white/85">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${feature.gradient}`}
              >
                <Check size={11} className="text-white" />
              </span>
              {detail}
            </li>
          ))}
        </ul>

        <p className="mt-auto pt-6 text-xs text-white/40">Hover again to flip back</p>
      </div>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 90, damping: 18, delay: index * 0.1 }}
      whileHover={{ y: -6 }}
      className="group h-full"
    >
      {/* Gradient border via double background trick */}
      <div
        className="h-full rounded-[1.35rem] p-[1.5px]"
        style={{
          background:
            'linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #22d3ee 100%)',
        }}
      >
        <FlipCard front={face} back={back} />
      </div>
    </motion.div>
  )
}
