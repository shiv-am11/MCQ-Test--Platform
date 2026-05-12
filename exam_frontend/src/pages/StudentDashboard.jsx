import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./StudentDashboard.css";

const StudentDashboard = () => {
  const [tests, setTests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isStudentLoggedIn");
    if (!isLoggedIn) {
      navigate("/student-login");
      return;
    }

    axios
      .get("http://127.0.0.1:8000/api/available-tests/", {
        withCredentials: true,
      })
      .then((res) => setTests(res.data))
      .catch((err) => console.error(err));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("isStudentLoggedIn");
    navigate("/student-login");
  };

  return (
    <div className="dashboard-container">
      
      <div className="header-card">
      <div className="header-content">
        <div className="student-info">
          <div className="student-details">
            <h1>Shivam Pal</h1>
            <p>Shivam@gmail.com</p>
            <div className="badges">
              <span className="badge">Junior</span>
              <span className="badge">Computer Science</span>
              <span className="badge">GPA:"5.85"</span>
            </div>
          </div>
        </div>
         <button className="LogOut" onClick={handleLogout} >
          Logout
        </button>

      </div>
    </div>

      <div className="divider"></div>
      <div className="main-Container">
      <div className="Available-test">
      <h2 className="section-title">Available Tests</h2>
      <p className="card-description">Upcoming and available assessments</p>


      {tests.length === 0 ? (
        <p className="no-tests">No test available</p>
      ) : (
        <div className="test-grid">
          {tests.map((test, index) => (
            <div
              key={test.id}
              className="test-card"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <div>
                <h3 className="test-title">{test.title}</h3>
                <p className="test-desc">{test.description}</p>
              </div>

              <Link to={`/test/${test.id}`}>
                <button className="start-btn">Start Test</button>
              </Link>
            </div>
          ))}
        </div>
      )}
       </div>
       <div className="graphs-coming-soon">
        <div className="loader-bars">
    <div className="bar"></div>
    <div className="bar"></div>
    <div className="bar"></div>
    <div className="bar"></div>
  </div>

  <h3 className="coming-text">Graphs Coming Soon...</h3>
  <p className="coming-subtext">We are preparing visual analytics for you</p>
</div>
       </div>
       
    </div>
  );
};

export default StudentDashboard;

