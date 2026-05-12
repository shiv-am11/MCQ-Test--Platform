import React, { useState } from "react";
import axios from "axios";
import "./AddExam.css";

const AddExam = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([
    { text: "", option1: "", option2: "", option3: "", option4: "", correct_answer: "" },
  ]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { text: "", option1: "", option2: "", option3: "", option4: "", correct_answer: "" },
    ]);
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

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
          correct_answer: parseInt(q.correct_answer), 
        });
      }

      alert("✅ Exam and questions added successfully!");
      setTitle("");
      setDescription("");
      setQuestions([
        { text: "", option1: "", option2: "", option3: "", option4: "", correct_answer: "" },
      ]);
    } catch (error) {
      console.error(error);
      alert("❌ Failed to add exam");
    }
  };

  return (
    <div className="bg-color">
    <div className="add-exam-container">
      <h2>Add New Exam</h2>
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Exam Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="input-group">
          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <h3>Questions</h3>
        {questions.map((q, index) => (
          <div key={index} className="question-card">
            <label>Question {index + 1}</label>
            <input className="Enter-q-text"
              type="text"
              placeholder="Enter question text"
              value={q.text}
              onChange={(e) => handleQuestionChange(index, "text", e.target.value)}
              required
            />

            {[1, 2, 3, 4].map((num) => (
              <input className="options"
                key={num}
                type="text"
                placeholder={`Option ${num}`}
                value={q[`option${num}`]}
                onChange={(e) =>
                  handleQuestionChange(index, `option${num}`, e.target.value)
                }
                required
              />
            ))}

            <label>Correct Answer (1–4)</label>
            <input className="correct-bar"
              type="number"
              min="1"
              max="4"
              value={q.correct_answer}
              onChange={(e) =>
                handleQuestionChange(index, "correct_answer", e.target.value)
              }
              required
            />
          </div>
        ))}

        <button type="button" className="add-btn" onClick={addQuestion}>
         Add Question
        </button>
        <button type="submit" className="submit-btn">
        Submit Questions
        </button>
      </form>
    </div>
    </div>
  );
};

export default AddExam;
