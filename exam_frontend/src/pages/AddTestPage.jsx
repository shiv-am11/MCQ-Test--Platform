import React, { useState } from "react";
import axios from "axios";
import "./AddTestPage.css";

const AddTestPage = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([
    { text: "", option1: "", option2: "", option3: "", option4: "", correct_answer: 1 },
  ]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleQuestionChange = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { text: "", option1: "", option2: "", option3: "", option4: "", correct_answer: 1 },
    ]);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      alert("Please enter a test title.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const testRes = await axios.post("http://127.0.0.1:8000/api/tests/", {
        title,
        description,
      });

      const testId = testRes.data.id;

      for (const q of questions) {
        await axios.post("http://127.0.0.1:8000/api/questions/", {
          test: testId,
          text: q.text,
          option1: q.option1,
          option2: q.option2,
          option3: q.option3,
          option4: q.option4,
          correct_answer: q.correct_answer,
        });
      }

      setMessage("✅ Test and questions added successfully!");
      setTitle("");
      setDescription("");
      setQuestions([
        { text: "", option1: "", option2: "", option3: "", option4: "", correct_answer: 1 },
      ]);
    } catch (error) {
      console.error("Error adding test:", error);
      setMessage("❌ Failed to add test. Check console for details.");
    }

    setLoading(false);
  };

  return (
    <div className="add-test-container">
      <h1>Add New Test</h1>

      <div className="test-form">
        <input
          type="text"
          placeholder="Test Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Test Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <h3>Questions</h3>
        {questions.map((q, index) => (
          <div key={index} className="question-card">
            <p><strong>Question {index + 1}</strong></p>
            <input
              type="text"
              placeholder="Enter question text"
              value={q.text}
              onChange={(e) => handleQuestionChange(index, "text", e.target.value)}
            />
            {[1, 2, 3, 4].map((num) => (
              <input
                key={num}
                type="text"
                placeholder={`Option ${num}`}
                value={q[`option${num}`]}
                onChange={(e) => handleQuestionChange(index, `option${num}`, e.target.value)}
              />
            ))}
            <label>
              Correct Answer (1–4):{" "}
              <input
                type="number"
                min="1"
                max="4"
                value={q.correct_answer}
                onChange={(e) =>
                  handleQuestionChange(index, "correct_answer", parseInt(e.target.value))
                }
              />
            </label>
          </div>
        ))}

        <button className="btn add-btn" onClick={addQuestion}>
          ➕ Add Another Question
        </button>

        <button className="btn submit-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? "Saving..." : "✅ Save Test"}
        </button>

        {message && <p className="status-msg">{message}</p>}
      </div>
    </div>
  );
};

export default AddTestPage;
