import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Notes from './pages/Notes';
import Quiz from './pages/Quiz';
import Flashcards from './pages/Flashcards';
import WeakTopics from './pages/WeakTopics';
import StudyPlan from './pages/StudyPlan';
import ExportSheet from './pages/ExportSheet';
import SavedSessions from './pages/SavedSessions';
import MainLayout from './layouts/MainLayout';

function App() {
  return (
    <BrowserRouter>
      <Toaster 
        position="top-right" 
        toastOptions={{ 
          duration: 4000,
          style: {
            background: 'rgba(30, 41, 59, 0.8)',
            backdropFilter: 'blur(12px)',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            fontSize: '14px',
            fontWeight: '500'
          }
        }} 
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/weak-topics" element={<WeakTopics />} />
          <Route path="/study-plan" element={<StudyPlan />} />
          <Route path="/saved-sessions" element={<SavedSessions />} />
          <Route path="/export" element={<ExportSheet />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
