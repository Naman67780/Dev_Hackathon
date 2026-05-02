import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, BookOpen, Clock, ChevronRight, 
  Trophy, History, Zap, AlertCircle, Loader2,
  CheckCircle2, RefreshCw, FileText, HelpCircle,
  Layers, Calendar as CalendarIcon, Upload, AlertTriangle,
  Wand2, Video
} from 'lucide-react';
import toast from 'react-hot-toast';
import * as api from '../services/api';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const Dashboard = () => {
  // Input states
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [examDate, setExamDate] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [notes, setNotes] = useState('');
  
  // File Upload states
  const fileInputRef = useRef(null);
  const [fileName, setFileName] = useState('');
  const [wordCount, setWordCount] = useState(0);

  // Generation states
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0); // 0: Idle, 1: Summary, 2: Quiz, 3: Flashcards, 4: Study Plan
  const [results, setResults] = useState({
    summary: null,
    quiz: null,
    flashcards: null,
    studyPlan: null
  });
  const [error, setError] = useState(null);

  // App states
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState({ score: 0, completed: 0 });

  const resultRef = useRef(null);

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    const savedSessions = JSON.parse(localStorage.getItem('savedSessions') || '[]');
    setSessions(savedSessions);
    
    if (history.length > 0) {
      const avgScore = Math.round(history.reduce((acc, curr) => acc + (curr.score / curr.total * 100), 0) / history.length);
      setStats({ score: avgScore, completed: history.length });
    }
  }, []);

  useEffect(() => {
    const words = notes.trim().split(/\s+/).filter(w => w.length > 0);
    setWordCount(words.length);
  }, [notes]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const fileType = file.name.split('.').pop().toLowerCase();

    if (fileType === 'txt' || fileType === 'md') {
      const text = await file.text();
      setNotes(text);
      toast.success(`${fileType.toUpperCase()} file loaded!`);
    } else if (fileType === 'pdf') {
      try {
        toast.loading("Extracting text from PDF...", { id: 'pdf' });
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let extractedText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map(item => item.str).join(' ');
          extractedText += pageText + '\n\n';
        }
        
        setNotes(extractedText.trim());
        toast.success("PDF text extracted successfully!", { id: 'pdf' });
      } catch (err) {
        toast.error("Failed to parse PDF.", { id: 'pdf' });
        console.error(err);
      }
    } else {
      toast.error("Unsupported file format. Please use .txt, .md, or .pdf");
    }
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLoadDemo = () => {
    setSubject("Mathematics 2");
    setTopic("Sampling Distribution and Central Limit Theorem");
    setDifficulty("Beginner");
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    setExamDate(nextWeek.toISOString().split('T')[0]);
    setNotes(`Sampling Distribution of Sample Mean: The probability distribution of the sample means of all possible samples of a given size n taken from a population.
Central Limit Theorem (CLT): Regardless of the population's distribution, if the sample size n is sufficiently large (n >= 30), the sampling distribution of the sample mean will be approximately normally distributed.
Mean of sample means = Population Mean (μ)
Standard Error of Mean (σ_x̄) = Population Standard Deviation (σ) / √n.
Z-Score for sample mean: Z = (x̄ - μ) / (σ / √n).
This is used to solve probability problems regarding sample means falling within certain ranges.`);
    toast.success("Hackathon demo data loaded!", { icon: '🪄' });
  };

  const handleGenerate = async () => {
    if (!subject || !topic || !notes) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    setError(null);
    setCurrentStep(1);
    setResults({ summary: null, quiz: null, flashcards: null, studyPlan: null });

    const payload = { subject, topic, notes, difficulty, examDate };

    try {
      // Step 1: Summary
      toast.loading("Generating Summary...", { id: 'gen' });
      const summaryData = await api.summarize(payload);
      setResults(prev => ({ ...prev, summary: summaryData.data }));
      
      // Step 2: Quiz
      setCurrentStep(2);
      toast.loading("Creating Quiz...", { id: 'gen' });
      const quizData = await api.generateQuiz(payload);
      setResults(prev => ({ ...prev, quiz: quizData.data }));

      // Step 3: Flashcards
      setCurrentStep(3);
      toast.loading("Designing Flashcards...", { id: 'gen' });
      const flashcardData = await api.generateFlashcards(payload);
      setResults(prev => ({ ...prev, flashcards: flashcardData.data }));

      // Step 4: Study Plan
      setCurrentStep(4);
      toast.loading("Personalizing Study Plan...", { id: 'gen' });
      const planData = await api.generateStudyPlan({ ...payload, weakTopics: [] });
      setResults(prev => ({ ...prev, studyPlan: planData.data }));

      toast.success("Study Material Generated!", { id: 'gen' });
      
      // Save session
      const newSession = {
        id: Date.now().toString(),
        subject,
        topic,
        date: new Date().toLocaleDateString(),
        difficulty,
        summary: summaryData.data,
        quiz: quizData.data,
        flashcards: flashcardData.data.flashcards,
        studyPlan: planData.data.plan
      };

      // Save to full sessions list
      const allSessions = JSON.parse(localStorage.getItem('fullStudySessions') || '[]');
      localStorage.setItem('fullStudySessions', JSON.stringify([newSession, ...allSessions.slice(0, 19)]));

      // Compatibility for ExportSheet & Dashboard's "Recent Sessions" list
      const updatedSessions = [{ id: newSession.id, subject, topic, date: newSession.date, difficulty }, ...sessions.slice(0, 4)];
      setSessions(updatedSessions);
      localStorage.setItem('savedSessions', JSON.stringify(updatedSessions));
      
      // Save specific materials for other pages
      const summaries = JSON.parse(localStorage.getItem('savedSummaries') || '[]');
      localStorage.setItem('savedSummaries', JSON.stringify([{...summaryData.data, topic, date: newSession.date}, ...summaries]));
      localStorage.setItem('currentStudyPlan', JSON.stringify(planData.data.plan));

      // Scroll to results
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);

    } catch (err) {
      setError(err.message || "An unexpected error occurred");
      toast.error("Generation failed. Please try again.", { id: 'gen' });
    } finally {
      setLoading(false);
      setCurrentStep(0);
    }
  };

  const steps = [
    { name: 'Summary', icon: FileText },
    { name: 'MCQ Quiz', icon: HelpCircle },
    { name: 'Flashcards', icon: Layers },
    { name: 'Study Plan', icon: CalendarIcon },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-white font-display flex items-center gap-2 tracking-tight">
            Main <span className="text-gradient">Dashboard</span> 👋
          </h1>
          <p className="text-slate-400 mt-1">Start your AI-powered learning journey</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
          <Clock className="w-4 h-4 text-brand-400" />
          <span className="text-sm font-medium text-slate-300">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Input Card */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-3xl p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-brand-400" />
                </div>
                <h2 className="text-xl font-bold text-white">Generate Study Material</h2>
              </div>
              <button 
                onClick={handleLoadDemo}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all text-xs font-bold uppercase tracking-widest shrink-0"
              >
                <Wand2 className="w-4 h-4" /> Load Demo
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Subject Name</label>
                <input 
                  type="text" placeholder="e.g. Physics" value={subject}
                  onChange={(e) => setSubject(e.target.value)} className="input-field"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Topic Name</label>
                <input 
                  type="text" placeholder="e.g. Quantum Mechanics" value={topic}
                  onChange={(e) => setTopic(e.target.value)} className="input-field"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Exam Date</label>
                <input 
                  type="date" value={examDate}
                  onChange={(e) => setExamDate(e.target.value)} className="input-field"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400 ml-1">Difficulty Level</label>
                <select 
                  value={difficulty} onChange={(e) => setDifficulty(e.target.value)}
                  className="input-field appearance-none"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 mb-8">
              <div className="flex items-center justify-between ml-1 mb-2">
                <label className="text-sm font-medium text-slate-400">Notes / Content</label>
                <div className="flex items-center gap-2">
                  {fileName && <span className="text-[10px] text-brand-400 bg-brand-500/10 px-2 py-1 rounded-md max-w-[150px] truncate">{fileName}</span>}
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs flex items-center gap-1 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 transition-colors"
                  >
                    <Upload className="w-3 h-3" /> Upload File
                  </button>
                  <input 
                    type="file" ref={fileInputRef} onChange={handleFileUpload} 
                    accept=".txt,.md,.pdf" className="hidden" 
                  />
                </div>
              </div>
              <textarea 
                rows={6} placeholder="Paste your notes here or upload a file (.txt, .md, .pdf)..."
                value={notes} onChange={(e) => setNotes(e.target.value)}
                className="input-field"
              />
              <div className="flex justify-between items-start mt-2 px-1">
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-widest">{wordCount} words</span>
                <div className="text-[10px] text-right max-w-xs font-semibold">
                  {wordCount > 0 && wordCount < 50 && (
                    <span className="text-orange-400 flex items-center gap-1 justify-end">
                      <AlertTriangle className="w-3 h-3"/> Notes are short, AI might lack context.
                    </span>
                  )}
                  {wordCount > 3000 && (
                    <span className="text-amber-400 flex items-center gap-1 justify-end">
                      <AlertTriangle className="w-3 h-3"/> Notes are long, generation might take extra time.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm flex-1">{error}</p>
                <button onClick={handleGenerate} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            )}

            <button 
              onClick={handleGenerate}
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2 py-4 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Everything...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Study Material
                </>
              )}
            </button>
          </motion.div>

          {/* Stepper Status */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="glass p-6 rounded-3xl space-y-6"
              >
                <div className="flex justify-between items-center px-2">
                  <h3 className="text-white font-bold">AI Workflow</h3>
                  <span className="text-xs text-slate-500">Step {currentStep} of 4</span>
                </div>
                <div className="flex justify-between relative">
                  <div className="absolute top-5 left-0 w-full h-[2px] bg-white/5 z-0" />
                  {steps.map((step, idx) => {
                    const stepNum = idx + 1;
                    const isActive = currentStep === stepNum;
                    const isDone = currentStep > stepNum;
                    const Icon = step.icon;
                    return (
                      <div key={idx} className="relative z-10 flex flex-col items-center gap-2 w-1/4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isDone ? 'bg-emerald-500 text-white' : 
                          isActive ? 'bg-brand-500 text-white ring-4 ring-brand-500/20 shadow-glow' : 
                          'bg-slate-800 text-slate-500 border border-white/5'
                        }`}>
                          {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-tight ${
                          isActive ? 'text-brand-400' : isDone ? 'text-emerald-400' : 'text-slate-600'
                        }`}>{step.name}</span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Hackathon Demo Script */}
          <div className="glass rounded-3xl p-6 border border-indigo-500/30 bg-indigo-500/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Video className="w-24 h-24 text-indigo-400" /></div>
            <h3 className="text-indigo-400 font-bold flex items-center gap-2 mb-4 relative z-10">
              <Video className="w-4 h-4" /> Devpost Demo Script
            </h3>
            <div className="space-y-3 text-xs text-slate-300 relative z-10">
              <p><strong className="text-white">1. Hook (0:30):</strong> "Meet StudyMate AI, the ultimate agent turning messy notes into a full revision pipeline."</p>
              <p><strong className="text-white">2. Action (1:00):</strong> Click "Load Demo" &rarr; "Generate". Show the instant creation of Summaries, MCQs, and Plans.</p>
              <p><strong className="text-white">3. Analysis (1:00):</strong> Take the MCQ Quiz, get some wrong. Go to "Weak Topics" to show the personalized AI gap analysis.</p>
              <p><strong className="text-white">4. Export (0:30):</strong> Go to "Export Sheet" and generate the beautiful offline PDF study guide.</p>
            </div>
          </div>

          <div className="glass rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Trophy className="w-20 h-20 text-white" /></div>
            <h3 className="text-slate-400 text-sm font-semibold mb-1">Average Score</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white">{stats.score}%</span>
              <span className="text-emerald-400 text-xs font-bold">Excellent!</span>
            </div>
          </div>

          <div className="glass rounded-3xl p-6">
            <h3 className="text-white font-bold flex items-center gap-2 mb-6">
              <History className="w-4 h-4 text-brand-400" /> Recent Sessions
            </h3>
            <div className="space-y-4">
              {sessions.length > 0 ? (
                sessions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between group p-2 -mx-2 rounded-xl hover:bg-white/5">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{s.topic}</div>
                      <div className="text-[10px] text-slate-500 uppercase">{s.subject} • {s.date}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-brand-400" />
                  </div>
                ))
              ) : (
                <p className="text-slate-600 text-xs text-center py-4 italic">No history yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Generated Results Sections */}
      <div ref={resultRef} className="space-y-12 pt-12">
        <AnimatePresence>
          {results.summary && (
            <motion.section initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/20">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">AI Revision Summary</h2>
                    <p className="text-slate-500 text-sm">Comprehensive breakdown of your notes</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(results.summary, null, 2));
                      toast.success("Summary copied to clipboard!");
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-all text-sm font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Copy
                  </button>
                  <button 
                    onClick={() => {
                      const saved = JSON.parse(localStorage.getItem('savedSummaries') || '[]');
                      localStorage.setItem('savedSummaries', JSON.stringify([{ ...results.summary, topic, date: new Date().toISOString() }, ...saved]));
                      toast.success("Summary saved!");
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 hover:bg-brand-500/20 transition-all text-sm font-medium"
                  >
                    <History className="w-4 h-4" /> Save
                  </button>
                  <button 
                    onClick={handleGenerate}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 transition-all text-sm font-medium"
                  >
                    <RefreshCw className="w-4 h-4" /> Regenerate
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Main Explanation */}
                <div className="md:col-span-2 glass p-8 rounded-[2rem] border-l-4 border-l-blue-500">
                  <h3 className="text-blue-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Concept Explanation
                  </h3>
                  <p className="text-white text-lg leading-relaxed">{results.summary.explanation}</p>
                </div>

                {/* Key Points */}
                <div className="glass p-6 rounded-3xl">
                  <h3 className="text-emerald-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Key Points
                  </h3>
                  <ul className="space-y-3">
                    {results.summary.keyPoints?.map((p, i) => (
                      <li key={i} className="text-slate-400 text-sm flex gap-3">
                        <span className="text-emerald-500 font-bold">•</span> {p}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Formulas & Definitions */}
                <div className="glass p-6 rounded-3xl">
                  <h3 className="text-purple-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <Zap className="w-4 h-4" /> Formulas & Definitions
                  </h3>
                  <div className="space-y-4">
                    {results.summary.formulas?.map((f, i) => (
                      <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5 text-slate-300 text-sm font-mono italic">
                        {f}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Real Life Example */}
                <div className="glass p-6 rounded-3xl border border-blue-500/20">
                  <h3 className="text-blue-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> Real-Life Example
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed italic">"{results.summary.example}"</p>
                </div>

                {/* Exam Notes */}
                <div className="glass p-6 rounded-3xl border border-amber-500/20">
                  <h3 className="text-amber-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <Trophy className="w-4 h-4" /> Exam-Focused Notes
                  </h3>
                  <ul className="space-y-2">
                    {results.summary.examNotes?.map((n, i) => (
                      <li key={i} className="text-slate-400 text-sm flex gap-2">
                        <span className="text-amber-500">★</span> {n}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Common Mistakes */}
                <div className="md:col-span-2 glass p-6 rounded-3xl border border-red-500/20 bg-red-500/5">
                  <h3 className="text-red-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Common Mistakes to Avoid
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {results.summary.commonMistakes?.map((m, i) => (
                      <div key={i} className="flex items-center gap-3 text-slate-400 text-sm">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        {m}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {results.quiz && (
            <motion.section initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-violet-500/20 text-violet-400 border border-violet-500/20">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-white">Generated MCQs</h2>
              </div>
              <div className="grid gap-4">
                {results.quiz.questions?.slice(0, 3).map((q, i) => (
                  <div key={i} className="glass p-6 rounded-2xl flex items-start gap-4">
                    <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs font-bold text-slate-500">{i+1}</span>
                    <div className="space-y-2">
                      <p className="text-white font-medium">{q.question}</p>
                      <div className="flex flex-wrap gap-2">
                        {q.options.slice(0, 2).map((opt, j) => (
                          <span key={j} className="text-[10px] px-2 py-1 rounded-md bg-white/5 text-slate-400 border border-white/5">{opt}</span>
                        ))}
                        <span className="text-[10px] px-2 py-1 text-slate-600">...and more</span>
                      </div>
                    </div>
                  </div>
                ))}
                <button className="btn-secondary w-full py-4 mt-2">Go to full MCQ Tool</button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Dashboard;
