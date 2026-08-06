import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import {
  Languages,
  Code2,
  Plane,
  GraduationCap,
  FileText,
  PenTool,
  type LucideIcon,
} from 'lucide-react'
import type { CapabilityItem } from '../../types'
import { FlipCard } from '../animations/FlipCard'

const ICONS: Record<string, LucideIcon> = {
  Languages,
  Code2,
  Plane,
  GraduationCap,
  FileText,
  PenTool,
}

interface CapabilityCardProps {
  capability: CapabilityItem
  index: number
}

/**
 * Capability card that FLIPS on hover/tap. Front shows the teaser,
 * the back reveals a ready-to-use example prompt.
 */
export function CapabilityCard({ capability, index }: CapabilityCardProps) {
  const Icon = ICONS[capability.icon] ?? Code2

  const face = (
    <div className="glass-card relative h-full overflow-hidden rounded-2xl p-5">
      {/* Hover gradient sheen */}
      <div
        className={`pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-gradient-to-br ${capability.gradient}`}
        style={{ maskImage: 'radial-gradient(120px at 20% 0%, black, transparent)' }}
      />
      <div
        className={`relative mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${capability.gradient} shadow-lg transition-transform duration-300 group-hover:scale-110`}
      >
        <Icon size={22} className="text-white" />
      </div>
      <h3 className="relative text-base font-bold text-white">{capability.title}</h3>
      <p className="relative mt-1.5 text-xs leading-relaxed text-white/55">
        {capability.description}
      </p>
      <span className="relative mt-4 flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-white/25">
        Hover to flip
        <ArrowRight size={11} />
      </span>
    </div>
  )

  const back = (
    <div
      className="relative h-full overflow-hidden rounded-2xl p-5"
      style={{ background: `linear-gradient(135deg, ${capability.gradient.split(' ')[1]}, #0b1120 75%)` }}
    >
      <div className="absolute inset-0 bg-[#0b1120]/75" aria-hidden="true" />
      <div className="relative">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${capability.gradient}`}
        >
          <Sparkles size={11} className="text-white" />
          Try it
        </span>
        <p className="mt-4 rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.06] px-4 py-3 text-xs leading-relaxed text-white/85">
          “{capability.prompt ?? `${capability.title} — give me an example`}”
        </p>
        <p className="mt-4 text-[10px] text-white/35">Hover again to flip back</p>
      </div>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 100, damping: 16, delay: index * 0.06 }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="group h-full"
    >
      <FlipCard front={face} back={back} />
    </motion.div>
  )
}
