import { useState, useEffect } from 'react';
import { 
  HelpCircle, Sparkles, ChevronRight, RotateCcw, 
  Trophy, AlertCircle, CheckCircle2, XCircle, 
  ArrowRight, Save, BarChart3, Lightbulb, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import * as api from '../services/api';

const Quiz = () => {
  // Input States
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  
  // Quiz Logic States
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  
  // Screen States
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic.");
      return;
    }
    setLoading(true);
    try {
      const response = await api.generateQuiz({ subject, topic, notes, difficulty });
      if (response.success && response.data.questions) {
        setQuestions(response.data.questions);
        setQuizStarted(true);
        setCurrentIndex(0);
        setScore(0);
        setUserAnswers([]);
        setIsAnswered(false);
        setSelectedOption(null);
        toast.success("Quiz generated! Good luck.");
      }
    } catch (error) {
      toast.error("Failed to generate quiz. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (option) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
    
    const currentQ = questions[currentIndex];
    const correct = option === currentQ.correct;
    
    if (correct) {
      setScore(prev => prev + 1);
      toast.success("Correct!", { icon: '👏', duration: 1000 });
    } else {
      toast.error("Wrong answer", { icon: '❌', duration: 1000 });
    }

    setUserAnswers(prev => [...prev, {
      questionId: currentQ.id,
      question: currentQ.question,
      selected: option,
      correct: currentQ.correct,
      isCorrect: correct,
      relatedTopic: currentQ.relatedTopic
    }]);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setQuizFinished(true);
    const result = {
      topic,
      subject,
      score,
      total: questions.length,
      date: new Date().toISOString(),
      answers: userAnswers
    };
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    localStorage.setItem('quizHistory', JSON.stringify([result, ...history.slice(0, 19)]));
  };

  const restartQuiz = () => {
    setQuizStarted(false);
    setQuizFinished(false);
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setUserAnswers([]);
    setTopic('');
    setNotes('');
  };

  // Derived stats
  const progress = questions.length > 0 ? ((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100 : 0;
  const currentQuestion = questions[currentIndex];
  const wrongAnswers = userAnswers.length - score;
  const percentage = Math.round((score / questions.length) * 100) || 0;

  // Weak topic analysis (simple client-side for now)
  const weakTopics = Array.from(new Set(userAnswers.filter(a => !a.isCorrect).map(a => a.relatedTopic))).filter(Boolean);

  if (quizFinished) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <div className="glass rounded-[2.5rem] p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-white/5">
            <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} className="h-full bg-brand-500" />
          </div>
          
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 rounded-full bg-btn-gradient flex items-center justify-center shadow-glow">
              <Trophy className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <h2 className="text-4xl font-black text-white mb-2">Quiz Complete!</h2>
          <p className="text-slate-400 mb-8">Great job on finishing the "{topic}" assessment.</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="glass p-6 rounded-2xl">
              <p className="text-3xl font-black text-white">{score}/{questions.length}</p>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Score</p>
            </div>
            <div className="glass p-6 rounded-2xl">
              <p className="text-3xl font-black text-emerald-400">{percentage}%</p>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Accuracy</p>
            </div>
            <div className="glass p-6 rounded-2xl">
              <p className="text-3xl font-black text-emerald-500">{score}</p>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Correct</p>
            </div>
            <div className="glass p-6 rounded-2xl">
              <p className="text-3xl font-black text-red-400">{wrongAnswers}</p>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mt-1">Wrong</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 text-left">
            <div className="glass p-6 rounded-3xl border border-orange-500/20">
              <h3 className="text-orange-400 font-bold flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5" /> Weak Areas
              </h3>
              <div className="flex flex-wrap gap-2">
                {weakTopics.length > 0 ? weakTopics.map((t, i) => (
                  <span key={i} className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 text-orange-300 rounded-lg text-xs font-medium">
                    {t}
                  </span>
                )) : <p className="text-slate-500 text-sm">No specific weak areas found!</p>}
              </div>
            </div>
            <div className="glass p-6 rounded-3xl border border-blue-500/20">
              <h3 className="text-blue-400 font-bold flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5" /> Suggestions
              </h3>
              <ul className="text-slate-400 text-sm space-y-2">
                <li>• Review notes on {weakTopics[0] || 'the core concepts'}</li>
                <li>• Try the Flashcards for better recall</li>
                <li>• Generate a study plan focused on {weakTopics[0] || 'weak areas'}</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-12">
            <button onClick={restartQuiz} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <RotateCcw className="w-5 h-5" /> New Assessment
            </button>
            <button className="btn-secondary flex-1 flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> Save Result
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/30">
          <HelpCircle className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">MCQ Quiz Agent</h1>
          <p className="text-slate-400 mt-1">Interactive knowledge assessment powered by AI</p>
        </div>
      </div>

      {!quizStarted ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-[2.5rem] p-10 space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Subject</label>
              <input 
                value={subject} onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Computer Science" className="input-field" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Topic Name *</label>
              <input 
                value={topic} onChange={e => setTopic(e.target.value)}
                placeholder="e.g. Operating Systems" className="input-field" 
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Relevant Notes (optional)</label>
              <textarea 
                value={notes} onChange={e => setNotes(e.target.value)} rows={4}
                placeholder="Paste notes for customized questions..." className="input-field" 
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-slate-400 ml-1">Difficulty</label>
              <div className="flex gap-4">
                {['Beginner', 'Intermediate', 'Advanced'].map(d => (
                  <button 
                    key={d} onClick={() => setDifficulty(d)}
                    className={`flex-1 py-3 rounded-xl border transition-all font-bold text-xs uppercase tracking-widest ${
                      difficulty === d ? 'bg-brand-500 border-brand-500 text-white' : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={handleGenerate} disabled={loading}
            className="w-full btn-primary py-5 text-lg flex items-center justify-center gap-3"
          >
            {loading ? <><Loader2 className="w-6 h-6 animate-spin" /> Preparing Quiz...</> : <><Sparkles className="w-6 h-6" /> Start AI Assessment</>}
          </button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Progress Header */}
          <div className="glass p-6 rounded-3xl flex flex-col gap-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400 font-bold uppercase tracking-wider">Question {currentIndex + 1} <span className="text-slate-600">/ {questions.length}</span></span>
              <span className="text-brand-400 font-black">{percentage}% Correct</span>
            </div>
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
              <motion.div 
                animate={{ width: `${progress}%` }}
                className="h-full bg-brand-500 shadow-glow"
              />
            </div>
          </div>

          {/* Question Card */}
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass rounded-[2rem] p-10 space-y-8"
            >
              <h3 className="text-2xl font-bold text-white leading-relaxed">{currentQuestion.question}</h3>
              
              <div className="grid gap-4">
                {currentQuestion.options.map((option, i) => {
                  const isCorrect = option === currentQuestion.correct;
                  const isSelected = selectedOption === option;
                  
                  let btnStyle = "w-full p-6 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between group ";
                  
                  if (!isAnswered) {
                    btnStyle += "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-brand-500/50";
                  } else {
                    if (isCorrect) {
                      btnStyle += "bg-emerald-500/20 border-emerald-500 text-emerald-400 font-bold";
                    } else if (isSelected) {
                      btnStyle += "bg-red-500/20 border-red-500 text-red-400 font-bold";
                    } else {
                      btnStyle += "bg-white/5 border-white/5 text-slate-600 opacity-50";
                    }
                  }

                  return (
                    <button 
                      key={i} onClick={() => handleOptionSelect(option)}
                      className={btnStyle}
                    >
                      <span className="flex items-center gap-4">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                          isSelected ? 'bg-current text-black' : 'bg-white/10 text-slate-400'
                        }`}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        {option}
                      </span>
                      {isAnswered && (
                        isCorrect ? <CheckCircle2 className="w-6 h-6" /> : isSelected ? <XCircle className="w-6 h-6" /> : null
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation Section */}
              <AnimatePresence>
                {isAnswered && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-6 rounded-2xl bg-brand-500/10 border border-brand-500/20 space-y-2"
                  >
                    <h4 className="text-brand-400 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                      <Sparkles className="w-4 h-4" /> Why this is correct?
                    </h4>
                    <p className="text-slate-400 text-sm leading-relaxed">{currentQuestion.explanation}</p>
                    <p className="text-[10px] text-slate-600 uppercase font-bold mt-2">Related Topic: {currentQuestion.relatedTopic}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {isAnswered && (
                <motion.button 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  onClick={handleNext}
                  className="w-full btn-primary py-5 flex items-center justify-center gap-2 group"
                >
                  {currentIndex === questions.length - 1 ? "Finish Assessment" : "Next Question"}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Quiz;
