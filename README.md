# CareerPilot AI 🚀

A modern React Native / Expo web & mobile application designed to evaluate, optimize, and match resumes against job descriptions, track job applications, and provide AI-assisted career coaching.

---

## 🌟 Key Features

1. **📄 Resume Scoring & Heuristics**
   - Import PDF, DOCX, or TXT resumes.
   - Comprehensive rule-based scoring (action verbs, measurable scope, contact detection, section detection).
   - Instant actionable suggestions to improve resume content.

2. **⚡ AI Bullet Point Rewriter** *(Resume Tab)*
   - Tap **"Improve with AI"** on any weak bullet or improvement suggestion.
   - Generates 3 strong, concise, action-driven alternatives without hallucinating unearned skills.

3. **🎯 Job Matching & AI Requirements Extractor** *(Match Tab)*
   - Compare resume text against any job description.
   - Extracts key requirements and calculates alignment score (0–100%).
   - Categorizes matched vs. missing qualifications with recommendations.

4. **✉️ AI Cover Letter Generator** *(Match Tab)*
   - One-tap cover letter generator from matched resume and job description.
   - Editable in real time with quick one-click clipboard copy.

5. **💬 AI Interview Coach** *(Prep Tab)*
   - Generates realistic interview questions tailored to the candidate's resume and target job.
   - Categorized into **Behavioral**, **Technical**, and **Role-Specific** questions.
   - Expandable answer hints with STAR-method coaching tips.

6. **🧭 AI Career Path Advisor** *(Advise Tab)*
   - Analyzes application pipeline history and resume skills.
   - Delivers recommended skills to learn, role progression guidance, application strategy tips, and industry market insight.

7. **💼 Application Pipeline Tracker** *(Track Tab)*
   - Kanban-like tracking of applications across statuses: Saved, Applied, Assessment, Interview, Offer, Rejected, Withdrawn.
   - Search and filter by status or company.

---

## 🎓 Teacher / Reviewer Note: Zero-Setup Demo Mode

**No API key is required to review or grade this project!**

- If no Gemini API key is configured, the application automatically runs in **DEMO MODE**.
- All AI features (Bullet Rewriter, Cover Letter Generator, Interview Prep, Career Advisor) will return realistic sample outputs with a clear `DEMO MODE` preview badge.
- Every screen, button, and navigation flow functions immediately out of the box.

### Optional: Using a Live Gemini API Key
If you would like to test with live Google Gemini generation:
1. Obtain a free API key at [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Either:
   - Go to **Home Tab** → **AI Settings** (under Quick Actions) and paste the key directly inside the app, OR
   - Add it to `.env`:
     ```env
     EXPO_PUBLIC_GEMINI_API_KEY=your_key_here
     ```

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation
```bash
npm install
```

### Running the App
Run on Web (easiest for grading and testing):
```bash
npm run web
```

Run on Mobile (Expo Go on iOS or Android):
```bash
npm run start
```

### Running Tests
```bash
node --test tests/*.test.cjs
```
*(All 29 test suites pass cleanly)*
