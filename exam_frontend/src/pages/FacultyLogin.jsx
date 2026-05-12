import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./FacultyLogin.css"
import facBg from "../Images/bgImg.png"

const FacultyLogin = () => {
  const navigate = useNavigate();
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!employeeId || !password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/faculty-login/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ employee_id: employeeId, password }),
      });

      const data = await response.json();

      if (data.success) {
        setError("");
        alert(`Welcome, ${data.name}`);

        localStorage.setItem("isFacultyLoggedIn", "true");
        localStorage.setItem("facultyName", data.name);
        localStorage.setItem("facultyId", data.faculty_id); // ✅ Store ID for filtering tests

        navigate("/faculty-dashboard", { replace: true });
      } else {
        setError(data.message || "Invalid Employee ID or Password");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Try again later.");
    }
  };

  return (
    <div className="container-c" style={{backgroundImage: `url(${facBg})`, height: "750px",
        width: "100%",
        backgroundSize: "cover",
        backgroundPosition: "center",}}>
    <div className="login-container">
      <h2>Faculty Login</h2>
      <p className="text">Enter your credentials to access your account</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="login-form">
        <input
          type="text"
          placeholder="Employee ID"
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
      <p className="back-home" onClick={() => navigate("/")}>
        ← Back to Home
      </p>
    </div>
    </div>
  );
};

export default FacultyLogin;
