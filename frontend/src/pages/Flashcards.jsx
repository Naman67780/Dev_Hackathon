import { useState, useEffect } from 'react';
import { 
  Layers, Sparkles, ChevronLeft, ChevronRight, 
  RotateCcw, AlertCircle, Check, X, 
  Eye, EyeOff, Loader2, Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import * as api from '../services/api';

const Flashcards = () => {
  // Input States
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  
  // App States
  const [loading, setLoading] = useState(false);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // Progress Tracking
  const [knownIds, setKnownIds] = useState(new Set());
  const [reviseIds, setReviseIds] = useState(new Set());

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic.");
      return;
    }
    setLoading(true);
    try {
      const response = await api.generateFlashcards({ subject, topic, notes });
      if (response.success && response.data.flashcards) {
        setCards(response.data.flashcards);
        setCurrentIndex(0);
        setIsFlipped(false);
        setKnownIds(new Set());
        setReviseIds(new Set());
        toast.success("15 Flashcards ready for review!");
      }
    } catch (err) {
      toast.error("Failed to generate flashcards.");
    } finally {
      setLoading(false);
    }
  };

  const markKnown = () => {
    const cardId = cards[currentIndex].id;
    setKnownIds(prev => new Set(prev).add(cardId));
    setReviseIds(prev => {
      const next = new Set(prev);
      next.delete(cardId);
      return next;
    });
    toast.success("Marked as known!", { icon: '✅', duration: 1000 });
    handleNext();
  };

  const markRevise = () => {
    const cardId = cards[currentIndex].id;
    setReviseIds(prev => new Set(prev).add(cardId));
    setKnownIds(prev => {
      const next = new Set(prev);
      next.delete(cardId);
      return next;
    });
    toast.error("Added to revision", { icon: '🔄', duration: 1000 });
    handleNext();
  };

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 200);
    } else {
      toast("You've reached the end of the set!", { icon: '🏁' });
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 200);
    }
  };

  const progress = cards.length > 0 ? ((currentIndex + 1) / cards.length) * 100 : 0;
  const currentCard = cards[currentIndex];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/30">
          <Layers className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Active Recall Flashcards</h1>
          <p className="text-slate-400 mt-1">AI-powered memory training tool</p>
        </div>
      </div>

      {!cards.length ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-[2.5rem] p-10 space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Subject</label>
              <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Medicine" className="input-field" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Topic Name *</label>
              <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Anatomy" className="input-field" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Study Notes (optional)</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={4} placeholder="Paste notes for better flashcards..." className="input-field" />
            </div>
          </div>
          <button onClick={handleGenerate} disabled={loading} className="w-full btn-primary py-5 flex items-center justify-center gap-2">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Crafting Cards...</> : <><Sparkles className="w-5 h-5" /> Generate 15 Flashcards</>}
          </button>
        </motion.div>
      ) : (
        <div className="space-y-8">
          {/* Stats Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass p-4 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold">Total Cards</p>
                <p className="text-xl font-black text-white">{cards.length}</p>
              </div>
            </div>
            <div className="glass p-4 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold">Known</p>
                <p className="text-xl font-black text-white">{knownIds.size}</p>
              </div>
            </div>
            <div className="glass p-4 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold">Revise</p>
                <p className="text-xl font-black text-white">{reviseIds.size}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-500 px-1 uppercase tracking-widest">
              <span>Progress</span>
              <span>{currentIndex + 1} / {cards.length}</span>
            </div>
            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
              <motion.div animate={{ width: `${progress}%` }} className="h-full bg-cyan-500 shadow-glow" />
            </div>
          </div>

          {/* Flashcard Component */}
          <div className="flex flex-col items-center gap-8">
            <div 
              className="w-full max-w-xl aspect-[4/3] cursor-pointer perspective-1000"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <motion.div 
                className="w-full h-full relative preserve-3d transition-all duration-700"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              >
                {/* Front Side */}
                <div className="absolute inset-0 backface-hidden glass rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center border-white/10 shadow-2xl">
                  <div className="absolute top-8 left-8 flex items-center gap-2 text-cyan-400/40 text-[10px] uppercase font-black tracking-[0.2em]">
                    <Eye className="w-3 h-3" /> Question
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight">
                    {currentCard.question}
                  </h3>
                  <div className="absolute bottom-8 text-slate-500 text-[10px] uppercase font-bold tracking-widest animate-pulse">
                    Tap to reveal answer
                  </div>
                </div>

                {/* Back Side */}
                <div 
                  className="absolute inset-0 backface-hidden rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center border-cyan-500/30 bg-gradient-to-br from-cyan-900/40 to-blue-900/40 shadow-2xl"
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <div className="absolute top-8 left-8 flex items-center gap-2 text-cyan-400 text-[10px] uppercase font-black tracking-[0.2em]">
                    <EyeOff className="w-3 h-3" /> Answer
                  </div>
                  <p className="text-xl md:text-2xl font-medium text-slate-200 leading-relaxed">
                    {currentCard.answer}
                  </p>
                  <div className="absolute bottom-8 text-cyan-400/40 text-[10px] uppercase font-bold tracking-widest">
                    Tap to see question
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Controls */}
            <div className="w-full max-w-xl flex items-center justify-between gap-6">
              <button 
                onClick={handlePrev} disabled={currentIndex === 0}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 disabled:opacity-20 transition-all"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              
              <div className="flex-1 flex gap-3">
                <button 
                  onClick={markRevise}
                  className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 transition-all font-bold text-sm"
                >
                  <RotateCcw className="w-4 h-4" /> Revise Again
                </button>
                <button 
                  onClick={markKnown}
                  className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all font-bold text-sm"
                >
                  <Check className="w-4 h-4" /> I Know This
                </button>
              </div>

              <button 
                onClick={handleNext} disabled={currentIndex === cards.length - 1}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 disabled:opacity-20 transition-all"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            <button 
              onClick={() => setCards([])}
              className="text-slate-600 hover:text-slate-400 text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-3 h-3" /> Reset Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Flashcards;
