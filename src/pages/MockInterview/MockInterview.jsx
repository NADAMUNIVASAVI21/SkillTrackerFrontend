
import { useState, useEffect } from "react";
import api from "../../api";
import "./MockInterview.css";

// Built-in fallback questions
const fallbackQuestions = {
  general: [
    "Tell me about yourself.",
    "What are your greatest strengths and weaknesses?",
    "Why should we hire you?",
    "Where do you see yourself in five years?",
    "Describe a challenge you faced and how you overcame it.",
    "How do you handle pressure and deadlines?",
    "Why are you interested in this position?",
    "How do you handle working in a team?",
    "What motivates you to achieve your goals?",
    "Do you have any questions for us?"
  ],

  technical: [
    "Explain the difference between a stack and a queue.",
    "What is object-oriented programming?",
    "Explain the four pillars of OOP.",
    "What is the difference between SQL and NoSQL databases?",
    "What is an API and how does it work?",
    "Explain the difference between authentication and authorization.",
    "What is the difference between HTTP and HTTPS?",
    "What is the purpose of Git and GitHub?",
    "Explain the concept of REST APIs.",
    "What happens when you enter a URL in a browser?"
  ],

  hr: [
    "Tell me about yourself.",
    "Why do you want to join our company?",
    "What are your career goals?",
    "How do you handle conflicts with teammates?",
    "Are you comfortable working under pressure?",
    "What makes you different from other candidates?",
    "Describe your biggest achievement.",
    "How do you respond to constructive criticism?",
    "Are you willing to relocate?",
    "Why should we select you?"
  ]
};

function MockInterview() {
  const [category, setCategory] = useState("general");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [evaluations, setEvaluations] = useState({});
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("interview_answers");
    if (saved) {
      try {
        setAnswers(JSON.parse(saved));
      } catch {
        localStorage.removeItem("interview_answers");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "interview_answers",
      JSON.stringify(answers)
    );
  }, [answers]);

  const generateQuestions = async () => {
    setLoading(true);
    setUsingFallback(false);

    try {
      const response = await api.post("/mock/generate", {
        role: category
      });

      const qs = response.data?.questions;

      if (!Array.isArray(qs) || qs.filter(
        q => typeof q === "string" && q.trim() !== ""
      ).length === 0) {
        throw new Error("Invalid AI response");
      }

      setQuestions(
        qs.filter(q => typeof q === "string" && q.trim() !== "")
      );

    } catch (err) {
      console.error("AI question generation failed:", err);

      // Load built-in questions if AI fails
      setQuestions(fallbackQuestions[category]);
      setUsingFallback(true);

    } finally {
      setLoading(false);
      setEvaluations({});
    }
  };

  const handleAnswer = (q, text) => {
    setAnswers(prev => ({
      ...prev,
      [q]: text
    }));
  };

  const evaluateAnswer = async (question) => {
    try {
      const answer = answers[question];

      if (!answer || !answer.trim()) {
        return alert("Write an answer first!");
      }

      const response = await api.post("/mock/evaluate", {
        question,
        answer
      });

      setEvaluations(prev => ({
        ...prev,
        [question]: response.data.evaluation
      }));

    } catch (err) {
      console.error(err);
      alert("AI evaluation is currently unavailable. Please try again later.");
    }
  };

  const clearAll = () => {
    setAnswers({});
    setEvaluations({});
    setQuestions([]);
    setUsingFallback(false);
    localStorage.removeItem("interview_answers");
  };

  return (
    <div className="page-wrapper">
      <div className="mock-box">
        <h2>Mock Interview</h2>

        <select
          className="category-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="general">General</option>
          <option value="technical">Technical</option>
          <option value="hr">HR</option>
        </select>

        <button
          onClick={generateQuestions}
          disabled={loading}
        >
          {loading ? "Loading..." : "Generate Questions"}
        </button>

        {usingFallback && (
          <p className="fallback-message">
            AI service is currently unavailable.
            You're viewing our built-in interview questions instead.
          </p>
        )}

        {questions.length > 0 && (
          <div className="question-box">
            {questions.map((q) => (
              <div key={q} className="question-block">
                <p className="question">{q}</p>

                <textarea
                  value={answers[q] || ""}
                  onChange={(e) => handleAnswer(q, e.target.value)}
                  placeholder="Write your answer..."
                />

                <button
                  className="evaluate-btn"
                  onClick={() => evaluateAnswer(q)}
                >
                  Evaluate Answer
                </button>

                {evaluations[q] && (
                  <pre className="output-box">
                    {evaluations[q]}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}

        <button className="clear-btn" onClick={clearAll}>
          Clear All
        </button>
      </div>
    </div>
  );
}

export default MockInterview;
