import React, { useState, useEffect, useCallback } from 'react';
import { Form, Button, Row, Col, Card, Table, Badge, Nav, Modal, InputGroup } from 'react-bootstrap';
import { FaSave, FaFingerprint, FaUserPlus, FaTrash, FaSync, FaCheckCircle, FaIdCard, FaSearch } from 'react-icons/fa';
import './styles/Attendance.css';

const Attendance = () => {
  const [activeTab, setActiveTab] = useState('mark');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // --- STUDENT LIST & SEARCH STATE ---
  const [students, setStudents] = useState([]); 
  const [searchQuery, setSearchQuery] = useState(''); // Search state
  const [loading, setLoading] = useState(false);

  // --- MODAL STATES ---
  const [showScanModal, setShowScanModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);

  const [scanType, setScanType] = useState('Student'); 

  // --- INPUT STATES ---
  const [registerData, setRegisterData] = useState({ prn: '', name: '' });
  const [quickAddData, setQuickAddData] = useState({ prn: '', name: '', college: '' });

  // ==========================================
  // 1. LOAD & MERGE DATA 
  // ==========================================
  const fetchAttendanceData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch ALL Approved Students
      const resStudents = await fetch('http://localhost:5000/api/students/approved');
      const dataStudents = await resStudents.json();
      const allApprovedStudents = Array.isArray(dataStudents) ? dataStudents : [];

      // 2. Fetch Today's Saved Attendance (if exists)
      const resAtt = await fetch(`http://localhost:5000/api/attendance/${date}/All`);
      const dataAtt = await resAtt.json();
      const savedRecords = (dataAtt && dataAtt.records) ? dataAtt.records : [];

      // 3. Merge: Ensure every approved student is on the list, restore their status if saved
      const mergedList = allApprovedStudents.map(student => {
        const existingRecord = savedRecords.find(r => r.prn === student.prn);
        
        return {
          prn: student.prn,
          studentName: student.name, 
          college: student.college || 'N/A', // Fetches college from DB
          status: existingRecord ? existingRecord.status : 'Absent', 
          fingerprintConnected: !!student.fingerprintTemplate
        };
      });

      setStudents(mergedList);

    } catch (err) {
      console.error("Error fetching list:", err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchAttendanceData();
  }, [fetchAttendanceData]);

  // ==========================================
  // SEARCH FILTER LOGIC (Now includes College!)
  // ==========================================
  const filteredStudents = students.filter(s => {
    const searchLower = searchQuery.toLowerCase();
    return (
      (s.studentName && s.studentName.toLowerCase().includes(searchLower)) || 
      (s.prn && s.prn.toLowerCase().includes(searchLower)) ||
      (s.college && s.college.toLowerCase().includes(searchLower)) // <--- SEARCH BY COLLEGE ADDED HERE
    );
  });

  // Update Status by PRN
  const handleStatusChange = (id, newStatus) => {
    setStudents(prevStudents => prevStudents.map(s => s.prn === id ? { ...s, status: newStatus } : s));
  };

  // Delete by PRN (Removes from UI temporarily for today)
  const handleDeleteStudent = (id) => {
    if (window.confirm("Remove this student from today's list?")) {
      setStudents(prev => prev.filter(s => s.prn !== id));
    }
  };

  // ==========================================
  // MANUAL QUICK ADD
  // ==========================================
  const handleQuickAdd = async () => {
    if (!quickAddData.prn || !quickAddData.name) return alert("Enter PRN and Name");

    if (students.some(s => s.prn === quickAddData.prn)) {
        return alert("This PRN is already in the list!");
    }

    const newStudent = { 
      prn: quickAddData.prn, 
      studentName: quickAddData.name, 
      college: quickAddData.college || 'N/A',
      status: 'Present' 
    };
    
    setStudents(prev => [...prev, newStudent]);
    setShowQuickAddModal(false);
    setQuickAddData({ prn: '', name: '', college: '' });
  };

  // ==========================================
  // BIOMETRIC SCAN
  // ==========================================
  const handleBiometricScan = () => {
    setShowScanModal(true);
    setTimeout(async () => {
      setShowScanModal(false);
      const scannedTemplate = "mock_template_123"; 

      try {
        const res = await fetch('http://localhost:5000/api/biometrics/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ scannedTemplate, type: scanType })
        });
        const data = await res.json();

        if (data.found && data.success) {
          const person = data.student || {};
          alert(`Verified: ${person.name}`);
          
          setStudents(prev => {
            const exists = prev.find(s => s.prn === person.prn);
            
            if (!exists) {
              return [...prev, { 
                  prn: person.prn, 
                  studentName: person.name, 
                  college: person.college || 'N/A',
                  status: 'Present', 
                  fingerprintConnected: true 
              }];
            } else {
              return prev.map(s => s.prn === person.prn ? { ...s, status: 'Present', fingerprintConnected: true } : s);
            }
          });
        } else {
          if(window.confirm("Fingerprint not recognized. Register it now?")) setShowRegisterModal(true);
        }
      } catch (err) {
        alert("Scan Error");
      }
    }, 2000);
  };

  const handleRegisterFingerprint = async () => {
    if (!registerData.prn) return alert("PRN is required");
    const newTemplate = "mock_template_" + Date.now();

    try {
      const res = await fetch('http://localhost:5000/api/biometrics/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prn: registerData.prn, fingerprintTemplate: newTemplate, type: scanType })
      });
      const data = await res.json();

      if (data.success) {
        alert("Fingerprint Linked to PRN: " + registerData.prn);
        setShowRegisterModal(false);
        setRegisterData({ prn: '', name: '' });
      } else {
        alert("Registration Failed: " + data.message);
      }
    } catch (err) { alert("Server Error"); }
  };

  // ==========================================
  // SAVE TO DB
  // ==========================================
  const handleSubmit = async () => {
    const payload = { date: date, className: 'All', records: students };
    try {
      const res = await fetch('http://localhost:5000/api/attendance/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if(res.ok) alert("Attendance List Saved Successfully!");
      else alert("Error saving list");
    } catch (err) { alert("Error connecting to server"); }
  };

  return (
    <div className="attendance-container">
      {/* HEADER */}
      <Card className="attendance-card shadow-sm border-0 mb-4">
        <div className="card-header-attendance d-flex justify-content-between align-items-center">
          <h4 className="mb-0 text-white"><FaCheckCircle className="me-2"/>Attendance Management</h4>
          <Button variant="warning" className="fw-bold shadow-sm rounded-pill" onClick={handleBiometricScan}>
            <FaFingerprint className="me-2" /> Scan Fingerprint
          </Button>
        </div>
        <Card.Body>
          <Nav variant="tabs" activeKey={activeTab} className="custom-tabs-creative">
            <Nav.Item><Nav.Link eventKey="mark" onClick={() => setActiveTab('mark')}>Mark Attendance</Nav.Link></Nav.Item>
            <Nav.Item><Nav.Link eventKey="history" onClick={() => setActiveTab('history')}>View History</Nav.Link></Nav.Item>
          </Nav>
        </Card.Body>
      </Card>

      {/* CONTROLS (Date & Search) */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body className="bg-light-gradient p-4 rounded">
          <Row className="align-items-end g-3">
            <Col md={3}>
              <Form.Group>
                <Form.Label className="fw-bold text-secondary">Select Date</Form.Label>
                <Form.Control type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border-primary"/>
              </Form.Group>
            </Col>

            {/* SEARCH BOX */}
            <Col md={5}>
              <Form.Group>
                <Form.Label className="fw-bold text-secondary">Search Student</Form.Label>
                <InputGroup>
                  <InputGroup.Text className="bg-white"><FaSearch className="text-muted"/></InputGroup.Text>
                  <Form.Control 
                    type="text" 
                    placeholder="Search by College..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </InputGroup>
              </Form.Group>
            </Col>
            
            <Col md={4} className="text-end">
              <Button variant="outline-info" className="me-2 rounded-pill px-3" onClick={fetchAttendanceData}>
                <FaSync className={loading ? 'fa-spin me-1' : 'me-1'}/> Refresh
              </Button>
              <Button variant="outline-primary" className="rounded-pill px-3" onClick={() => setShowQuickAddModal(true)}>
                <FaUserPlus className="me-2"/> Add Manual
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* --- TAB 1: MARK ATTENDANCE --- */}
      {activeTab === 'mark' && (
        <Card className="shadow-sm border-0">
          <Table striped hover responsive className="mb-0 align-middle">
            <thead className="bg-dark text-white">
              <tr>
                <th className="py-3 ps-4"><FaIdCard className="me-2"/>PRN</th>
                <th className="py-3">Name</th>
                <th className="py-3">College</th>
                <th className="py-3 text-center">Status</th>
                <th className="py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? filteredStudents.map((s) => (
                <tr key={s.prn}>
                  <td className="ps-4">
                    <Badge bg="primary" className="p-2">{s.prn}</Badge>
                  </td>
                  <td className="fw-bold text-dark">
                    {s.studentName} 
                    {s.fingerprintConnected && <FaFingerprint className="text-success ms-2 small" title="Biometric Linked" />}
                  </td>
                  <td className="text-muted small fw-bold">{s.college}</td>
                  <td className="text-center">
                    <div className="btn-group shadow-sm" role="group">
                      <Button variant={s.status === 'Present' ? "success" : "outline-success"} size="sm" onClick={() => handleStatusChange(s.prn, 'Present')}>P</Button>
                      <Button variant={s.status === 'Absent' ? "danger" : "outline-danger"} size="sm" onClick={() => handleStatusChange(s.prn, 'Absent')}>A</Button>
                    </div>
                  </td>
                  <td className="text-center">
                    <Button variant="outline-danger" size="sm" className="rounded-circle" onClick={() => handleDeleteStudent(s.prn)}>
                      <FaTrash />
                    </Button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-muted">
                    <h5>No Students Found</h5>
                    <p>Try adjusting your search or add students manually.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
          <div className="p-3 text-end bg-light border-top">
            <Button variant="primary" size="lg" className="px-5 shadow-sm" onClick={handleSubmit} disabled={students.length === 0}>
              <FaSave className="me-2"/> Save Attendance
            </Button>
          </div>
        </Card>
      )}

      {/* --- TAB 2: VIEW HISTORY --- */}
      {activeTab === 'history' && (
        <Card className="shadow-sm border-0">
          <Card.Body className="p-0">
            <Table striped bordered hover className="mb-0 text-start align-middle">
              <thead className="bg-light">
                <tr>
                  <th className="p-3">PRN</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">College</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? filteredStudents.map((rec, idx) => (
                  <tr key={idx}>
                    <td className="p-3 fw-bold text-primary">{rec.prn}</td>
                    <td className="p-3">{rec.studentName}</td>
                    <td className="p-3 text-muted small">{rec.college}</td>
                    <td className="p-3 text-center">
                      <Badge bg={rec.status === 'Present' ? 'success' : 'danger'} className="px-3 py-2">
                        {rec.status}
                      </Badge>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="text-center p-5 text-muted">No records match your search.</td></tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* MANUAL ADD MODAL */}
      <Modal show={showQuickAddModal} onHide={() => setShowQuickAddModal(false)} centered>
        <Modal.Header closeButton className="bg-primary text-white"><Modal.Title>Add Student to List</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>PRN Number</Form.Label>
            <Form.Control placeholder="e.g. 2025001" value={quickAddData.prn} onChange={e => setQuickAddData({...quickAddData, prn: e.target.value})} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Student Name</Form.Label>
            <Form.Control placeholder="Enter Name" value={quickAddData.name} onChange={e => setQuickAddData({...quickAddData, name: e.target.value})} />
          </Form.Group>
          <Form.Group>
            <Form.Label>College Name</Form.Label>
            <Form.Control placeholder="Enter College (Optional)" value={quickAddData.college} onChange={e => setQuickAddData({...quickAddData, college: e.target.value})} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowQuickAddModal(false)}>Close</Button>
          <Button variant="primary" onClick={handleQuickAdd}>Add to List</Button>
        </Modal.Footer>
      </Modal>

      {/* SCAN LOADING MODAL */}
      <Modal show={showScanModal} centered backdrop="static" size="sm">
        <Modal.Body className="text-center p-4">
            <FaFingerprint size={40} className="text-primary mb-3 fa-pulse"/>
            <h5>Scanning Fingerprint...</h5>
        </Modal.Body>
      </Modal>

      {/* REGISTER FINGERPRINT MODAL */}
      <Modal show={showRegisterModal} onHide={() => setShowRegisterModal(false)} centered>
        <Modal.Header closeButton className="bg-warning"><Modal.Title>Link Fingerprint to PRN</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>PRN Number</Form.Label>
            <Form.Control value={registerData.prn} onChange={e => setRegisterData({...registerData, prn: e.target.value})} placeholder="Enter PRN"/>
          </Form.Group>
          <Form.Group>
            <Form.Label>Student Name (Optional)</Form.Label>
            <Form.Control value={registerData.name} onChange={e => setRegisterData({...registerData, name: e.target.value})} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowRegisterModal(false)}>Cancel</Button>
            <Button variant="success" onClick={handleRegisterFingerprint}>Link & Save</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Attendance;