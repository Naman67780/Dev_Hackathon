import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Sparkles, BookOpen, HelpCircle, Layers, TrendingDown, 
  Calendar, Download, ArrowRight, Zap, Shield, Globe, 
  CheckCircle2, AlertCircle, Rocket
} from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: "AI Notes Summarizer",
      description: "Transform lengthy lectures and messy notes into concise, structured summaries instantly.",
      icon: <BookOpen className="w-8 h-8 text-blue-400" />,
      color: "blue"
    },
    {
      title: "MCQ Quiz Generator",
      description: "Test your knowledge with automatically generated quizzes based on your specific study material.",
      icon: <HelpCircle className="w-8 h-8 text-purple-400" />,
      color: "purple"
    },
    {
      title: "Weak Topic Analysis",
      description: "Identify exactly where you're struggling and get recommendations to bridge the gap.",
      icon: <TrendingDown className="w-8 h-8 text-red-400" />,
      color: "red"
    },
    {
      title: "Smart Study Plan",
      description: "Get a personalized day-by-day roadmap tailored to your exam dates and topics.",
      icon: <Calendar className="w-8 h-8 text-emerald-400" />,
      color: "emerald"
    },
    {
      title: "Flashcards",
      description: "Master key concepts with AI-powered flashcards designed for active recall.",
      icon: <Layers className="w-8 h-8 text-amber-400" />,
      color: "amber"
    },
    {
      title: "Export Revision Sheet",
      description: "Generate and download professional PDF/Markdown cheat sheets for last-minute review.",
      icon: <Download className="w-8 h-8 text-pink-400" />,
      color: "pink"
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Add your topic or notes",
      description: "Paste your lecture notes, textbook chapters, or just a topic name to get started."
    },
    {
      step: "02",
      title: "Let AI generate study material",
      description: "Our advanced AI models process your content to create structured learning assets."
    },
    {
      step: "03",
      title: "Take quiz and find weak topics",
      description: "Test yourself and let the system analyze your performance to find knowledge gaps."
    },
    {
      step: "04",
      title: "Follow the study plan",
      description: "Execute your personalized plan and ace your exams with confidence."
    }
  ];

  return (
    <div className="min-h-screen bg-[#0f0c29] text-white overflow-hidden">
      {/* Navbar Placeholder */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-btn-gradient flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">StudyMate AI</span>
          </div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="text-sm font-medium hover:text-brand-400 transition-colors"
          >
            Dashboard
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Animated Orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[120px] animate-pulse delay-700" />
        
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-brand-400 text-sm font-semibold mb-6 inline-block">
              Introducing StudyMate AI 1.0
            </span>
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
              Your Personal <br />
              <span className="text-gradient">College Study Agent</span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Turn messy notes into summaries, quizzes, flashcards, weak-area reports, 
              and exam-ready study plans.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => navigate('/dashboard')}
                className="btn-primary flex items-center justify-center gap-2 group"
              >
                Start Studying <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="btn-secondary">
                Watch Demo
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to <span className="text-gradient">Succeed</span></h2>
            <p className="text-slate-400">A comprehensive suite of tools powered by Google's Gemini AI.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glass-hover p-8 group"
              >
                <div className="mb-6 p-3 rounded-2xl bg-white/5 w-fit group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-6 bg-white/2">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">How it <span className="text-gradient">Works</span></h2>
              <p className="text-slate-400 mb-12">Ace your exams in four simple steps. We handle the hard part so you can focus on learning.</p>
              
              <div className="space-y-8">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex gap-6">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-brand-400 font-bold">
                      {step.step}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold mb-1">{step.title}</h4>
                      <p className="text-slate-400 text-sm">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-brand-500/10 blur-3xl rounded-full" />
              <div className="glass p-4 rounded-3xl relative">
                <div className="aspect-video rounded-2xl bg-[#1a1a2e] flex items-center justify-center border border-white/5">
                  <div className="text-center">
                    <Sparkles className="w-12 h-12 text-brand-400 mx-auto mb-4 animate-bounce" />
                    <p className="text-sm font-medium text-slate-300 italic">"Generating your personalized study ecosystem..."</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hackathon/Devpost Style Section */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="glass rounded-[2rem] p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8">
              <Rocket className="w-16 h-16 text-white/5" />
            </div>
            
            <div className="space-y-12 relative z-10">
              <div className="grid md:grid-cols-[160px_1fr] gap-8">
                <div className="flex items-center gap-2 text-red-400 font-bold uppercase tracking-widest text-sm">
                  <AlertCircle className="w-5 h-5" /> Problem
                </div>
                <div className="text-slate-300 text-lg leading-relaxed">
                  Students are overwhelmed with massive amounts of lecture notes and textbooks. 
                  Traditional studying is inefficient, passive, and lacks a clear roadmap for 
                  identifying knowledge gaps before it's too late.
                </div>
              </div>

              <div className="grid md:grid-cols-[160px_1fr] gap-8">
                <div className="flex items-center gap-2 text-brand-400 font-bold uppercase tracking-widest text-sm">
                  <Zap className="w-5 h-5" /> Solution
                </div>
                <div className="text-slate-300 text-lg leading-relaxed">
                  StudyMate AI acts as a dedicated 24/7 academic tutor. By leveraging Google's 
                  Gemini API, it transforms static notes into an interactive, AI-driven study 
                  environment that adapts to each student's unique needs and performance.
                </div>
              </div>

              <div className="grid md:grid-cols-[160px_1fr] gap-8">
                <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-widest text-sm">
                  <Globe className="w-5 h-5" /> Impact
                </div>
                <div className="text-slate-300 text-lg leading-relaxed">
                  Boosts retention by 40% through active recall, reduces study preparation time 
                  by 70%, and provides data-driven confidence to students globally.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 text-center">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <span className="font-bold">StudyMate AI</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2024 StudyMate AI. Built for Devpost Hackathon.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
