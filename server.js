// ============================================
// server.js - Main Backend Server
// Uses Node's built-in 'http' module (no Express!)
// ============================================

const http = require("http");
const fs = require("fs");
const path = require("path");

// Port the server listens on
const PORT = 5000;

// ---- Helper: Read a JSON file ----
function readJSON(filename) {
  const filePath = path.join(__dirname, "data", filename);
  const content = fs.readFileSync(filePath, "utf8");
  return JSON.parse(content);
}

// ---- Helper: Write to a JSON file ----
function writeJSON(filename, data) {
  const filePath = path.join(__dirname, "data", filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ---- Helper: Read request body ----
function getBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve({});
      }
    });
  });
}

// ---- Helper: Send JSON response ----
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    // Allow frontend (React) to connect to this server
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

// ============================================
// Main Server - handles all requests
// ============================================
const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  // Handle browser pre-flight CORS requests
  if (method === "OPTIONS") //OPTIONS is an HTTP request method used by browsers to check permissions before sending the real request.
    {
    sendJSON(res, 200, {});
    return;
  }

  // ---- POST /register ----
  // Creates a new user account
  if (method === "POST" && url === "/register") {
    const body = await getBody(req);
    const users = readJSON("users.json");

    // Check if username already taken
    const exists = users.find((u) => u.username === body.username);
    if (exists) {
      sendJSON(res, 400, { error: "Username already taken!" });
      return;
    }

    // Create new user object
    const newUser = {
      id: users.length + 1,
      username: body.username,
      password: body.password,
      email: body.email || "",
    };

    // Save to users.json
    users.push(newUser);
    writeJSON("users.json", users);

    // Also create a progress entry for this user
    const progress = readJSON("progress.json");
    progress.push({
      userId: newUser.id,
      points: 0,
      level: 1,
      badges: [],
      completedLessons: [],
      completedQuizzes: [],
    });
    writeJSON("progress.json", progress);

    sendJSON(res, 201, { message: "Registered successfully!", user: { id: newUser.id, username: newUser.username } });
    return;
  }

  // ---- POST /login ----
  // Checks username and password
  if (method === "POST" && url === "/login") {
    const body = await getBody(req);
    const users = readJSON("users.json");

    // Find user with matching username + password
    const user = users.find(
      (u) => u.username === body.username && u.password === body.password
    );

    if (!user) {
      sendJSON(res, 401, { error: "Wrong username or password!" });
      return;
    }

    sendJSON(res, 200, {
      message: "Login successful!",
      user: { id: user.id, username: user.username },
    });
    return;
  }

  // ---- GET /subjects ----
  // Returns list of unique subjects from lessons
  if (method === "GET" && url === "/subjects") {
    const lessons = readJSON("lessons.json");

    // Get unique subject names
    const subjects = [...new Set(lessons.map((l) => l.subject))];

    // Build subject cards with description
    const subjectData = {
      English:    { description: "Learn vocabulary, grammar, and reading skills", emoji: "📚" },
      Mathematics:{ description: "Master numbers, addition, subtraction and more", emoji: "🔢" },
      Science:    { description: "Explore plants, water, animals and the world", emoji: "🔬" },
      "Local Language": { description: "Learn words and counting in your language", emoji: "🗣️" },
    };

    const result = subjects.map((s) => ({
      name: s,
      description: subjectData[s]?.description || "Explore this subject",
      emoji: subjectData[s]?.emoji || "📖",
    }));

    sendJSON(res, 200, result);
    return;
  }

  // ---- GET /lessons ----
  // Returns all lessons (optionally filter by subject)
  if (method === "GET" && url.startsWith("/lessons")) {
    const lessons = readJSON("lessons.json");

    // Check if subject filter is in query: /lessons?subject=English
    const urlObj = new URL(url, `http://localhost:${PORT}`);
    const subject = urlObj.searchParams.get("subject");

    if (subject) {
      const filtered = lessons.filter((l) => l.subject === subject);
      sendJSON(res, 200, filtered);
    } else {
      sendJSON(res, 200, lessons);
    }
    return;
  }

  // ---- GET /quizzes ----
  // Returns all quizzes
  if (method === "GET" && url === "/quizzes") {
    const quizzes = readJSON("quizzes.json");
    sendJSON(res, 200, quizzes);
    return;
  }

  // ---- POST /submit-quiz ----
  // Checks quiz answers and awards points
  if (method === "POST" && url === "/submit-quiz") {
    const body = await getBody(req);
    // body = { userId, quizId, answers: ["answer1", "answer2", ...] }

    const quizzes = readJSON("quizzes.json");
    const progress = readJSON("progress.json");

    // Find the quiz
    const quiz = quizzes.find((q) => q.id === body.quizId);
    if (!quiz) {
      sendJSON(res, 404, { error: "Quiz not found" });
      return;
    }

    // Check answers and count correct ones
    let correct = 0;
    quiz.questions.forEach((q, index) => {
      if (body.answers[index] === q.answer) correct++;
    });

    const pointsEarned = correct * 10; // 10 points per correct answer

    // Update user progress
    const userProgress = progress.find((p) => p.userId === body.userId);
    if (userProgress) {
      userProgress.points += pointsEarned;

      // Level up every 50 points
      userProgress.level = Math.floor(userProgress.points / 50) + 1;

      // Add badge if quiz not already completed
      if (!userProgress.completedQuizzes.includes(body.quizId)) {
        userProgress.completedQuizzes.push(body.quizId);
        // Award a badge for completing a quiz
        userProgress.badges.push(`${quiz.type} Badge`);
      }

      writeJSON("progress.json", progress);
    }

    sendJSON(res, 200, {
      correct,
      total: quiz.questions.length,
      pointsEarned,
      message: `You got ${correct} out of ${quiz.questions.length} correct! +${pointsEarned} points!`,
    });
    return;
  }

  // ---- GET /progress ----
  // Returns progress for a user: /progress?userId=1
  if (method === "GET" && url.startsWith("/progress")) {
    const urlObj = new URL(url, `http://localhost:${PORT}`);
    const userId = parseInt(urlObj.searchParams.get("userId"));

    const progress = readJSON("progress.json");
    const userProgress = progress.find((p) => p.userId === userId);

    if (!userProgress) {
      sendJSON(res, 404, { error: "Progress not found" });
      return;
    }

    sendJSON(res, 200, userProgress);
    return;
  }

  // ---- POST /complete-lesson ----
  // Awards points when a lesson is completed
  if (method === "POST" && url === "/complete-lesson") {
    const body = await getBody(req);
    const lessons = readJSON("lessons.json");
    const progress = readJSON("progress.json");

    const lesson = lessons.find((l) => l.id === body.lessonId);
    if (!lesson) {
      sendJSON(res, 404, { error: "Lesson not found" });
      return;
    }

    const userProgress = progress.find((p) => p.userId === body.userId);
    if (userProgress) {
      // Only award points once per lesson
      if (!userProgress.completedLessons.includes(body.lessonId)) {
        userProgress.points += lesson.points;
        userProgress.level = Math.floor(userProgress.points / 50) + 1;
        userProgress.completedLessons.push(body.lessonId);
        writeJSON("progress.json", progress);
      }
    }

    sendJSON(res, 200, {
      message: `Lesson complete! +${lesson.points} points!`,
      pointsEarned: lesson.points,
    });
    return;
  }

  // ---- 404 for unknown routes ----
  sendJSON(res, 404, { error: "Route not found" });
});

// Start the server
server.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
  console.log("Available routes:");
  console.log("  POST /register");
  console.log("  POST /login");
  console.log("  GET  /subjects");
  console.log("  GET  /lessons");
  console.log("  GET  /quizzes");
  console.log("  POST /submit-quiz");
  console.log("  GET  /progress?userId=1");
  console.log("  POST /complete-lesson");
});
