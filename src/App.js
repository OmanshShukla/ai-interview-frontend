import React, { useState, useEffect } from "react";
import axios from "axios";

// 🔥 YOUR LIVE BACKEND URL
const API = "https://ai-interview-backend-6c9x.onrender.com";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));

  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const [time, setTime] = useState(60);

  const questions = [
    { category: "DBMS", question: "What is a database?" },
    { category: "OS", question: "What is deadlock?" },
    { category: "DSA", question: "What is a linked list?" },
    { category: "OOP", question: "What is encapsulation?" },
    { category: "HR", question: "Tell me about yourself" }
  ];

  const [currentQuestion, setCurrentQuestion] = useState(questions[0]);

  // 🔹 RANDOM QUESTION
  const getRandomQuestion = () => {
    const random = questions[Math.floor(Math.random() * questions.length)];
    setCurrentQuestion(random);
    setResult(null);
    setAnswer("");
    setTime(60);
  };

  // 🔹 REGISTER
  const register = async () => {
    try {
      await axios.post(`${API}/register`, { email, password });
      alert("Registered successfully!");
    } catch (e) {
      alert(e.response?.data?.error || "Register failed");
    }
  };

  // 🔹 LOGIN
  const login = async () => {
    try {
      const res = await axios.post(`${API}/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setIsLoggedIn(true);
      alert("Login successful");
    } catch (e) {
      alert(e.response?.data?.error || "Login failed");
    }
  };

  // 🔹 LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setIsLoggedIn(false);
    setHistory([]);
    setResult(null);
  };

  // 🔹 FETCH HISTORY
  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API}/history`, {
        headers: { Authorization: token }
      });
      setHistory(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (token) fetchHistory();
  }, [token]);

  // ⏱ TIMER
  useEffect(() => {
    if (!isLoggedIn) return;

    if (time === 0) {
      submitAnswer();
      return;
    }

    const timer = setTimeout(() => {
      setTime(time - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [time, isLoggedIn]);

  // 🔹 SUBMIT ANSWER
  const submitAnswer = async () => {
    if (!answer.trim()) {
      alert("Enter answer");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/evaluate`,
        {
          question: currentQuestion.question,
          answer: answer
        },
        {
          headers: { Authorization: token }
        }
      );

      setResult(response.data.data);
      fetchHistory();
      getRandomQuestion();
      setTime(60);

    } catch (error) {
      console.error(error);
      alert("Error connecting to server");
    }

    setLoading(false);
  };

  return (
    <div style={{ background: "#f4f6f8", minHeight: "100vh", padding: "20px" }}>
      
      <h1 style={{ textAlign: "center" }}>🎯 AI Interview Simulator</h1>

      {/* LOGIN */}
      {!isLoggedIn && (
        <div style={{
          background: "#fff",
          padding: "20px",
          borderRadius: "10px",
          maxWidth: "400px",
          margin: "20px auto",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
        }}>
          <h2>Login / Register</h2>

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          />

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
          />

          <button onClick={login} style={{ marginRight: "10px" }}>
            Login
          </button>

          <button onClick={register}>
            Register
          </button>
        </div>
      )}

      {/* MAIN APP */}
      {isLoggedIn && (
        <div>

          <button onClick={logout} style={{ float: "right" }}>
            Logout
          </button>

          {/* QUESTION */}
          <div style={{
            background: "#fff",
            padding: "20px",
            borderRadius: "10px",
            maxWidth: "600px",
            margin: "20px auto",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
          }}>
            <h3 style={{ color: time < 10 ? "red" : "green" }}>
              ⏱ Time Left: {time}s
            </h3>

            <h3>Category: {currentQuestion.category}</h3>
            <h2>{currentQuestion.question}</h2>

            <textarea
              rows="5"
              style={{ width: "100%", padding: "10px" }}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />

            <br /><br />

            <button onClick={submitAnswer}>Submit</button>

            <button onClick={getRandomQuestion} style={{ marginLeft: "10px" }}>
              Next
            </button>

            {loading && <p>⏳ Evaluating...</p>}
          </div>

          {/* RESULT */}
          {result && (
            <div style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "10px",
              maxWidth: "600px",
              margin: "20px auto",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
            }}>
              <h2>📊 Result</h2>
              <p><b>Score:</b> {result.score}/10</p>
              <p><b>Feedback:</b> {result.feedback}</p>
            </div>
          )}

          {/* HISTORY */}
          <div style={{ maxWidth: "600px", margin: "auto" }}>
            <h2>📜 History</h2>

            {history.map((item, index) => (
              <div key={index} style={{
                background: "#fff",
                padding: "15px",
                margin: "10px 0",
                borderRadius: "8px"
              }}>
                <p><b>Q:</b> {item.question}</p>
                <p><b>A:</b> {item.answer}</p>
                <p><b>Score:</b> {item.score}</p>
                <p><b>Feedback:</b> {item.feedback}</p>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
}

export default App;