import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./StudentLogin.css";
import myBg from "../Images/bgImg.png"

const StudentLogin = () => {
  const [enrollment, setEnrollment] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/student-login/", {
        enrollment,
        password,
      }, { withCredentials: true });

      if (response.data.success) {
        localStorage.setItem("isStudentLoggedIn", "true");
        localStorage.setItem("studentName", response.data.name);

        navigate("/student-dashboard");
      } else {
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Server error. Please try again.");
    }
  };

  return (
    <div className="background-c" style={{backgroundImage: `url(${myBg})`, height: "750px",
        width: "100%",
        backgroundSize: "cover",
        backgroundPosition: "center",}}>
    <div className="login-container">
      <h1>Student Login</h1>
      <p className="text">Enter your credentials to access your account</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleLogin} className="login-form">
        <input
          type="text"
          placeholder="Enrollment Number"
          value={enrollment}
          onChange={(e) => setEnrollment(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login</button>
      </form>
      <p className="back-home" onClick={()=> navigate("/")}>← Back to Home </p>
    </div>
    </div>
  );
};

export default StudentLogin;
