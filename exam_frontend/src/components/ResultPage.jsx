import trophy from "../Images/trophy.svg"
import { useNavigate, useLocation } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./ResultPage.css";

const ResultPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const { totalQuestions, correctAnswers, timeTaken } = state || {};

  const wrongAnswers = totalQuestions - correctAnswers;
  const scorePercent = ((correctAnswers / totalQuestions) * 100).toFixed(0);


  const getGrade = (score) => {
    if (score >= 90) return "A+";
    if (score >= 80) return "A";
    if (score >= 70) return "B";
    if (score >= 60) return "C";
    if (score >= 50) return "D";
    return "F";
  };

  const grade = getGrade(scorePercent);
  const pieData = [
    { name: "Correct", value: correctAnswers },
    { name: "Wrong", value: wrongAnswers },
  ];

  const COLORS = ["#4CAF50", "#FF5252"];

  const barData = [
    { name: "Answered", Correct: correctAnswers, Wrong: wrongAnswers },
  ];

  return (
    <div className="result-page">
      <div className="trophy-img"> <img src={trophy} /></div>
      <h1 className="title">Congratulations!</h1>
      <p className="subtitle">Your Test Results</p>

      <div className="grade-card">
        <h1 className="grade">{grade}</h1>
        <p className="score">Score: {scorePercent}%</p>

        <p className={`status ${scorePercent >= 40 ? "pass" : "fail"}`}>
          {scorePercent >= 40 ? "✓ Test Passed" : "✗ Test Failed"}
        </p>

        <p className="criteria">Passing criteria: 40%</p>
      </div>


      <div className="stats-row">
        <div className="stat-card total">
          <p className="stat-title">Total Questions</p>
          <h2 className="stat-number">{totalQuestions}</h2>
        </div>

        <div className="stat-card correct">
          <p className="stat-title">Correct Answers</p>
          <h2 className="stat-number">{correctAnswers}</h2>
        </div>

        <div className="stat-card wrong">
          <p className="stat-title">Wrong Answers</p>
          <h2 className="stat-number">{wrongAnswers}</h2>
        </div>
      </div>

      <div className="charts-row">
   
        <div className="chart-card">
          <h3>Answer Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Performance Metrics</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Correct" fill="#4CAF50" />
              <Bar dataKey="Wrong"  fill="#FF5252"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="button-row">
        <button className="btn-review" onClick={() => navigate("/")}>
          Home Page
        </button>

        <button className="btn-dashboard" onClick={() => navigate("/student-dashboard")}>
          Return to Student Dashboard
        </button>
      </div>
    </div>
  );
};

export default ResultPage;
