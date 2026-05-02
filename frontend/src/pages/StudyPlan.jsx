import { useState, useEffect } from 'react';
import { 
  Calendar, Sparkles, Clock, Target, 
  CheckCircle2, Circle, AlertCircle, Loader2,
  CalendarDays, BookOpen, PenTool, Brain, Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import * as api from '../services/api';

const StudyPlan = () => {
  // Input States
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [examDate, setExamDate] = useState('');
  
  // App States
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [completedTasks, setCompletedTasks] = useState({}); // { 'day-index-taskType': true }

  useEffect(() => {
    const savedPlan = localStorage.getItem('currentStudyPlan');
    const savedProgress = localStorage.getItem('studyPlanProgress');
    if (savedPlan) setPlan(JSON.parse(savedPlan));
    if (savedProgress) setCompletedTasks(JSON.parse(savedProgress));
  }, []);

  const handleGenerate = async () => {
    if (!topic.trim() || !examDate) {
      toast.error("Please provide topic and exam date.");
      return;
    }
    setLoading(true);
    try {
      // Get weak topics from history if possible
      const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
      const weakTopics = Array.from(new Set(history.flatMap(h => h.answers.filter(a => !a.isCorrect).map(a => a.relatedTopic)))).slice(0, 5);

      const response = await api.generateStudyPlan({ subject, topic, examDate, weakTopics });
      if (response.success) {
        setPlan(response.data.plan);
        setCompletedTasks({});
        localStorage.setItem('currentStudyPlan', JSON.stringify(response.data.plan));
        localStorage.setItem('studyPlanProgress', JSON.stringify({}));
        toast.success("Personalized study plan created!");
      }
    } catch (err) {
      toast.error("Failed to generate plan.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (dayIndex, taskType) => {
    const key = `${dayIndex}-${taskType}`;
    const newProgress = { ...completedTasks, [key]: !completedTasks[key] };
    setCompletedTasks(newProgress);
    localStorage.setItem('studyPlanProgress', JSON.stringify(newProgress));
  };

  // Progress Calculations
  const totalTasksPerDay = 3; // Practice, Revision, Quiz
  const totalPossibleTasks = plan ? plan.length * totalTasksPerDay : 0;
  const completedCount = Object.values(completedTasks).filter(v => v).length;
  const progressPct = totalPossibleTasks > 0 ? Math.round((completedCount / totalPossibleTasks) * 100) : 0;

  const getPriorityColor = (p) => {
    switch (p?.toLowerCase()) {
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30">
          <Calendar className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Smart Study Planner</h1>
          <p className="text-slate-400 mt-1">AI-optimized roadmap to your exam success</p>
        </div>
      </div>

      {!plan ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-[2.5rem] p-10 space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Subject</label>
              <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Mathematics" className="input-field" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Main Topic *</label>
              <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Calculus & Linear Algebra" className="input-field" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Exam Date *</label>
              <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className="input-field" />
            </div>
          </div>
          <button onClick={handleGenerate} disabled={loading} className="w-full btn-primary py-5 flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Calculating Roadmap...</> : <><Sparkles className="w-5 h-5" /> Generate Study Plan</>}
          </button>
        </motion.div>
      ) : (
        <div className="space-y-10">
          {/* Progress Overview */}
          <div className="glass rounded-[2rem] p-8 flex flex-col md:flex-row items-center gap-8 border-l-4 border-l-emerald-500">
            <div className="relative w-24 h-24 flex-shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <motion.circle 
                  cx="50" cy="50" r="45" fill="none" stroke="#10b981" strokeWidth="8" strokeLinecap="round"
                  initial={{ strokeDasharray: "0 283" }}
                  animate={{ strokeDasharray: `${(progressPct / 100) * 283} 283` }}
                  transition={{ duration: 1 }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xl font-black text-white">
                {progressPct}%
              </div>
            </div>
            <div className="flex-1 space-y-2 text-center md:text-left">
              <h3 className="text-xl font-bold text-white">Study Progress</h3>
              <p className="text-slate-400 text-sm">You have completed {completedCount} out of {totalPossibleTasks} tasks. Keep it up!</p>
            </div>
            <button 
              onClick={() => { setPlan(null); localStorage.removeItem('currentStudyPlan'); }}
              className="text-slate-500 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors"
            >
              Reset Plan
            </button>
          </div>

          {/* Plan Grid */}
          <div className="grid gap-8">
            {plan.map((day, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative pl-8 md:pl-12"
              >
                {/* Timeline Line */}
                <div className="absolute left-[15px] top-0 bottom-0 w-[2px] bg-white/5" />
                <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-slate-900 border-2 border-emerald-500 flex items-center justify-center text-[10px] font-black text-emerald-500 z-10">
                  D{day.day}
                </div>

                <div className="glass rounded-3xl p-8 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-white font-bold text-lg">{new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'long' })}</span>
                        <span className={`badge text-[10px] ${getPriorityColor(day.priority)}`}>{day.priority} Priority</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {day.topics.map((t, i) => (
                          <span key={i} className="text-[10px] px-2 py-1 bg-white/5 text-slate-400 rounded-md border border-white/5">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
                      <Clock className="w-4 h-4" />
                      <span className="text-xs font-bold">{day.estimatedTime}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Practice Task */}
                    <TaskCard 
                      icon={PenTool} title="Practice Task" desc={day.practiceTask}
                      isDone={completedTasks[`${idx}-practice`]}
                      onToggle={() => toggleTask(idx, 'practice')}
                      color="blue"
                    />
                    {/* Revision Task */}
                    <TaskCard 
                      icon={BookOpen} title="Revision Task" desc={day.revisionTask}
                      isDone={completedTasks[`${idx}-revision`]}
                      onToggle={() => toggleTask(idx, 'revision')}
                      color="purple"
                    />
                    {/* Quiz Task */}
                    <TaskCard 
                      icon={Brain} title="Self Assessment" desc={day.quizTask}
                      isDone={completedTasks[`${idx}-quiz`]}
                      onToggle={() => toggleTask(idx, 'quiz')}
                      color="emerald"
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const TaskCard = ({ icon: Icon, title, desc, isDone, onToggle, color }) => {
  const colorMap = {
    blue: 'text-blue-400 group-hover:text-blue-300',
    purple: 'text-purple-400 group-hover:text-purple-300',
    emerald: 'text-emerald-400 group-hover:text-emerald-300',
  };

  return (
    <button 
      onClick={onToggle}
      className={`group text-left p-5 rounded-2xl border transition-all duration-300 flex flex-col gap-3 h-full ${
        isDone 
          ? 'bg-emerald-500/10 border-emerald-500/30' 
          : 'bg-white/5 border-white/10 hover:bg-white/8 hover:border-white/20'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className={`p-2 rounded-lg bg-white/5 ${colorMap[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        {isDone ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
        ) : (
          <Circle className="w-5 h-5 text-slate-700" />
        )}
      </div>
      <div>
        <h5 className={`text-xs font-bold uppercase tracking-wider mb-1 ${isDone ? 'text-emerald-400' : colorMap[color]}`}>
          {title}
        </h5>
        <p className={`text-[11px] leading-relaxed ${isDone ? 'text-slate-500 line-through' : 'text-slate-400'}`}>
          {desc}
        </p>
      </div>
    </button>
  );
};

export default StudyPlan;
