import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Hero } from '../components/layout/Hero'
import { LanguageCloud } from '../components/layout/LanguageCloud'
import { SectionHeading } from '../components/layout/SectionHeading'
import { DemoChat } from '../components/layout/DemoChat'
import { ParticleCanvas } from '../components/animations/ParticleCanvas'
import { GlowCursor } from '../components/animations/GlowCursor'
import { FeatureCard } from '../components/cards/FeatureCard'
import { CapabilityCard } from '../components/cards/CapabilityCard'
import { FEATURES, CAPABILITIES } from '../data/features'
import { useChatStore } from '../store/chatStore'
import { MessageSquareQuote, ArrowRight } from 'lucide-react'

const Scene3D = lazy(() =>
  import('../components/three/Scene3D').then((m) => ({ default: m.Scene3D }))
)

export function LandingPage() {
  const newChat = useChatStore((s) => s.newChat)

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Global 3D backdrop */}
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
      <GlowCursor />

      <Navbar />

      <main className="relative z-10">
        <Hero />

        {/* Language cloud */}
        <section id="languages" className="relative px-6 py-16">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
          <SectionHeading
            eyebrow="Language Cloud"
            title={
              <>
                Fluently speaks{' '}
                <span className="text-gradient">the entire world</span>
              </>
            }
            subtitle="Automatic detection, native accents, and effortless mixed-language conversations."
          />
          <LanguageCloud />
        </section>

        {/* Features */}
        <section id="features" className="relative px-6 py-16">
          <div className="absolute inset-0 -z-10">
            <ParticleCanvas count={40} />
          </div>
          <SectionHeading
            eyebrow="Why PolyMind"
            title={
              <>
                Built for the{' '}
                <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(120deg,#8b5cf6,#22d3ee)' }}>
                  next generation
                </span>
              </>
            }
            subtitle="Four superpowers that make every conversation feel effortless and premium."
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {FEATURES.map((feature, i) => (
              <FeatureCard key={feature.id} feature={feature} index={i} />
            ))}
          </div>
        </section>

        {/* Live interactive demo */}
        <DemoChat />

        {/* Capabilities showcase */}
        <section id="capabilities" className="relative px-6 py-16">
          <SectionHeading
            eyebrow="AI Capabilities"
            title={
              <>
                One brain.{' '}
                <span className="text-gradient">Infinite talents.</span>
              </>
            }
            subtitle="From translation to creative writing — PolyMind flexes across every domain."
          />
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap, i) => (
              <CapabilityCard key={cap.id} capability={cap} index={i} />
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative px-6 py-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ type: 'spring', stiffness: 80, damping: 18 }}
            className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] glass-card p-10 text-center sm:p-14"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-violet-600/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl"
            />

            <MessageSquareQuote className="mx-auto mb-4 h-10 w-10 text-cyan-300" />
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to talk to the{' '}
              <span className="text-gradient">future?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm text-white/50 sm:text-base">
              Join PolyMind AI and experience conversations that break every language barrier.
              No sign-up, no friction — just pure intelligence.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="#/chat"
                onClick={() => newChat()}
                className="btn-primary group text-base"
              >
                Start Chatting
                <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <a href="#capabilities" className="btn-ghost text-base">
                See Capabilities
              </a>
            </div>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
