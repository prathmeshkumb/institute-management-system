import React, { useState, useEffect } from 'react';
import { Card, Container, Row, Col, Button, ProgressBar, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FaUserGraduate, FaSignOutAlt, FaBook, FaMoneyBillWave, FaPhone, FaCheckCircle } from 'react-icons/fa';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);

  useEffect(() => {
    // Load student data from local storage (saved during login)
    const storedUser = JSON.parse(localStorage.getItem('user'));
    
    if (!storedUser || storedUser.role !== 'Student') {
      navigate('/'); // Redirect to login if not a student
    } else {
      fetchStudentDetails(storedUser.prn);
    }
  }, [navigate]);

  const fetchStudentDetails = async (prn) => {
    try {
      const res = await fetch(`http://localhost:5000/api/students/${prn}`);
      const data = await res.json();
      if (data.success) {
        setStudent(data.student);
      }
    } catch (err) {
      console.error("Error fetching data");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!student) return <div className="text-center mt-5">Loading Dashboard...</div>;

  const pendingFees = student.feesTotal - student.feesPaid;
  const progress = (student.feesPaid / student.feesTotal) * 100;

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '40px' }}>
      
      {/* Navbar */}
      <div className="bg-primary text-white p-3 shadow-sm d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0 fw-bold"><FaUserGraduate className="me-2"/>Student Portal</h4>
        <Button variant="outline-light" size="sm" onClick={handleLogout}>
          <FaSignOutAlt className="me-2"/>Logout
        </Button>
      </div>

      <Container>
        <Row className="justify-content-center">
          
          {/* 1. Profile Card */}
          <Col md={4} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center p-4">
                <div className="bg-light rounded-circle d-inline-flex p-3 mb-3 text-primary">
                   <FaUserGraduate size={50} />
                </div>
                <h4 className="fw-bold">{student.name}</h4>
                <Badge bg="info" className="fs-6 px-3 py-2 mb-3">PRN: {student.prn}</Badge>
                
                <div className="text-start mt-3 border-top pt-3">
                  <p className="mb-2"><strong><FaBook className="me-2 text-muted"/>Course:</strong> {student.course}</p>
                  <p className="mb-2"><strong><FaUserGraduate className="me-2 text-muted"/>Dept:</strong> {student.department}</p>
                  <p className="mb-0"><strong><FaPhone className="me-2 text-muted"/>Mobile:</strong> {student.mobile}</p>
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* 2. Fee Status Card */}
          <Col md={8} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Header className="bg-white fw-bold py-3 border-bottom">
                 <FaMoneyBillWave className="me-2 text-success"/> Fee Payment Status
              </Card.Header>
              <Card.Body className="p-4">
                 <Row className="text-center mb-4">
                   <Col xs={4}>
                      <small className="text-muted text-uppercase">Total Fees</small>
                      <h3 className="fw-bold text-dark">₹{student.feesTotal.toLocaleString()}</h3>
                   </Col>
                   <Col xs={4}>
                      <small className="text-muted text-uppercase">Paid</small>
                      <h3 className="fw-bold text-success">₹{student.feesPaid.toLocaleString()}</h3>
                   </Col>
                   <Col xs={4}>
                      <small className="text-muted text-uppercase">Pending</small>
                      <h3 className="fw-bold text-danger">₹{pendingFees.toLocaleString()}</h3>
                   </Col>
                 </Row>

                 <div className="mb-2 d-flex justify-content-between">
                    <span className="small fw-bold">Payment Progress</span>
                    <span className="small fw-bold">{Math.round(progress)}%</span>
                 </div>
                 <ProgressBar now={progress} variant={progress === 100 ? "success" : "warning"} height={15} className="mb-4 rounded-pill" />

                 {pendingFees > 0 ? (
                   <div className="alert alert-warning border-0 d-flex align-items-center">
                      <FaMoneyBillWave className="me-3 fs-3" />
                      <div>
                        <strong>Pending Dues:</strong> You have ₹{pendingFees} remaining. 
                        Please contact the admin office to clear your dues.
                      </div>
                   </div>
                 ) : (
                   <div className="alert alert-success border-0 d-flex align-items-center">
                      <FaCheckCircle className="me-3 fs-3" />
                      <div>
                        <strong>All Clear!</strong> You have paid your fees in full.
                      </div>
                   </div>
                 )}
              </Card.Body>
            </Card>
          </Col>

        </Row>
      </Container>
    </div>
  );
};

export default StudentDashboard;