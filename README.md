# 🎮 EduQuest — Gamified Learning Platform

A beginner-friendly, game-style educational platform for rural students.
Built with React, Redux Toolkit, and plain Node.js (no Express!).

---

## 📁 Folder Structure

```
gamified-learning-platform/
├── backend/
│   ├── server.js          ← Main Node.js server (no Express!)
│   ├── package.json
│   └── data/
│       ├── users.json     ← Stores registered users
│       ├── lessons.json   ← Lesson content for all subjects
│       ├── quizzes.json   ← Quiz questions and answers
│       └── progress.json  ← Points, levels, badges per user
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js         ← Root component (shows Auth or Dashboard)
        ├── App.css        ← All styles
        ├── index.js       ← Entry point (wraps App with Redux Provider)
        ├── pages/
        │   ├── AuthPage.js    ← Login and Register forms
        │   └── Dashboard.js   ← Game menu with 3 buttons
        ├── components/
        │   ├── GamificationSection.js ← Points, levels, badges
        │   ├── SubjectsSection.js     ← Subjects and lessons
        │   └── QuizSection.js         ← Quiz taking and results
        └── redux/
            ├── store.js         ← Combines all slices
            ├── authSlice.js     ← Login / Register / Logout
            ├── lessonSlice.js   ← Fetch & complete lessons
            ├── quizSlice.js     ← Fetch & submit quizzes
            └── progressSlice.js ← Points, levels, badges
```

---

## 🚀 How to Run the Project

### Step 1 — Start the Backend

Open a terminal and run:

```bash
cd gamified-learning-platform/backend
node server.js
```

You should see:
```
✅ Server is running at http://localhost:5000
```

### Step 2 — Start the Frontend

Open a **second terminal** and run:

```bash
cd gamified-learning-platform/frontend
npm install
npm start
```

The browser will open at **http://localhost:3000**

---

## 🔑 Demo Login

Use this account to test the app immediately:
- **Username:** `student1`
- **Password:** `pass123`

Or click **Register** to create a new account!

---

## 🎮 How to Use the App

1. **Login or Register** on the Auth page
2. You'll see the **Dashboard** with 3 big game buttons:
   - 🏆 **Gamification** — See your points, level, progress bar, and badges
   - 📚 **Subjects** — Browse English, Math, Science, Local Language
   - ❓ **Quizzes** — Take Vocabulary, Grammar, and Math quizzes
3. Click any subject → see its lessons → click **Start Lesson** → read content → click **Mark as Complete** to earn points!
4. Take quizzes to earn more points and level up!

---

## 🌐 Backend API Routes

| Method | Route             | What it does                      |
|--------|-------------------|-----------------------------------|
| POST   | /register         | Create a new user account         |
| POST   | /login            | Login with username + password    |
| GET    | /subjects         | Get all subject names              |
| GET    | /lessons          | Get all lessons                   |
| GET    | /lessons?subject= | Get lessons filtered by subject   |
| GET    | /quizzes          | Get all quizzes with questions     |
| POST   | /submit-quiz      | Submit answers, get score         |
| GET    | /progress?userId= | Get points/level for a user       |
| POST   | /complete-lesson  | Mark lesson done, earn points     |

---

## 🧠 Redux State Structure

```
store
├── auth
│   ├── user         { id, username }
│   ├── loading      true/false
│   └── error        string
├── lessons
│   ├── list         [ ...lessons ]
│   ├── activeLesson { id, title, content, ... }
│   └── message      "Lesson complete! +10 points!"
├── quizzes
│   ├── list         [ ...quizzes ]
│   ├── activeQuiz   { id, questions, ... }
│   ├── answers      [ "answer1", "answer2", ... ]
│   └── result       { correct, total, pointsEarned }
└── progress
    ├── points           50
    ├── level            2
    ├── badges           ["Quiz Master Badge"]
    ├── completedLessons [1, 2, 3]
    └── completedQuizzes [1]
```

---

## 📚 Key Concepts to Learn from This Project

| Concept              | Where to find it                    |
|----------------------|-------------------------------------|
| React components     | All files in `pages/` and `components/` |
| useState hook        | AuthPage.js, SubjectsSection.js     |
| useEffect hook       | Dashboard.js, QuizSection.js        |
| Redux Toolkit slices | All files in `redux/`               |
| useSelector          | Any component that reads from store |
| useDispatch          | Any component that changes state    |
| Async actions        | createAsyncThunk in all slices      |
| REST API (Node)      | backend/server.js                   |
| JSON file storage    | backend/data/*.json                 |
| fetch() API          | All slice files calling the backend |

---

## 🛠️ Requirements

- Node.js v16 or higher
- npm v7 or higher

No database needed — data is stored in JSON files!
