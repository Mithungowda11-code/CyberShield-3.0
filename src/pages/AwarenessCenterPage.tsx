import { ArrowLeft, BookOpen, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CyberImage } from '../components/CyberImage';
import { GlassTiltCard } from '../components/GlassTiltCard';
import { EmptyStatePanel } from '../components/StateFeedback';
import { AWARENESS_MODULES } from '../data/seedData';
import { AwarenessModule } from '../types/cyber';

interface AwarenessCenterPageProps {
  completedModules: string[];
  onToggleCompleted: (moduleId: string) => void;
}

const CATEGORIES = ['All', 'Phishing', 'Digital Arrest', 'Malicious Apps', 'Account Hygiene'] as const;

export function AwarenessCenterPage({
  completedModules,
  onToggleCompleted
}: AwarenessCenterPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModule, setActiveModule] = useState<AwarenessModule | null>(null);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AWARENESS_MODULES.filter((mod) => {
      const catMatch = selectedCategory === 'All' || mod.category === selectedCategory;
      const searchMatch =
        !q ||
        mod.title.toLowerCase().includes(q) ||
        mod.summary.toLowerCase().includes(q) ||
        mod.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [selectedCategory, searchQuery]);

  if (activeModule) {
    const isCompleted = completedModules.includes(activeModule.id);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveModule(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Awareness Center
          </button>

          <button
            type="button"
            onClick={() => onToggleCompleted(activeModule.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                : 'bg-blue-600 hover:bg-blue-500 text-white glow-accent'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {isCompleted ? 'Completed (Click to Undo)' : 'Mark Playbook Completed'}
          </button>
        </div>

        <article className="glass-panel rounded-xl overflow-hidden glow-border">
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-800/80">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto overflow-hidden">
              <CyberImage
                src={activeModule.imageUrl}
                alt={activeModule.title}
                fallbackTitle={activeModule.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="text-cyan-400 font-medium">{activeModule.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeModule.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>{activeModule.difficulty}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {activeModule.title}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">{activeModule.summary}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <section className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-white">
                How This Threat Operates
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                {activeModule.realWorldAnatomy}
              </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-slate-800/80">
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-rose-400 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Warning Red Flags
                </h3>
                <ul className="divide-y divide-slate-800/70 text-sm text-slate-300">
                  {activeModule.redFlags.map((flag, idx) => (
                    <li key={idx} className="py-2.5 first:pt-0 leading-relaxed">
                      {flag}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-cyan-400 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Verification Protocol
                </h3>
                <ul className="divide-y divide-slate-800/70 text-sm text-slate-300">
                  {activeModule.verificationSteps.map((step, idx) => (
                    <li key={idx} className="py-2.5 first:pt-0 leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Emergency Response
                </h3>
                <ul className="divide-y divide-slate-800/70 text-sm text-slate-300">
                  {activeModule.emergencyActions.map((act, idx) => (
                    <li key={idx} className="py-2.5 first:pt-0 leading-relaxed">
                      {act}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Cybersecurity Awareness Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Actionable defense playbooks covering phishing links, digital arrest video-call coercion, and malicious mobile apps.
          </p>
        </div>

        <p className="text-xs font-mono text-cyan-400 tabular-nums shrink-0">
          {completedModules.length}/{AWARENESS_MODULES.length} playbooks completed
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="inline-flex flex-wrap p-1 bg-slate-900/90 border border-slate-800 rounded-lg gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search playbooks..."
            aria-label="Search awareness playbooks"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#080D1C] border border-slate-800 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
          />
        </div>
      </div>

      {filteredModules.length === 0 ? (
        <EmptyStatePanel
          title="No awareness playbooks found"
          description="Clear the search filter or choose another threat category to view training guides."
          actionLabel="Reset Filters"
          onAction={() => {
            setSelectedCategory('All');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredModules.map((mod) => {
            const isCompleted = completedModules.includes(mod.id);
            return (
              <GlassTiltCard key={mod.id} className="overflow-hidden flex flex-col">
                <article className="h-full flex flex-col justify-between">
                  <div>
                    <div className="aspect-[4/3] overflow-hidden border-b border-slate-800/80">
                      <CyberImage
                        src={mod.imageUrl}
                        alt={mod.title}
                        fallbackTitle={mod.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="text-cyan-400 font-medium">{mod.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{mod.readTime}</span>
                        {isCompleted && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-400 font-medium">Completed</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-lg font-semibold text-white leading-snug">
                        {mod.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        {mod.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 flex items-center justify-between gap-3 border-t border-slate-800/60 mt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModule(mod)}
                      className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                    >
                      Read Playbook
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleCompleted(mod.id)}
                      className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {isCompleted ? 'Undo Done' : 'Mark Done'}
                    </button>
                  </div>
                </article>
              </GlassTiltCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
