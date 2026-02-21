import React from 'react';
import './styles/App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
// Import pages
import Login from './Login';
import StudentRegistration from './StudentRegistration';
import Dashboard from './Dashboard'; 
import Attendance from './Attendance';
import Admissions from './Admissions';
import Reports from './Reports';
import StudentDashboard from './StudentDashboard';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  //const navigate = useNavigate();
  return (
    // <div className="App">
    //   <header className="App-header">
    //     <img src={logo} className="App-logo" alt="logo" />
    //     <p>
    //       Edit <code>src/App.js</code> and save to reload.
    //     </p>
    //     <a
    //       className="App-link"
    //       href="https://reactjs.org"
    //       target="_blank"
    //       rel="noopener noreferrer"
    //     >
    //       Learn React
    //     </a>
    //   </header>
    // </div>
    // Added a light grey background for better contrast
     <>
      {/* <div className="App" style={{ backgroundColor: "#f4f6f9" }}>
        <Login />
      </div> */}


    <Router>
      <div className="App" style={{ backgroundColor: "#f4f6f9", minHeight: "100vh" }}>
        <Routes>
          {/* 1. Login Page */}
          <Route path="/" element={<Login />} />
          {/* Dashboard Route: Registration Page */}
          <Route path="/register" element={<StudentRegistration />} />
          
          {/* 2. Main Dashboard (Contains Registration, etc.) */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/admissions" element={<Admissions/>}/>
          <Route path="/reports" element={<Reports/>} />
          <Route path="/student-dashboard" element={<StudentDashboard/>} />
        </Routes>
      </div>
    </Router>
    
    
    </>
      
  );
}

export default App;
