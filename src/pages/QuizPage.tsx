import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { MagneticButton } from '../components/MagneticButton';
import { QUIZ_QUESTIONS } from '../data/seedData';
import { QuizAttempt } from '../types/cyber';

interface QuizPageProps {
  quizAttempts: QuizAttempt[];
  onRecordAttempt: (attempt: QuizAttempt) => void;
}

type TopicFilter = 'All' | 'Phishing' | 'Digital Arrest' | 'Malicious Apps';

export function QuizPage({ quizAttempts, onRecordAttempt }: QuizPageProps) {
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submittedCurrent, setSubmittedCurrent] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const activeQuestions = useMemo(() => {
    if (topicFilter === 'All') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.category === topicFilter);
  }, [topicFilter]);

  const currentQuestion = activeQuestions[currentIndex];

  const startFresh = (nextTopic: TopicFilter) => {
    setTopicFilter(nextTopic);
    setCurrentIndex(0);
    setSelectedOption(null);
    setSubmittedCurrent(false);
    setAnswers({});
    setFinished(false);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null || !currentQuestion) return;
    setSubmittedCurrent(true);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: selectedOption }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < activeQuestions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setSubmittedCurrent(false);
    } else {
      const finalAnswers = { ...answers };
      if (currentQuestion && selectedOption !== null) {
        finalAnswers[currentQuestion.id] = selectedOption;
      }
      const totalCorrect = activeQuestions.reduce(
        (sum, q) => sum + (finalAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      onRecordAttempt({
        id: `QA-${Math.floor(200 + Math.random() * 800)}`,
        completedAt: new Date().toISOString(),
        score: totalCorrect,
        total: activeQuestions.length,
        categoryFilter: topicFilter === 'All' ? 'Full Assessment' : topicFilter
      });
      setFinished(true);
    }
  };

  const scoreSummary = useMemo(() => {
    const correct = activeQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
    const pct = activeQuestions.length > 0 ? Math.round((correct / activeQuestions.length) * 100) : 0;
    return { correct, total: activeQuestions.length, pct };
  }, [activeQuestions, answers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Interactive Readiness Quiz
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Practice spotting phishing links, digital arrest coercion tactics, and risky mobile app permissions.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 bg-slate-900/90 border border-slate-800 rounded-lg gap-1 self-start sm:self-auto">
          {(['All', 'Phishing', 'Digital Arrest', 'Malicious Apps'] as const).map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => startFresh(topic)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                topicFilter === topic
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {topic === 'All' ? 'Full (10)' : topic}
            </button>
          ))}
        </div>
      </div>

      {finished ? (
        <div className="space-y-6">
          <section className="glass-panel rounded-xl p-6 sm:p-8 space-y-6 glow-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800/80 pb-6">
              <div>
                <p className="text-xs text-cyan-400 font-medium">
                  Assessment Complete · {topicFilter === 'All' ? 'Full Assessment' : topicFilter}
                </p>
                <h2 className="font-display text-2xl font-bold text-white mt-1">
                  You scored {scoreSummary.correct} out of {scoreSummary.total} ({scoreSummary.pct}%)
                </h2>
              </div>
              <MagneticButton
                type="button"
                variant="primary"
                onClick={() => startFresh(topicFilter)}
                className="px-4 py-2.5 text-xs font-semibold self-start"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Retake Quiz
              </MagneticButton>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-200">Scenario Review</h3>
              <ul className="divide-y divide-slate-800/80">
                {activeQuestions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <li key={q.id} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-medium text-slate-100">
                          <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                            Q{idx + 1}.
                          </span>
                          {q.question}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                            isCorrect ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                          )}
                          {isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{q.explanation}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {quizAttempts.length > 0 && (
            <section className="glass-panel rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Recent Quiz History</h3>
              <div className="divide-y divide-slate-800/70 text-xs">
                {quizAttempts.slice(0, 4).map((att) => (
                  <div key={att.id} className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-300">{att.categoryFilter}</span>
                    <span className="font-mono tabular-nums text-cyan-400">
                      {att.score}/{att.total} ({Math.round((att.score / att.total) * 100)}%)
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : currentQuestion ? (
        <section className="glass-panel rounded-xl p-6 sm:p-8 space-y-6 glow-border">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                {currentQuestion.category} · Question {currentIndex + 1} of {activeQuestions.length}
              </span>
              <span className="font-mono tabular-nums text-cyan-400">
                {Math.round(((currentIndex + 1) / activeQuestions.length) * 100)}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-400"
                initial={false}
                animate={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#050812]/90 border border-slate-800/90 space-y-1.5">
            <p className="text-xs font-medium text-cyan-400">Scenario</p>
            <p className="text-sm text-slate-200 leading-relaxed">{currentQuestion.scenario}</p>
          </div>

          <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
            {currentQuestion.question}
          </h2>

          <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === currentQuestion.correctIndex;

              let styleClass =
                'bg-[#050812]/90 border-slate-800 text-slate-200 hover:border-cyan-500/40';
              if (submittedCurrent) {
                if (isCorrectOption) {
                  styleClass = 'bg-emerald-950/30 border-emerald-500/60 text-emerald-200';
                } else if (isSelected && !isCorrectOption) {
                  styleClass = 'bg-rose-950/30 border-rose-500/60 text-rose-200';
                } else {
                  styleClass = 'bg-[#050812]/80 border-slate-800/60 text-slate-400';
                }
              } else if (isSelected) {
                styleClass = 'bg-blue-600/20 border-cyan-400 text-white';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submittedCurrent}
                  onClick={() => setSelectedOption(idx)}
                  className={`w-full p-4 rounded-lg border text-left text-sm transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <span>
                    <span className="font-mono text-xs text-slate-400 mr-2.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </span>
                  {submittedCurrent && isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Correct
                    </span>
                  )}
                  {submittedCurrent && isSelected && !isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {submittedCurrent && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1"
            >
              <p className="text-xs font-semibold text-cyan-400">Explanation</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </motion.div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800/80">
            {!submittedCurrent ? (
              <MagneticButton
                type="button"
                variant="primary"
                disabled={selectedOption === null}
                onClick={handleCheckAnswer}
                className="px-5 py-2.5 text-sm"
              >
                Check Answer
              </MagneticButton>
            ) : (
              <MagneticButton
                type="button"
                variant="primary"
                onClick={handleNext}
                className="px-5 py-2.5 text-sm"
              >
                {currentIndex + 1 < activeQuestions.length ? 'Next Question' : 'View Final Score'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </MagneticButton>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
