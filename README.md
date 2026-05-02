# 🚀 StudyMate AI

**Your Personal AI College Study Agent**

StudyMate AI is a premium, full-stack educational platform designed to transform messy lecture notes and PDFs into structured, high-retention study pipelines in seconds. Built for college students, it leverages the power of Google's Gemini API to automate the creation of summaries, quizzes, active recall flashcards, and personalized study roadmaps.

---

## ⚠️ The Problem
College students are overwhelmed by unstructured data. Between rapidly recorded lecture notes, massive PDFs, and textbook chapters, students spend up to 60% of their study time simply *organizing* and *formatting* their material rather than actually learning it. This leads to burnout, cramming, and poor retention.

## 💡 The Solution
StudyMate AI acts as a 24/7 personal tutor. Instead of manually organizing notes, a student simply pastes their text or uploads a `.pdf`/`.md`/`.txt` file. In a single click, StudyMate AI processes the content and generates an entire study ecosystem tailored exactly to that topic, complete with targeted revision guides and self-assessment tools.

---

## ✨ Key Features
- **Intelligent Summarization:** Extracts core concepts, key points, formulas, and common mistakes into a highly readable "Revision Sheet."
- **Interactive MCQ Quiz Engine:** Tests knowledge with real-time feedback, tracking correct/incorrect answers.
- **Weak Topic Analysis:** Automatically analyzes quiz mistakes to identify knowledge gaps, assigning priority levels and generating targeted "Fix My Weak Areas" mini-plans.
- **Active Recall Flashcards:** 3D animated flashcards that track your mastery ("I Know This" vs "Revise Again").
- **Smart Study Planner:** Generates a day-by-day study roadmap leading up to the exam date, prioritizing weak topics.
- **Smart File Parsing:** Built-in support for extracting text directly from PDFs, Markdown, and TXT files.
- **Export to PDF:** One-click generation of professional, printable PDF study guides.
- **Saved Sessions Library:** Automatically saves generated study pipelines to LocalStorage so you can seamlessly pick up where you left off.

---

## 🛠 Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, Lucide React
- **Backend:** Node.js, Express.js
- **AI Integration:** Google Gemini API (1.5 Flash)
- **PDF Extraction:** PDF.js (`pdfjs-dist`)
- **Document Export:** jsPDF

---

## 🧠 How Gemini AI is Used
StudyMate AI deeply integrates the **Gemini 1.5 Flash** model for its speed and context window capabilities:
1. **Summarization Agent:** Parses raw user notes to extract structured JSON containing simple explanations, formulas, real-life examples, and exam-focused notes.
2. **Assessment Agent:** Generates highly relevant, curriculum-aligned multiple-choice questions with detailed explanations.
3. **Active Recall Agent:** Formulates concise Q&A flashcards optimized for memory retention.
4. **Planning Agent:** Calculates the days remaining until an exam and creates a structured daily schedule, dynamically incorporating identified weak topics for extra review.
5. **Analytics Agent:** Cross-references quiz mistakes with the original curriculum to generate a "Knowledge Gap Deep-Dive."

---

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/studymate-ai.git
cd studymate-ai
```

### 2. Install Dependencies
This is a monorepo setup. You can install everything from the root directory:
```bash
npm run install:all
```
*(This installs root dependencies, frontend dependencies, and backend dependencies automatically).*

### 3. Environment Variables
Navigate to the `backend` folder and create a `.env` file:
```bash
cd backend
touch .env
```
Add your Gemini API key:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run the Application
From the **root directory** of the project, run:
```bash
npm run dev
```
This uses `concurrently` to launch both the backend server (`http://localhost:5000`) and the Vite frontend (`http://localhost:5173`) simultaneously.

---

## 🌍 Deployment

### Frontend (Vercel)
1. Push your code to GitHub.
2. Go to [Vercel](https://vercel.com/) and create a new project from your repository.
3. Set the **Framework Preset** to `Vite`.
4. Set the **Root Directory** to `frontend`.
5. In Environment Variables, add:
   - `VITE_API_BASE_URL` = `https://your-backend-url.onrender.com/api`
6. Deploy! (Routing is handled automatically via the included `vercel.json`).

### Backend (Render)
1. Go to [Render](https://render.com/) and create a new **Web Service**.
2. Connect your GitHub repository.
3. Set the **Root Directory** to `backend`.
4. Set the **Build Command** to `npm install`.
5. Set the **Start Command** to `npm start`.
6. In Environment Variables, add:
   - `GEMINI_API_KEY` = `your_gemini_key`
   - `CLIENT_URL` = `https://your-frontend-url.vercel.app` (Important for CORS)
7. Deploy!

---

## 🎬 Demo Workflow (Devpost Pitch)
If you are presenting this project, follow this 3-minute flow:
1. **Hook:** Land on the beautifully animated Landing Page. Click "Start Studying".
2. **Action:** On the Dashboard, click the **"Load Demo"** button (magic wand icon). This auto-fills the subject with "Mathematics 2" and inputs sample notes.
3. **Generate:** Click "Generate Study Material" and watch the AI workflow stepper orchestrate the creation of Summaries, Quizzes, Flashcards, and Plans.
4. **Analysis:** Navigate to the **MCQ Quiz**, purposely answer a few questions incorrectly, then visit **Weak Topics** to show how the AI diagnosed the exact gaps in your knowledge.
5. **Export:** Go to the **Export Sheet** page and click "Export PDF" to show the final offline deliverable.

---

## 🔮 Future Improvements
- **Cloud Database Integration:** Migrate from `LocalStorage` to MongoDB/Supabase for cross-device syncing.
- **User Authentication:** Add Clerk or Firebase Auth for secure user accounts.
- **Audio/Image Input:** Allow users to upload images of handwritten notes or record lectures directly for Gemini's multimodal analysis.
- **Spaced Repetition Algorithm:** Enhance the Flashcards module with a time-based Anki-style algorithm.

---

## 🏆 Devpost Submission
This project was built during a Devpost Hackathon. 
- **Status:** Complete & Ready for deployment
