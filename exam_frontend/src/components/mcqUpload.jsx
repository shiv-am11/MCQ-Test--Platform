import React, { useState, useEffect } from "react";
import axios from "axios";

const McqUpload = () => {
  const [file, setFile] = useState(null);
  const [tests, setTests] = useState([]);
  const [selectedTest, setSelectedTest] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
  
    axios.get("http://127.0.0.1:8000/api/tests/")
      .then(res => setTests(res.data))
      .catch(() => setMessage("Failed to load tests"));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !selectedTest) {
      alert("Please select a file and a test");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("test_id", selectedTest);

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/upload-mcq/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.error || "Upload failed");
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", textAlign: "center" }}>
      <h2>Upload MCQ File</h2>
      <form onSubmit={handleSubmit}>
        <label>Select Test:</label><br />
        <select onChange={(e) => setSelectedTest(e.target.value)} value={selectedTest}>
          <option value="">--Select Test--</option>
          {tests.map(t => (
            <option key={t.id} value={t.id}>{t.title}</option>
          ))}
        </select>
        <br /><br />
        <input type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files[0])} />
        <br /><br />
        <button type="submit">Upload</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
};

export default McqUpload;
