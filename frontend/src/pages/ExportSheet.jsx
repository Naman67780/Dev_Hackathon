import { useState, useEffect } from 'react';
import { 
  Download, Copy, FileText, FileJson, 
  CheckCircle2, AlertCircle, Share2, Printer, 
  Loader2, File as FileIcon, Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';

const ExportSheet = () => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Attempt to load the most recent session or summary
    const savedSessions = JSON.parse(localStorage.getItem('savedSessions') || '[]');
    const savedSummaries = JSON.parse(localStorage.getItem('savedSummaries') || '[]');
    const studyPlan = JSON.parse(localStorage.getItem('currentStudyPlan') || '[]');
    const quizHistory = JSON.parse(localStorage.getItem('quizHistory') || '[]');

    if (savedSessions.length > 0) {
      const latest = savedSessions[0];
      const summary = savedSummaries.find(s => s.topic === latest.topic) || savedSummaries[0];
      const quiz = quizHistory.find(q => q.topic === latest.topic) || quizHistory[0];

      setSession({
        subject: latest.subject,
        topic: latest.topic,
        summary: summary,
        quiz: quiz,
        plan: studyPlan,
        date: latest.date
      });
    }
  }, []);

  const generateReportText = () => {
    if (!session) return '';
    const { subject, topic, summary, quiz, plan } = session;
    
    let text = `STUDYMATE AI - REVISION SHEET\n`;
    text += `====================================\n`;
    text += `SUBJECT: ${subject}\n`;
    text += `TOPIC: ${topic}\n`;
    text += `DATE: ${new Date().toLocaleDateString()}\n\n`;

    if (summary) {
      text += `--- CONCEPT SUMMARY ---\n${summary.explanation}\n\n`;
      text += `--- KEY POINTS ---\n${summary.keyPoints?.map(p => `- ${p}`).join('\n')}\n\n`;
      text += `--- FORMULAS & DEFINITIONS ---\n${summary.formulas?.map(f => `- ${f}`).join('\n')}\n\n`;
    }

    if (quiz && quiz.answers) {
      text += `--- PRACTICE MCQS ---\n`;
      quiz.answers.forEach((q, i) => {
        text += `${i+1}. ${q.question}\n   Correct: ${q.correct}\n\n`;
      });
    }

    if (plan && plan.length > 0) {
      text += `--- STUDY ROADMAP ---\n`;
      plan.forEach(day => {
        text += `Day ${day.day} (${day.date}): ${day.focus || day.topics?.join(', ')}\n`;
      });
    }

    text += `\n--- REVISION CHECKLIST ---\n`;
    text += `[ ] Review key definitions\n[ ] Memorize formulas\n[ ] Practice real-world examples\n[ ] Take a mock quiz\n[ ] Review weak areas\n`;

    return text;
  };

  const handleCopy = () => {
    const text = generateReportText();
    if (!text) { toast.error("No data to copy."); return; }
    navigator.clipboard.writeText(text);
    toast.success("Revision sheet copied to clipboard!");
  };

  const handleDownloadTxt = () => {
    const text = generateReportText();
    if (!text) { toast.error("No data to download."); return; }
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StudyMate_Revision_${session.topic.replace(/\s+/g, '_')}.txt`;
    a.click();
    toast.success("Text file downloaded!");
  };

  const handleDownloadPdf = () => {
    if (!session) { toast.error("No data to export."); return; }
    setLoading(true);
    try {
      const doc = new jsPDF();
      const margin = 20;
      let y = 20;

      const addText = (text, size = 12, style = 'normal', color = '#000000') => {
        doc.setFontSize(size);
        doc.setFont('helvetica', style);
        doc.setTextColor(color);
        const splitText = doc.splitTextToSize(text, 170);
        doc.text(splitText, margin, y);
        y += (splitText.length * (size/2)) + 5;
        if (y > 270) { doc.addPage(); y = 20; }
      };

      // Header
      doc.setFillColor(16, 185, 129); // Emerald
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor('#ffffff');
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text("StudyMate AI Revision Sheet", margin, 25);
      y = 50;

      addText(`Subject: ${session.subject}`, 14, 'bold', '#1f2937');
      addText(`Topic: ${session.topic}`, 14, 'bold', '#1f2937');
      addText(`Generated on: ${new Date().toLocaleDateString()}`, 10, 'normal', '#6b7280');
      y += 5;

      if (session.summary) {
        addText("Summary", 16, 'bold', '#10b981');
        addText(session.summary.explanation, 11);
        
        addText("Key Points", 14, 'bold', '#10b981');
        session.summary.keyPoints?.forEach(p => addText(`• ${p}`, 10));
        
        addText("Formulas & Definitions", 14, 'bold', '#10b981');
        session.summary.formulas?.forEach(f => addText(`- ${f}`, 10));
      }

      if (session.quiz) {
        addText("Practice Questions", 16, 'bold', '#10b981');
        session.quiz.answers?.slice(0, 5).forEach((q, i) => {
          addText(`${i+1}. ${q.question}`, 10, 'bold');
          addText(`   Correct Answer: ${q.correct}`, 10, 'normal', '#059669');
        });
      }

      doc.save(`Revision_${session.topic.replace(/\s+/g, '_')}.pdf`);
      toast.success("PDF Revision Sheet Generated!");
    } catch (err) {
      toast.error("Failed to generate PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30">
          <Download className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">Export Revision Sheet</h1>
          <p className="text-slate-400 mt-1">Package your study session for offline review</p>
        </div>
      </div>

      {!session ? (
        <div className="glass rounded-[2.5rem] p-12 text-center space-y-4">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileIcon className="w-10 h-10 text-slate-700" />
          </div>
          <h2 className="text-2xl font-bold text-white">No Data Found</h2>
          <p className="text-slate-500 max-w-sm mx-auto">Generate some study material first to see it here for export.</p>
          <button onClick={() => window.location.href='/dashboard'} className="btn-primary mt-4">
            Go to Dashboard
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Preview Column */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-[2rem] p-8 space-y-8">
              <div className="flex items-center justify-between border-b border-white/5 pb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white">{session.topic}</h3>
                  <p className="text-slate-500 text-sm">{session.subject} • {session.date}</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs font-bold uppercase">
                  Ready to Export
                </div>
              </div>

              <div className="space-y-6 max-h-[500px] overflow-y-auto pr-4 custom-scrollbar">
                <section className="space-y-3">
                  <h4 className="text-emerald-400 font-bold uppercase tracking-widest text-[10px]">Summary Preview</h4>
                  <p className="text-slate-400 text-sm leading-relaxed">{session.summary?.explanation}</p>
                </section>

                <section className="space-y-3">
                  <h4 className="text-blue-400 font-bold uppercase tracking-widest text-[10px]">Key Content</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <p className="text-white font-bold text-lg">{session.summary?.keyPoints?.length || 0}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Key Points</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <p className="text-white font-bold text-lg">{session.quiz?.answers?.length || 0}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold">Questions</p>
                    </div>
                  </div>
                </section>

                <section className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                  <h4 className="text-white font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Revision Checklist
                  </h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {["Core Definitions", "Key Formulas", "Example Problems", "Mock Quiz", "Weak Topics", "Final Review"].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-slate-500 text-xs">
                        <div className="w-4 h-4 rounded border border-white/10 flex-shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </motion.div>
          </div>

          {/* Action Column */}
          <div className="space-y-6">
            <div className="glass rounded-3xl p-8 space-y-6 sticky top-8">
              <h3 className="text-white font-bold flex items-center gap-2">
                <Share2 className="w-5 h-5 text-emerald-400" /> Export Options
              </h3>
              
              <div className="space-y-3">
                <button 
                  onClick={handleCopy}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <Copy className="w-5 h-5 text-blue-400" />
                    <span className="text-sm font-medium">Copy as Text</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-700 group-hover:translate-x-1 transition-transform" />
                </button>

                <button 
                  onClick={handleDownloadTxt}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-medium">Download .TXT</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-700 group-hover:translate-x-1 transition-transform" />
                </button>

                <button 
                  onClick={handleDownloadPdf}
                  disabled={loading}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Printer className="w-5 h-5" />}
                    <span className="text-sm font-medium">Export PDF</span>
                  </div>
                  <Sparkles className="w-4 h-4 text-emerald-500/40" />
                </button>
              </div>

              <div className="pt-6 border-t border-white/5">
                <div className="flex items-start gap-3 p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                  <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-blue-300 leading-relaxed">
                    PDF reports include your full summary, formulas, and a curated selection of practice questions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportSheet;
