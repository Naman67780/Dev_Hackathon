import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bookmark, Calendar, ChevronRight, BookOpen, 
  Trash2, Play, AlertCircle, FileText, HelpCircle, Layers
} from 'lucide-react';
import toast from 'react-hot-toast';

const SavedSessions = () => {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    // We'll migrate old separate storages into unified objects if needed,
    // but going forward we will save everything into 'fullStudySessions'
    const loaded = JSON.parse(localStorage.getItem('fullStudySessions') || '[]');
    setSessions(loaded);
  }, []);

  const handleDelete = (id) => {
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    localStorage.setItem('fullStudySessions', JSON.stringify(updated));
    toast.success("Session deleted");
  };

  const handleContinue = (session) => {
    // To continue studying, we could populate current states in local storage 
    // so other tabs (Quiz, Flashcards, Export) use this session's data.
    
    // For simplicity, we can set the individual keys to match this session's data
    if (session.summary) {
      const summaries = JSON.parse(localStorage.getItem('savedSummaries') || '[]');
      localStorage.setItem('savedSummaries', JSON.stringify([{...session.summary, topic: session.topic}, ...summaries]));
    }
    if (session.studyPlan) {
      localStorage.setItem('currentStudyPlan', JSON.stringify(session.studyPlan));
    }
    
    // Add to recent sessions so Export picks it up
    const recent = JSON.parse(localStorage.getItem('savedSessions') || '[]');
    localStorage.setItem('savedSessions', JSON.stringify([{
      id: session.id, subject: session.subject, topic: session.topic, date: session.date
    }, ...recent]));

    toast.success(`Loaded "${session.topic}" as active session!`);
    window.location.href = '/dashboard';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-indigo-500/30">
          <Bookmark className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Saved Sessions</h1>
          <p className="text-slate-400 mt-1">Your personal library of generated study materials</p>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="glass rounded-[2.5rem] p-12 text-center space-y-4">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen className="w-10 h-10 text-slate-700" />
          </div>
          <h2 className="text-2xl font-bold text-white">No Saved Sessions</h2>
          <p className="text-slate-500 max-w-sm mx-auto">Generate a study plan on the dashboard to see it saved here automatically.</p>
          <button onClick={() => window.location.href='/dashboard'} className="btn-primary mt-4">
            Create New Session
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {sessions.map((session) => (
              <motion.div 
                key={session.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass rounded-3xl p-6 flex flex-col h-full border border-white/5 hover:border-indigo-500/30 transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white line-clamp-1">{session.topic}</h3>
                    <p className="text-sm text-indigo-400 font-medium">{session.subject}</p>
                  </div>
                  <button 
                    onClick={() => handleDelete(session.id)}
                    className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 mb-6 bg-white/5 px-3 py-1.5 rounded-lg w-fit">
                  <Calendar className="w-3 h-3" />
                  {session.date}
                </div>

                <div className="flex-1 space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Included Materials</h4>
                  <div className="flex flex-wrap gap-2">
                    {session.summary && (
                      <span className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-md">
                        <FileText className="w-3 h-3" /> Summary
                      </span>
                    )}
                    {session.quiz && (
                      <span className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-violet-500/10 text-violet-300 border border-violet-500/20 rounded-md">
                        <HelpCircle className="w-3 h-3" /> MCQs ({session.quiz.questions?.length})
                      </span>
                    )}
                    {session.flashcards && (
                      <span className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 rounded-md">
                        <Layers className="w-3 h-3" /> Cards ({session.flashcards?.length})
                      </span>
                    )}
                    {session.studyPlan && (
                      <span className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-md">
                        <Calendar className="w-3 h-3" /> Plan ({session.studyPlan?.length}d)
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white/5">
                  <button 
                    onClick={() => handleContinue(session)}
                    className="w-full py-3 rounded-xl bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 transition-all flex items-center justify-center gap-2 font-bold text-sm group-hover:bg-indigo-500 group-hover:text-white"
                  >
                    <Play className="w-4 h-4" /> Continue Studying
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default SavedSessions;
