import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Navbar, Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import './styles/Dashboard.css'; // Make sure path matches your structure

// --- IMPORT MODULES ---
import StudentInquiry from './StudentInquiry';
import Admissions from './Admissions';
import StudentsList from './StudentsList';
import Attendance from './Attendance';
import FeesManagement from './FeesManagement';
import FingerprintEnrollment from './FingerprintEnrollment';
import CertificateGenerator from './CertificateGenerator';
import StudentRegistration from './StudentRegistration'; 
import Reports from './Reports';

// --- IMPORT ICONS ---
import { 
  FaHome, FaUserEdit, FaUniversity, FaUsers, FaUserCheck, 
  FaMoneyBillWave, FaFingerprint, FaCertificate, FaWhatsapp, 
  FaChartBar, FaChalkboardTeacher, FaCog, FaSignOutAlt, FaBars, FaTimes
} from 'react-icons/fa';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [showSidebar, setShowSidebar] = useState(false); // Mobile Toggle State
  const navigate = useNavigate();
  
  // Dashboard Data States
  const [totalStudents, setTotalStudents] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [todayAttendance, setTodayAttendance] = useState('0%');
  const [recentFees, setRecentFees] = useState([]);
  const [pendingListFull, setPendingListFull] = useState([]);

  // --- DATA FETCHING ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const defaultClass = 'Class 10'; // Adjust logic as needed

        // 1. Students Count
        const resStudents = await fetch('http://localhost:5000/api/students/approved');
        const dataStudents = await resStudents.json();
        setTotalStudents(Array.isArray(dataStudents) ? dataStudents.length : 0);

        // 2. Pending Inquiries
        const resPending = await fetch('http://localhost:5000/api/inquiry/pending');
        const dataPending = await resPending.json();
        const pendingArr = (dataPending && dataPending.data) ? dataPending.data : [];
        setPendingListFull(pendingArr);
        setPendingCount(pendingArr.length);

        // 3. Attendance
        const resAtt = await fetch(`http://localhost:5000/api/attendance/${today}/${defaultClass}`);
        const dataAtt = await resAtt.json();
        const records = dataAtt?.records || [];
        if (records.length > 0) {
          const present = records.filter(r => r.status === 'Present').length;
          setTodayAttendance(Math.round((present / records.length) * 100) + '%');
        } else {
          setTodayAttendance('N/A');
        }

        // 4. Fees
        const resFees = await fetch('http://localhost:5000/api/fees/history');
        const dataFees = await resFees.json();
        setRecentFees(Array.isArray(dataFees) ? dataFees.slice(0, 5) : []); // Show top 5
      } catch (err) {
        console.error("Dashboard Data Load Error:", err);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) navigate('/');
  };

  const closeSidebar = () => setShowSidebar(false);

  // --- MOCK DASHBOARD HOME ---
  const DashboardHome = () => (
    <div className="fade-in">
      <h2 className="mb-4 fw-bold text-dark">Institute Overview</h2>
      <Row className="g-4 mb-4">
        <Col md={4} sm={12}>
          <Card className="text-white bg-primary stat-card border-0 shadow-sm h-100">
            <Card.Body className="d-flex flex-column justify-content-center">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <Card.Title className="opacity-75 text-dark">Total Students</Card.Title>
                  <h3 className="fw-bold display-6 mb-0 text-dark">{totalStudents}</h3>
                </div>
                <FaUsers className="stat-icon opacity-50 text-dark" size={40} />
              </div>
              <Card.Text className="mt-2 small opacity-75 text-dark">Admitted & Active</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} sm={12}>
          <Card className="text-white bg-warning stat-card border-0 shadow-sm h-100">
            <Card.Body className="d-flex flex-column justify-content-center">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <Card.Title className="opacity-75 text-dark">Pending Inquiries</Card.Title>
                  <h3 className="fw-bold display-6 mb-0 text-dark">{pendingCount}</h3>
                </div>
                <FaUserEdit className="stat-icon opacity-25 text-dark" size={40} />
              </div>
              <Card.Text className="mt-2 small opacity-75 text-dark">Waiting for Admission</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} sm={12}>
          <Card className="text-white bg-success stat-card border-0 shadow-sm h-100">
            <Card.Body className="d-flex flex-column justify-content-center">
               <div className="d-flex justify-content-between align-items-center">
                <div>
                  <Card.Title className="opacity-75 text-dark">Today's Attendance</Card.Title>
                  <h3 className="fw-bold display-6 mb-0 text-dark">{todayAttendance}</h3>
                </div>
                <FaUserCheck className="stat-icon opacity-50 text-dark" size={40} />
              </div>
              <Card.Text className="mt-2 small opacity-75 text-dark">Present Today</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row className="g-4">
        <Col lg={6} md={12}>
          <Card className="border-0 shadow-sm h-100">
             <Card.Header className="bg-white fw-bold py-3 border-bottom">Recent Fee Payments</Card.Header>
             <Card.Body>
                <ul className="list-group list-group-flush">
                  {recentFees.length > 0 ? recentFees.map((f,i) => (
                    <li key={i} className="list-group-item d-flex justify-content-between align-items-center px-0">
                      <span>{f.studentName || f.prn}</span>
                      <span className="text-success fw-bold">+ ₹{f.amount}</span>
                    </li>
                  )) : <li className="list-group-item text-muted">No recent records.</li>}
                </ul>
             </Card.Body>
          </Card>
        </Col>
        <Col lg={6} md={12}>
          <Card className="border-0 shadow-sm h-100">
             <Card.Header className="bg-white fw-bold py-3 border-bottom">Pending Admissions</Card.Header>
             <Card.Body>
                <ul className="list-group list-group-flush">
                  {pendingListFull.length > 0 ? pendingListFull.slice(0,5).map((p,i) => (
                    <li key={i} className="list-group-item d-flex justify-content-between align-items-center px-0">
                      <div><span className="fw-bold">{p.fullName}</span> <br/><small className="text-muted">{p.course}</small></div>
                      <span className="badge bg-warning text-dark">Pending</span>
                    </li>
                  )) : <li className="list-group-item text-muted">No pending inquiries.</li>}
                </ul>
             </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'Dashboard': return <DashboardHome />;
      case 'Student Inquiry': return <StudentInquiry />;
      case 'Admissions': return <Admissions onSuccess={() => setActiveTab('Students List')} />;
      case 'Students List': return <StudentsList />;
      case 'Attendance': return <Attendance />;
      case 'Fees Management': return <FeesManagement />;
      case 'Fingerprint Enrollment': return <FingerprintEnrollment />;
      case 'Certificates': return <CertificateGenerator />;
      case 'Student Registration': return <StudentRegistration onSuccess={() => setActiveTab('Students List')} />;
      case 'WhatsApp Notifications': return <h2>WhatsApp Alert System</h2>;
      case 'Reports': return <Reports />;
      case 'Teachers Management': return <h2>Teachers List & Add</h2>;
      case 'Settings': return <h2>System Settings</h2>;
      default: return <DashboardHome />;
    }
  };

  // Helper for Nav Items to auto-close sidebar on mobile
  const NavItem = ({ name, icon: Icon, tabName }) => (
    <li 
      className={`nav-item ${activeTab === tabName ? 'active' : ''}`} 
      onClick={() => { setActiveTab(tabName); closeSidebar(); }}
    >
      <Icon className="nav-icon" /> <span className="label">{name}</span>
    </li>
  );

  return (
    <div className="dashboard-wrapper">
      {/* MOBILE HEADER */}
      <Navbar className="d-lg-none mobile-header shadow-sm" bg="white" expand={false}>
        <Container fluid>
          <Button variant="link" className="text-dark p-0" onClick={() => setShowSidebar(true)}>
            <FaBars size={24} />
          </Button>
          <Navbar.Brand className="fw-bold mx-auto text-primary">Institute Admin</Navbar.Brand>
          <div style={{width: 24}}></div> {/* Spacer to center title */}
        </Container>
      </Navbar>

      {/* SIDEBAR OVERLAY (Mobile) */}
      <div className={`sidebar-overlay ${showSidebar ? 'show' : ''}`} onClick={closeSidebar}></div>

      {/* SIDEBAR */}
      <div className={`sidebar ${showSidebar ? 'show' : ''}`}>
        <div className="sidebar-header d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-0 fw-bold">Institute Admin</h5>
            <small className="opacity-75">Welcome, Admin</small>
          </div>
          <Button variant="link" className="text-white d-lg-none p-0" onClick={closeSidebar}>
            <FaTimes size={20} />
          </Button>
        </div>
        
        <ul className="nav-menu">
          <NavItem name="Dashboard" icon={FaHome} tabName="Dashboard" />
          <NavItem name="Student Inquiry" icon={FaUserEdit} tabName="Student Inquiry" />
          <NavItem name="Admissions" icon={FaUniversity} tabName="Admissions" />
          <NavItem name="Students List" icon={FaUsers} tabName="Students List" />
          <NavItem name="Attendance" icon={FaUserCheck} tabName="Attendance" />
          <NavItem name="Fees Management" icon={FaMoneyBillWave} tabName="Fees Management" />
          <NavItem name="Fingerprint" icon={FaFingerprint} tabName="Fingerprint Enrollment" />
          <NavItem name="Certificates" icon={FaCertificate} tabName="Certificates" />
          <NavItem name="Reports" icon={FaChartBar} tabName="Reports" />
          <NavItem name="Teachers" icon={FaChalkboardTeacher} tabName="Teachers Management" />
          <NavItem name="WhatsApp" icon={FaWhatsapp} tabName="WhatsApp Notifications" />
          <NavItem name="Settings" icon={FaCog} tabName="Settings" />
          
          <li className="nav-item text-danger mt-auto border-top border-secondary pt-3" onClick={handleLogout}>
            <FaSignOutAlt className="nav-icon" /> <span className="label">Logout</span>
          </li>
        </ul>
      </div>

      {/* MAIN CONTENT */}
      <div className="main-content">
        {renderContent()}
      </div>
    </div>
  );
};

export default Dashboard;