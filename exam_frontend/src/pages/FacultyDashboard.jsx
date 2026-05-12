import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./FacultyDashboard.css";

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);

 
  const [showUploadModal, setShowUploadModal] = useState(false);


  const [existingTestId, setExistingTestId] = useState(null);
  const [existingFile, setExistingFile] = useState(null);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newFile, setNewFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const facultyName = localStorage.getItem("facultyName") || "Faculty";
  const facultyId = localStorage.getItem("facultyId");

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isFacultyLoggedIn");
    if (!isLoggedIn) {
      navigate("/faculty-login", { replace: true });
    } else if (facultyId) {
      fetchTests(facultyId);
    }
  }, [navigate, facultyId]);

  const fetchTests = async (facultyId) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/tests/?faculty=${facultyId}`
      );
      setTests(res.data);
    } catch (err) {
      console.error("Error fetching tests:", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/faculty-login", { replace: true });
  };
  const uploadToExistingTest = async () => {
    if (!existingTestId || !existingFile) {
      setMessage("Please select a test and file!");
      return;
    }

    let formData = new FormData();
    formData.append("file", existingFile);
    formData.append("test_id", existingTestId);

    try {
      setLoading(true);
      setMessage("");

      await axios.post("http://127.0.0.1:8000/api/upload-mcq/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("Questions added to existing test successfully!");
      setExistingFile(null);
      setExistingTestId(null);
      fetchTests(facultyId);
    } catch (err) {
      console.error(err);
      setMessage("Error uploading file to existing test.");
    } finally {
      setLoading(false);
    }
  };
  const uploadNewTest = async () => {
    if (!newTitle || !newFile) {
      setMessage("Please enter title and upload a file!");
      return;
    }

    let formData = new FormData();
    formData.append("file", newFile);
    formData.append("title", newTitle);
    formData.append("description", newDesc);
    formData.append("faculty_id", facultyId);

    try {
      setLoading(true);
      setMessage("");

      await axios.post(
        "http://127.0.0.1:8000/api/upload-mcq-create-test/",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setMessage("New test created and questions added successfully!");

      setNewTitle("");
      setNewDesc("");
      setNewFile(null);

      fetchTests(facultyId);
    } catch (err) {
      console.error(err);
      setMessage("Error creating new test with uploaded MCQs.");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="dashboard-container">

    <header className="top-header">
      <div className="logo">
        <h1>MCQ Test Platform</h1>
        <span className="sub">Faculty Dashboard</span>
      </div>

      <div className="header-actions">
        <button className="logOut" onClick={handleLogout}>Log Out</button>
      </div>
    </header>

    <div className="stats-section">
      <div className="stat-card">
        <p>Total Tests</p>
        <h2>{tests.length}</h2>
        <span>All exams created</span>
      </div>

      <div className="stat-card">
        <p>Ongoing Tests</p>
        <h2>{tests.filter(t => t.status === "ongoing").length}</h2>
        <span>Currently active</span>
      </div>

      <div className="stat-card">
        <p>Listed Tests</p>
        <h2>{tests.filter(t => t.status === "listed").length}</h2>
        <span>Ready to start</span>
      </div>
    </div>

    <div className="action-buttons">
      <button className="primary" onClick={() => navigate("/add-exam")}>
        + Create Exam
      </button>

      <button className="secondary" onClick={() => setShowUploadModal(true)}>
        ⬆ Upload MCQ File
      </button>

      <button className="secondary" onClick={() => navigate("/results")}>
        📊 Results
      </button>
    </div>

    <div className="tabs">
      <button className="tab active">All ({tests.length})</button>
      <button className="tab">Ongoing</button>
      <button className="tab">Listed</button>
    </div>

    <div className="test-list">
      {tests.map((test) => (
        <div className="test-card" key={test.id}>

          <h3>{test.title}</h3>

          <span className={`status ${test.status}`}>
            {test.status === "ongoing" ? "● Ongoing" : "🕒 Listed"}
          </span>

          <div className="detail-row">
            <p>👥 Students: {test.students_count || 0}</p>
            <p>📄 Questions: {test.questions_count || 0}</p>
          </div>

          <p className="time">
            🕘 {test.datetime || "Today, 2:00 PM"}
          </p>

          <div className="button-row">
            <button className="view-btn">View</button>
            <button className="delete-btn">Delete</button>
          </div>
        </div>
      ))}
    </div>

    {showUploadModal && (
      <div className="modal-overlay">
        <div className="modal-box">

          <h2>Upload MCQ File</h2>

          <div className="modal-section">
            <h3>Create New Test</h3>

            <input type="text" placeholder="Test Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)} />

            <input type="text" placeholder="Description (optional)"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)} />

            <input type="file" accept=".pdf,.doc,.docx"
              onChange={(e) => setNewFile(e.target.files[0])} />

            <button className="primary" onClick={uploadNewTest}>
              Create + Upload
            </button>
          </div>

          {/* Upload to Existing Test */}
          <div className="modal-section">
            <h3>Upload To Existing Test</h3>

            <select value={existingTestId || ""}
              onChange={(e) => setExistingTestId(e.target.value)}>
              <option value="">Select Test</option>
              {tests.map(t => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>

            <input type="file" accept=".pdf,.doc,.docx"
              onChange={(e) => setExistingFile(e.target.files[0])} />

            <button className="secondary" onClick={uploadToExistingTest}>
              Upload File
            </button>

            {loading && <p>Uploading...</p>}
            {message && <p className="message">{message}</p>}
          </div>

          <button className="close-btn"
            onClick={() => setShowUploadModal(false)}>
            Close
          </button>

        </div>
      </div>
    )}

  </div>
);
}

export default FacultyDashboard;
