
import { useState, useEffect } from "react";
import api from "../../api";
import "./AIBot.css";

// Built-in fallback roadmap generator
const generateFallbackRoadmap = (goal) => {
  const normalizedGoal = goal.toLowerCase();

  let roadmap;

  if (
    normalizedGoal.includes("data scientist") ||
    normalizedGoal.includes("data science")
  ) {
    roadmap = `
CAREER ROADMAP: DATA SCIENTIST

PHASE 1: Programming Fundamentals (Weeks 1-3)
- Learn Python fundamentals.
- Understand functions, loops and OOP.
- Practice problem-solving.

PHASE 2: Data Analysis (Weeks 4-6)
- Learn NumPy and Pandas.
- Learn Matplotlib and Seaborn.
- Practice data cleaning and visualization.

PHASE 3: Mathematics and Statistics (Weeks 7-9)
- Learn probability and statistics.
- Understand linear algebra basics.
- Study distributions and hypothesis testing.

PHASE 4: Machine Learning (Weeks 10-14)
- Learn supervised and unsupervised learning.
- Study regression and classification.
- Practice using Scikit-learn.

PHASE 5: Projects (Weeks 15-18)
- Build a house price prediction project.
- Build a customer segmentation project.
- Create an end-to-end ML project.

PHASE 6: Career Preparation
- Create a GitHub portfolio.
- Practice SQL and Python interviews.
- Prepare your resume.
- Apply for internships and entry-level roles.
`;
  } else if (
    normalizedGoal.includes("cyber") ||
    normalizedGoal.includes("security")
  ) {
    roadmap = `
CAREER ROADMAP: CYBERSECURITY

PHASE 1: IT Fundamentals (Weeks 1-3)
- Understand computer networks.
- Learn Linux and Windows basics.
- Study operating systems.

PHASE 2: Networking (Weeks 4-6)
- Learn TCP/IP, DNS and HTTP.
- Understand ports and protocols.
- Practice networking commands.

PHASE 3: Security Fundamentals (Weeks 7-9)
- Learn encryption and authentication.
- Understand common vulnerabilities.
- Study OWASP Top 10.

PHASE 4: Security Tools (Weeks 10-13)
- Practice Wireshark.
- Learn Nmap.
- Explore Burp Suite in legal labs.
- Practice on TryHackMe.

PHASE 5: Practical Projects (Weeks 14-17)
- Build a basic intrusion detection system.
- Create a log monitoring tool.
- Develop a security incident reporting system.

PHASE 6: Career Preparation
- Study Security+ topics.
- Build a cybersecurity portfolio.
- Practice technical interviews.
- Apply for cybersecurity internships.
`;
  } else if (
    normalizedGoal.includes("web developer") ||
    normalizedGoal.includes("web development")
  ) {
    roadmap = `
CAREER ROADMAP: WEB DEVELOPER

PHASE 1: Frontend Fundamentals (Weeks 1-3)
- Learn HTML and CSS.
- Learn JavaScript.
- Practice responsive web design.

PHASE 2: Frontend Development (Weeks 4-7)
- Learn React.
- Understand components and hooks.
- Learn state management.
- Practice API integration.

PHASE 3: Backend Development (Weeks 8-11)
- Learn Node.js and Express.
- Understand REST APIs.
- Learn authentication and authorization.

PHASE 4: Database Management (Weeks 12-14)
- Learn MongoDB and SQL.
- Practice CRUD operations.
- Understand database relationships.

PHASE 5: Full-Stack Projects (Weeks 15-18)
- Build a task management application.
- Build an authentication system.
- Deploy a complete MERN application.

PHASE 6: Career Preparation
- Build your portfolio.
- Practice JavaScript interviews.
- Learn Git and GitHub workflows.
- Apply for developer positions.
`;
  } else {
    roadmap = `
CAREER ROADMAP: ${goal.toUpperCase()}

PHASE 1: Research and Fundamentals (Weeks 1-3)
- Understand the fundamentals of ${goal}.
- Identify the essential skills required.
- Explore learning resources and documentation.

PHASE 2: Core Skills (Weeks 4-7)
- Study the important concepts.
- Follow structured tutorials.
- Practice regularly.
- Complete small exercises.

PHASE 3: Intermediate Learning (Weeks 8-11)
- Explore advanced concepts.
- Work with relevant tools and technologies.
- Solve practical problems.

PHASE 4: Practical Experience (Weeks 12-15)
- Build two or three projects related to ${goal}.
- Apply your theoretical knowledge.
- Document your work on GitHub.

PHASE 5: Portfolio Development (Weeks 16-18)
- Create a professional portfolio.
- Showcase your projects.
- Improve your resume.

PHASE 6: Career Preparation
- Research job requirements.
- Practice technical interviews.
- Apply for internships and entry-level positions.
`;
  }

  return roadmap.trim();
};

function AIBot() {
  const [goal, setGoal] = useState("");
  const [output, setOutput] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ai_history");

    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch {
        localStorage.removeItem("ai_history");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("ai_history", JSON.stringify(history));
  }, [history]);

  const generateRoadmap = async () => {
    if (!goal.trim() || loading) return;

    const currentGoal = goal.trim();

    setLoading(true);
    setUsingFallback(false);

    try {
      const response = await api.post("/ai-bot/generate", {
        goal: currentGoal
      });

      const roadmap = response.data?.output;

      if (typeof roadmap !== "string" || !roadmap.trim()) {
        throw new Error("Invalid AI response");
      }

      saveRoadmap(currentGoal, roadmap, false);

    } catch (err) {
      console.error("AI roadmap generation failed:", err);

      // Generate a built-in roadmap
      const fallbackRoadmap = generateFallbackRoadmap(currentGoal);

      saveRoadmap(currentGoal, fallbackRoadmap, true);

    } finally {
      setLoading(false);
    }
  };

  const saveRoadmap = (currentGoal, roadmap, fallback) => {
    setOutput(roadmap);
    setUsingFallback(fallback);

    setHistory(prev => [
      {
        id: Date.now(),
        goal: currentGoal,
        roadmap,
        fallback
      },
      ...prev
    ]);

    setGoal("");
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("ai_history");
  };

  return (
    <div className="page-wrapper">
      <div className="ai-box">
        <h2>AI Career Roadmap Bot</h2>

        <input
          type="text"
          placeholder="Enter your goal (e.g., Become a Data Scientist)"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="goal-input"
        />

        <button
          onClick={generateRoadmap}
          disabled={loading || !goal.trim()}
        >
          {loading ? "Generating..." : "Generate"}
        </button>

        {usingFallback && output && (
          <p className="fallback-message">
            AI service is currently unavailable.
            This roadmap was generated using built-in templates.
          </p>
        )}

        {output && (
          <pre className="output-box">{output}</pre>
        )}

        {history.length > 0 && (
          <div className="history-box">
            <h3>Previous Roadmaps</h3>

            {history.map((item) => (
              <div key={item.id} className="history-card">
                <strong>{item.goal}</strong>

                {item.fallback && (
                  <small className="fallback-label">
                    Built-in roadmap
                  </small>
                )}

                <pre>{item.roadmap}</pre>
              </div>
            ))}

            <button className="clear-btn" onClick={clearHistory}>
              Clear History
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AIBot;
