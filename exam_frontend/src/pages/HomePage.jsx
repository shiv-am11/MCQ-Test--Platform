import { useNavigate } from "react-router-dom";
import "./HomePage.css";
import frontImg from "../Images/img.png"
import create from "../Images/create.svg"
import publish from "../Images/publish.svg"
import analyze from "../Images/analyze.svg"

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="container">
    <header className="header"> 
    <h2>Technical Test Platform</h2>
     <button onClick={()=>navigate("/student-login")} className="getStartedBtn">Get Started</button>
     </header>

     <div className="card">
      <div className="classContainer">
        <div className="cardItems">
        <h2>Online MCQ-based Technical Tests</h2>
        <p>A platform for practising and assessing technical Knowledge</p>
        </div>
        <div className="Img">
            <img src={frontImg} />
        </div>
        </div>
      
      <div className="button-container">
        <button onClick={() => navigate("/student-login")} className="home-btn student-btn">
          Login as Student
        </button>
        <button onClick={() => navigate("/faculty-login")} className="home-btn faculty-btn">
          Login as Faculty
        </button>
      </div>
      </div>
      <div className="Working">
        <h1><b>Super simple!</b> Here’s the way it works.</h1>
      </div>
      <div className="info-display">
        <div className="box-1">
          <img src={create} />
          <h1>Create</h1>
          <p>Build clean,<b>professional tests</b> fast using multiple question formats.</p>
        </div>
        <div className="box-2">
          <img src={publish} />
          <h1>Publish</h1>
          <p>Send tests only to chosen participants or open them to everyone using one link and a signup page.</p>
        </div>
        <div className="box-3">
          <img src={analyze} />
          <h1>Analyze</h1>
          <p>Your tests are graded instantly, and advanced reports let you review all results in depth.</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
