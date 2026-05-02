import { useState, useEffect } from 'react';
import { 
  TrendingDown, Sparkles, AlertCircle, Target, 
  Zap, BookOpen, BarChart2, CheckCircle2, 
  ArrowRight, Loader2, History, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import * as api from '../services/api';

const WeakTopics = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [fixLoading, setFixLoading] = useState(false);
  const [fixPlan, setFixPlan] = useState(null);

  useEffect(() => {
    // Automatically load latest quiz result if it exists
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    if (history.length > 0 && !result) {
      handleAnalyze(history[0]);
    }
  }, []);

  const handleAnalyze = async (quizData) => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        quizQuestions: quizData.answers.map(a => ({ q: a.question, correct: a.correct, topic: a.relatedTopic })),
        quizAnswers: quizData.answers.map(a => ({ selected: a.selected, isCorrect: a.isCorrect }))
      };
      
      const response = await api.analyzeWeakness(payload);
      if (response.success) {
        setResult(response.data);
        toast.success("Analysis complete!");
      }
    } catch (err) {
      setError("Could not analyze results. Make sure you have recent quiz activity.");
    } finally {
      setLoading(false);
    }
  };

  const handleFixWeakAreas = async () => {
    if (!result) return;
    setFixLoading(true);
    setFixPlan(null);
    try {
      const topics = result.weakTopics.map(t => t.topic);
      const response = await api.generateStudyPlan({
        subject: "Weak Areas Review",
        topic: topics.join(", "),
        examDate: "ASAP",
        weakTopics: topics
      });
      if (response.success) {
        setFixPlan(response.data.plan);
        toast.success("Mini revision plan generated!");
      }
    } catch (err) {
      toast.error("Failed to generate plan.");
    } finally {
      setFixLoading(false);
    }
  };

  const getPriorityColor = (p) => {
    switch (p?.toLowerCase()) {
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/20';
      case 'medium': return 'bg-orange-500/20 text-orange-400 border-orange-500/20';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/20';
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 shadow-lg shadow-orange-500/30">
            <TrendingDown className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Weak Topic Analyzer</h1>
            <p className="text-slate-400 mt-1">AI deep-dive into your knowledge gaps</p>
          </div>
        </div>
        {result && (
          <button 
            onClick={() => handleAnalyze(JSON.parse(localStorage.getItem('quizHistory'))[0])}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 transition-all text-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Recalculate
          </button>
        )}
      </div>

      {!result && !loading && (
        <div className="glass rounded-[2.5rem] p-12 text-center space-y-4">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <History className="w-10 h-10 text-slate-700" />
          </div>
          <h2 className="text-2xl font-bold text-white">No Recent Quiz Data</h2>
          <p className="text-slate-500 max-w-sm mx-auto">Complete a quiz first so the AI can analyze your performance and find knowledge gaps.</p>
          <button onClick={() => window.location.href='/quiz'} className="btn-primary mt-4">
            Go to Quiz Agent
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-6">
          <div className="glass p-8 rounded-[2.5rem] animate-pulse flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
            <p className="text-brand-400 font-bold animate-pulse">AI is analyzing your mistakes...</p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            {/* Summary Overview */}
            <div className="glass rounded-[2rem] p-8 flex flex-col md:flex-row gap-8 items-center border-l-4 border-l-orange-500">
              <div className="w-24 h-24 rounded-full border-4 border-white/5 flex items-center justify-center flex-shrink-0">
                <span className="text-3xl font-black text-white">{result.overallScore}</span>
              </div>
              <div className="flex-1 space-y-2 text-center md:text-left">
                <h3 className="text-xl font-bold text-white">Performance Summary</h3>
                <p className="text-slate-400 leading-relaxed italic">"{result.summary}"</p>
              </div>
              <button 
                onClick={handleFixWeakAreas}
                disabled={fixLoading}
                className="btn-primary whitespace-nowrap flex items-center gap-2"
              >
                {fixLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Fix My Weak Areas
              </button>
            </div>

            {/* AI Improvement Tips */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass p-6 rounded-3xl space-y-4">
                <h3 className="text-emerald-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> AI Improvement Tips
                </h3>
                <ul className="space-y-3">
                  {result.aiTips?.map((tip, i) => (
                    <li key={i} className="text-slate-400 text-sm flex gap-3">
                      <span className="text-emerald-500 font-bold">✓</span> {tip}
                    </li>
                  ))}
                </ul>
              </div>
              
              <AnimatePresence>
                {fixPlan && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass p-6 rounded-3xl border border-brand-500/20 bg-brand-500/5 space-y-4">
                    <h3 className="text-brand-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                      <Sparkles className="w-4 h-4" /> Mini Revision Plan
                    </h3>
                    <div className="space-y-3">
                      {fixPlan.slice(0, 2).map((p, i) => (
                        <div key={i} className="text-sm">
                          <p className="text-white font-bold mb-1">{p.focus}</p>
                          <ul className="text-slate-400 text-[11px] space-y-1">
                            {p.tasks.map((t, j) => <li key={j}>• {t}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Weak Topics Cards */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Target className="w-6 h-6 text-orange-500" /> Knowledge Gap Deep-Dive
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {result.weakTopics?.map((wt, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass rounded-3xl p-6 space-y-6 border border-white/5 hover:border-white/10 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-lg font-bold text-white">{wt.topic}</h4>
                        <span className={`badge mt-2 ${getPriorityColor(wt.priority)}`}>
                          {wt.priority} Priority
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="text-2xl font-black text-red-400">{wt.mistakes}</span>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Mistakes</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                        <h5 className="text-blue-400 font-bold uppercase tracking-tighter text-[10px] flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> What to Revise
                        </h5>
                        <p className="text-slate-400 text-xs leading-relaxed">{wt.whatToRevise}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 space-y-2">
                        <h5 className="text-emerald-400 font-bold uppercase tracking-tighter text-[10px] flex items-center gap-1">
                          <BarChart2 className="w-3 h-3" /> Practice Plan
                        </h5>
                        <p className="text-slate-400 text-xs leading-relaxed">{wt.practicePlan}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WeakTopics;
