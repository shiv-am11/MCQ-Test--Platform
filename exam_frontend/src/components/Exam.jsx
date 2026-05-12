import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Exam.css";

const ExamPage = () => {
  const { testId } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    axios
      .get(`http://127.0.0.1:8000/questions/test/${testId}/`)
      .then((res) => {
        setQuestions(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [testId]);

  const handleOptionChange = (questionId, optionIndex) => {
    setAnswers({ ...answers, [questionId]: optionIndex });
  };

  const handleSubmit = () => {
    let correctAnswers = 0;

    questions.forEach((q) => {
      if (answers[q.id] === q.correct_answer) {
        correctAnswers++;
      }
    });

    navigate("/result", {
      state: {
        totalQuestions: questions.length,
        correctAnswers,
      },
    });
  };

  if (loading) return <p>Loading...</p>;

  const q = questions[current];

  return (
    <div className="exam-container">
      <div className="exam-box">
        <h3 className="question-number">Question {current + 1} of {questions.length}</h3>

        <p className="question-text">{q.text}</p>

        <div className="options">
          {[q.option1, q.option2, q.option3, q.option4].map((op, i) => (
            <div
              key={i}
              className={`option-box ${
                answers[q.id] === i + 1 ? "selected" : ""
              }`}
              onClick={() => handleOptionChange(q.id, i + 1)}
            >
              {op}
            </div>
          ))}
        </div>

        <div className="pagination">
          <button
            className="nav-btn"
            disabled={current === 0}
            onClick={() => setCurrent(current - 1)}
          >
            Prev
          </button>

          {questions.map((_, i) => (
            <button
              key={i}
              className={`page-btn ${current === i ? "active" : ""}`}
              onClick={() => setCurrent(i)}
            >
              {i + 1}
            </button>
          ))}

          <button
            className="nav-btn"
            disabled={current === questions.length - 1}
            onClick={() => setCurrent(current + 1)}
          >
            Next
          </button>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          Submit
        </button>
      </div>

      <div className="score-circle">
        <div className="circle">
          {Object.keys(answers).length}/{questions.length}
        </div>
      </div>
    </div>
  );
};

export default ExamPage;

