import { useState } from 'react';
import { BookOpen, Sparkles, Copy, Check } from 'lucide-react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export default function Notes() {
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!topic.trim() || !notes.trim()) {
      setError('Please fill in both the topic and your notes.');
      return;
    }
    setLoading(true);
    setError('');
    setSummary('');
    try {
      const { data } = await axios.post(`${API}/summarize`, { topic, notes });
      setSummary(data.data);
      // Save to localStorage
      const studied = JSON.parse(localStorage.getItem('topicsStudied') || '[]');
      if (!studied.includes(topic)) {
        localStorage.setItem('topicsStudied', JSON.stringify([...studied, topic]));
      }
      const savedNotes = JSON.parse(localStorage.getItem('savedNotes') || '[]');
      localStorage.setItem('savedNotes', JSON.stringify([
        { topic, notes, summary: data.data, date: new Date().toISOString() },
        ...savedNotes.slice(0, 9),
      ]));
    } catch (err) {
      setError('Failed to generate summary. Check your API key and backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="section-title">Notes & AI Summary</h1>
          <p className="section-sub">Paste your notes and get a structured summary powered by Gemini AI.</p>
        </div>
      </div>

      <div className="h-px bg-white/10 my-6" />

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <div>
            <label className="text-white/70 text-sm font-medium block mb-2">Topic / Subject *</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Photosynthesis, Newton's Laws..."
              value={topic}
              onChange={e => setTopic(e.target.value)}
            />
          </div>
          <div>
            <label className="text-white/70 text-sm font-medium block mb-2">Your Notes *</label>
            <textarea
              className="input-field"
              rows={12}
              placeholder="Paste your raw notes, textbook content, or topic details here..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            onClick={handleSummarize}
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <><span className="spinner w-4 h-4 border-2" /> Generating Summary...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate AI Summary</>
            )}
          </button>
        </div>

        {/* Output */}
        <div className="glass-card p-6 min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-bold text-base">AI Summary</h3>
            {summary && (
              <button onClick={handleCopy} className="btn-ghost flex items-center gap-1.5 text-xs py-1.5">
                {copied ? <><Check className="w-3.5 h-3.5" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
              </button>
            )}
          </div>
          {summary ? (
            <div className="flex-1 overflow-y-auto">
              <pre className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap font-sans">{summary}</pre>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
              <BookOpen className="w-12 h-12 text-white/15" />
              <p className="text-white/30 text-sm">Your AI summary will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
