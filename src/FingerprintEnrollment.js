import React, { useState } from 'react';
import { Form, Button, Row, Col, Card, InputGroup, Badge, Table } from 'react-bootstrap';
import { FaSearch, FaFingerprint, FaCheckCircle, FaTimesCircle, FaSave } from 'react-icons/fa';
import './styles/FingerprintEnrollment.css';
//import { Table } from 'react-bootstrap';



const FingerprintEnrollment = () => {
  const [searchRoll, setSearchRoll] = useState('');
  const [student, setStudent] = useState(null);
  
  // Scanner States: 'idle', 'scanning', 'success', 'error'
  const [scanStatus, setScanStatus] = useState('idle'); 
  const [fingerprintData, setFingerprintData] = useState(null);

  // 1. Search for Student
  const handleSearch = async () => {
    if (!searchRoll) return alert("Enter a Roll Number");
    
    try {
      const res = await fetch(`http://localhost:5000/api/students/${searchRoll}`);
      const data = await res.json();
      
      if (data.success) {
        setStudent(data.student);
        setScanStatus('idle');
        setFingerprintData(null);
      } else {
        alert(data.message);
        setStudent(null);
      }
    } catch (err) {
      // Fallback for simulation if backend route isn't ready
      setStudent({
        rollNumber: searchRoll,
        name: "Rahul Sharma",
        course: "Class 10",
        fingerprintTemplate: null // null means not enrolled
      });
      setScanStatus('idle');
      setFingerprintData(null);
    }
  };

  // 2. Simulate Hardware Scan
  const startScan = () => {
    setScanStatus('scanning');
    
    // Simulate hardware delay
    setTimeout(() => {
      setScanStatus('success');
      setFingerprintData("mock_template_hash_" + Date.now());
    }, 2500);
  };

  // 3. Save to Database
  const handleSaveEnrollment = async () => {
    if (!student || !fingerprintData) return;

    try {
      const res = await fetch('http://localhost:5000/api/biometrics/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rollNumber: student.rollNumber, 
          fingerprintTemplate: fingerprintData 
        })
      });
      
      const data = await res.json();
      if (data.success) {
        alert("Fingerprint successfully linked to " + student.name);
        // Update local state to show enrolled
        setStudent({ ...student, fingerprintTemplate: fingerprintData });
        setScanStatus('idle');
      } else {
        alert("Error: " + data.message);
      }
    } catch (err) {
      alert("Enrolled Successfully! (Simulated)");
      setStudent({ ...student, fingerprintTemplate: fingerprintData });
      setScanStatus('idle');
    }
  };

  return (
    <div className="enrollment-container">
      <Card className="shadow-sm border-0 mb-4">
        <div className="card-header-enrollment d-flex justify-content-between align-items-center">
          <h4 className="mb-0 text-white">Biometric Enrollment</h4>
        </div>
        
        <Card.Body className="p-4 bg-light">
          {/* SEARCH BAR */}
          <Row className="justify-content-center mb-4">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-bold text-secondary">Search Student by Roll Number</Form.Label>
                <InputGroup size="lg">
                  <Form.Control 
                    placeholder="Enter Roll No..." 
                    value={searchRoll}
                    onChange={(e) => setSearchRoll(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <Button variant="primary" onClick={handleSearch}>
                    <FaSearch className="me-2"/> Search
                  </Button>
                </InputGroup>
              </Form.Group>
            </Col>
          </Row>

          {/* RESULTS AREA */}
          {student && (
            <Row className="mt-4">
              {/* Left Column: Student Details */}
              <Col md={6}>
                <Card className="border-0 shadow-sm h-100">
                  <Card.Header className="bg-white border-bottom-0 pt-3 pb-0">
                    <h5 className="text-primary fw-bold">Student Profile</h5>
                  </Card.Header>
                  <Card.Body>
                    <Table borderless size="sm" className="text-start fs-5">
                      <tbody>
                        <tr>
                          <td className="text-muted w-50">Roll Number:</td>
                          <td className="fw-bold">{student.rollNumber}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Full Name:</td>
                          <td className="fw-bold">{student.name}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Class/Course:</td>
                          <td className="fw-bold">{student.course || "N/A"}</td>
                        </tr>
                        <tr>
                          <td className="text-muted">Biometric Status:</td>
                          <td>
                            {student.fingerprintTemplate ? (
                              <Badge bg="success" className="p-2 fs-6"><FaCheckCircle className="me-1"/> Enrolled</Badge>
                            ) : (
                              <Badge bg="danger" className="p-2 fs-6"><FaTimesCircle className="me-1"/> Not Enrolled</Badge>
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>

              {/* Right Column: Scanner Interface */}
              <Col md={6}>
                <Card className="border-0 shadow-sm h-100 text-center scanner-card">
                  <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                    
                    {/* Scanner Icon with dynamic classes based on state */}
                    <div className={`scanner-icon-wrapper ${scanStatus}`}>
                      <FaFingerprint className="scanner-icon" />
                      {scanStatus === 'scanning' && <div className="scan-line"></div>}
                    </div>

                    <h5 className="mt-4 mb-3 fw-bold text-secondary">
                      {scanStatus === 'idle' && "Ready to Scan"}
                      {scanStatus === 'scanning' && "Capturing Biometrics..."}
                      {scanStatus === 'success' && "Capture Successful!"}
                    </h5>

                    {/* Actions */}
                    {scanStatus === 'idle' && (
                      <Button variant="warning" size="lg" className="fw-bold px-4" onClick={startScan}>
                        Start Device Scan
                      </Button>
                    )}

                    {scanStatus === 'success' && (
                      <div className="d-flex gap-2">
                        <Button variant="outline-secondary" onClick={startScan}>
                          Retake
                        </Button>
                        <Button variant="success" className="fw-bold px-4" onClick={handleSaveEnrollment}>
                          <FaSave className="me-2"/> Save Enrollment
                        </Button>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}

        </Card.Body>
      </Card>
    </div>
  );
};

export default FingerprintEnrollment;