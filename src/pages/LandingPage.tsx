import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Link2,
  Menu,
  PhoneCall,
  Shield,
  Smartphone,
  X
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { CursorSpotlight } from '../components/CursorSpotlight';
import { CyberImage } from '../components/CyberImage';
import { GlassTiltCard } from '../components/GlassTiltCard';
import { MagneticButton } from '../components/MagneticButton';
import { AmbientNetworkCanvas } from '../components/three/AmbientNetworkCanvas';
import { HeroShieldScene } from '../components/three/HeroShieldScene';
import {
  APP_SANDBOX_IMAGE_PATH,
  DIGITAL_ARREST_IMAGE_PATH,
  PHISHING_IMAGE_PATH
} from '../data/seedData';
import { PageId } from '../types/cyber';

interface LandingPageProps {
  isAuthenticated: boolean;
  onNavigate: (page: PageId) => void;
}

export function LandingPage({ isAuthenticated, onNavigate }: LandingPageProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const reduced = useReducedMotion();

  const navItems: { label: string; page: PageId }[] = [
    { label: 'Overview', page: 'dashboard' },
    { label: 'Phishing', page: 'phishing' },
    { label: 'Digital Arrest', page: 'digital-arrest' },
    { label: 'Awareness', page: 'awareness' },
    { label: 'Quiz', page: 'quiz' }
  ];

  return (
    <div className="min-h-screen cyber-canvas-bg text-slate-100 flex flex-col relative">
      <CursorSpotlight />

      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#050812]/90">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <Shield className="w-5 h-5 text-cyan-400 shrink-0" aria-hidden="true" />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              CyberShield
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            {navItems.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => onNavigate(item.page)}
                className="hover:text-white hover:underline underline-offset-4 decoration-cyan-400/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(isAuthenticated ? 'profile' : 'login')}
              className="hidden sm:inline-flex text-xs sm:text-sm font-medium text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Account' : 'Login'}
            </button>
            <MagneticButton
              type="button"
              variant="primary"
              onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'register')}
              className="px-4 py-2 text-xs sm:text-sm"
            >
              {isAuthenticated ? 'Dashboard' : 'Get Started'}
            </MagneticButton>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="md:hidden p-2.5 rounded-lg text-slate-300 hover:bg-slate-800/70 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-slate-800 bg-[#070B17] px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  onNavigate(item.page);
                  setMobileNavOpen(false);
                }}
                className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800/60 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                onNavigate(isAuthenticated ? 'profile' : 'login');
                setMobileNavOpen(false);
              }}
              className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-cyan-300 hover:bg-slate-800/60 cursor-pointer"
            >
              {isAuthenticated ? 'Account Profile' : 'Login'}
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1 relative z-10">
        {/* Cinematic 3D Hero Section */}
        <section className="relative overflow-hidden">
          <AmbientNetworkCanvas className="absolute inset-0 w-full h-full opacity-75" nodeCount={36} />

          <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <motion.div
                initial={
                  reduced ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(6px)' }
                }
                animate={
                  reduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }
                }
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 flex flex-col justify-center space-y-6"
              >
                <motion.p
                  initial={reduced ? undefined : { opacity: 0, y: 8 }}
                  animate={reduced ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="text-xs font-medium text-cyan-400 tracking-wide"
                >
                  Cyber Security Awareness Platform · Phishing · Digital Arrest · Malicious Apps
                </motion.p>

                <motion.h1
                  initial={reduced ? undefined : { opacity: 0, y: 12 }}
                  animate={reduced ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.44, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display font-bold tracking-tight text-white text-balance leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
                >
                  Recognize digital coercion, deceptive links, and rogue apps before clicking.
                </motion.h1>

                <motion.p
                  initial={reduced ? undefined : { opacity: 0, y: 10 }}
                  animate={reduced ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="text-base text-slate-300 leading-relaxed max-w-xl"
                >
                  CyberShield trains individuals and teams to dissect phishing URLs, fake law-enforcement video calls, and high-risk APK permissions through interactive pattern analyzers and guided defense playbooks.
                </motion.p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <MagneticButton
                    type="button"
                    variant="primary"
                    onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'register')}
                    className="px-6 py-3 text-sm font-semibold"
                  >
                    {isAuthenticated ? 'Open Dashboard' : 'Get Started'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </MagneticButton>

                  <MagneticButton
                    type="button"
                    variant="secondary"
                    onClick={() => onNavigate(isAuthenticated ? 'awareness' : 'login')}
                    className="px-5 py-3 text-sm"
                  >
                    {isAuthenticated ? 'Explore Awareness Center' : 'Login to Account'}
                  </MagneticButton>
                </div>

                <p className="text-xs text-slate-400">
                  Includes educational demonstration analyzers clearly separated from live endpoint antivirus tools.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6"
              >
                <HeroShieldScene />
              </motion.div>
            </div>

            {/* Full-width 4-Column Floating Glass Strip below Hero */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 grid grid-cols-2 lg:grid-cols-4 glass-panel rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-800/80"
            >
              <div className="p-5">
                <p className="text-2xl font-display font-bold text-white tabular-nums">3 Vectors</p>
                <p className="text-xs text-slate-400 mt-1">
                  Phishing, Digital Arrest & Malicious Apps
                </p>
              </div>
              <div className="p-5">
                <p className="text-2xl font-display font-bold text-cyan-400 tabular-nums">6 Playbooks</p>
                <p className="text-xs text-slate-400 mt-1">
                  Step-by-step red flags & emergency response
                </p>
              </div>
              <div className="p-5">
                <p className="text-2xl font-display font-bold text-violet-300 tabular-nums">10 Scenarios</p>
                <p className="text-xs text-slate-400 mt-1">
                  Interactive assessment with explanations
                </p>
              </div>
              <div className="p-5">
                <p className="text-2xl font-display font-bold text-blue-400 tabular-nums">Flask Ready</p>
                <p className="text-xs text-slate-400 mt-1">
                  Decoupled REST endpoints for SQLite storage
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Core Capabilities Asymmetric 3D Glass Section */}
        <section className="max-w-[1240px] mx-auto px-4 sm:px-8 py-14 border-t border-slate-800/70">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl mb-10"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
              Three interactive demonstration analyzers built for high-frequency citizen threats
            </h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Test suspicious URLs, coercion scripts, or APK permission sets in a safe educational sandbox.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Marquee Feature */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <GlassTiltCard className="h-full overflow-hidden">
                <div className="flex flex-col h-full">
                  <div className="aspect-[16/9] sm:aspect-[2/1] overflow-hidden border-b border-slate-800/80">
                    <CyberImage
                      src={DIGITAL_ARREST_IMAGE_PATH}
                      alt="Digital arrest video call scam verification shield"
                      fallbackTitle="Digital Arrest Scam Analyzer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium mb-2">
                        <PhoneCall className="w-4 h-4" aria-hidden="true" />
                        <span>01. Digital Arrest Scam Analyzer</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-white">
                        Identify fake police, customs, and telecom video-call coercion
                      </h3>
                      <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                        Evaluate caller claims, isolation demands, and "verification escrow" transfer scripts. Real enforcement agencies never place citizens under digital arrest on video calls.
                      </p>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate('digital-arrest')}
                        className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >
                        Open Digital Arrest Analyzer
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </GlassTiltCard>
            </motion.div>

            {/* Secondary Two-Card Stack */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.32, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1"
              >
                <GlassTiltCard className="h-full overflow-hidden">
                  <div className="flex flex-col justify-between h-full">
                    <div className="aspect-[16/9] overflow-hidden border-b border-slate-800/80">
                      <CyberImage
                        src={PHISHING_IMAGE_PATH}
                        alt="Phishing link and SMS inspection layer"
                        fallbackTitle="Phishing Detection"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                        <Link2 className="w-4 h-4" aria-hidden="true" />
                        <span>02. Phishing Link & SMS Inspector</span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white">
                        Spot lookalike banking domains and smishing urgency triggers
                      </h3>
                      <button
                        type="button"
                        onClick={() => onNavigate('phishing')}
                        className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >
                        Open Phishing Detection
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </GlassTiltCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1"
              >
                <GlassTiltCard className="h-full overflow-hidden">
                  <div className="flex flex-col justify-between h-full">
                    <div className="aspect-[16/9] overflow-hidden border-b border-slate-800/80">
                      <CyberImage
                        src={APP_SANDBOX_IMAGE_PATH}
                        alt="Mobile application permission sandbox check"
                        fallbackTitle="Malicious App Checker"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-violet-300 font-medium">
                        <Smartphone className="w-4 h-4" aria-hidden="true" />
                        <span>03. Malicious App Permission Checker</span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white">
                        Audit sideloaded APKs and high-risk Accessibility + SMS combinations
                      </h3>
                      <button
                        type="button"
                        onClick={() => onNavigate('malicious-apps')}
                        className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >
                        Open App Checker
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </GlassTiltCard>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Training & Analytics Conversion Band */}
        <section className="max-w-[1240px] mx-auto px-4 sm:px-8 py-14 border-t border-slate-800/70">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center glow-border"
          >
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
                Build lasting instinct with guided playbooks and scenario quizzes
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                Every scan demonstration logs into your Risk Analysis and Scan History workspace so you can review recurring red flags, complete awareness modules, and benchmark readiness on the 10-question assessment.
              </p>
              <ul className="space-y-2 text-sm text-slate-300 pt-1">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Full Risk Analysis charts and downloadable JSON/CSV audit logs</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Actionable 1930 helpline and cybercrime portal reporting guidance</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
              <MagneticButton
                type="button"
                variant="primary"
                onClick={() => onNavigate('dashboard')}
                className="w-full justify-between px-5 py-3.5 text-sm font-semibold"
              >
                <span>Open Security Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </MagneticButton>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="flex items-center justify-between px-5 py-3.5 rounded-lg border border-slate-700 hover:border-cyan-400/50 hover:bg-slate-800/70 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                  Take Interactive Quiz
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('awareness')}
                className="flex items-center justify-between px-5 py-3.5 rounded-lg border border-slate-700 hover:border-cyan-400/50 hover:bg-slate-800/70 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                  Read Threat Playbooks
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 bg-[#04070F] relative z-10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            <p className="font-display font-semibold text-slate-200">CyberShield</p>
            <p>
              Cyber Security Awareness Platform · Demonstration scans are for educational training only.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-white cursor-pointer">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate('risk-analysis')} className="hover:text-white cursor-pointer">
              Risk Analysis
            </button>
            <button type="button" onClick={() => onNavigate('history')} className="hover:text-white cursor-pointer">
              Scan History
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
