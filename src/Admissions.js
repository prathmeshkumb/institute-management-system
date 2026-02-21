import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Row, Col, InputGroup, Badge, Table, Modal, Tabs, Tab, ProgressBar } from 'react-bootstrap';
import { FaSearch, FaCheckCircle, FaUniversity, FaUserClock, FaList, FaMoneyBillWave, FaWallet, FaRupeeSign, FaCreditCard, FaTrash } from 'react-icons/fa';
import './styles/Admissions.css'; 

const Admissions = ({ onSuccess }) => {
  const [activeTab, setActiveTab] = useState('new');
  
  // Data States
  const [pendingList, setPendingList] = useState([]);   
  const [admittedList, setAdmittedList] = useState([]); 
  const [selectedStudent, setSelectedStudent] = useState(null); 
  
  const [searchPrn, setSearchPrn] = useState('');
  const [loading, setLoading] = useState(false);

  // Fee Form State
  const [feeForm, setFeeForm] = useState({
    totalFees: 30000,
    paidFees: 0,
    pendingFees: 30000,
    paymentMode: 'Cash'
  });

  // --- INITIAL DATA LOADING ---
  useEffect(() => {
    fetchPendingInquiries();
    fetchAdmittedStudents();
  }, []);

  const fetchPendingInquiries = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/inquiry/pending');
      const data = await res.json();
      if (data.success) setPendingList(data.data);
    } catch (err) { console.error("Error loading pending list"); }
  };

  const fetchAdmittedStudents = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/students/approved');
      const data = await res.json(); 
      if (Array.isArray(data)) setAdmittedList(data);
    } catch (err) { console.error("Error loading admitted list"); }
  };

  // --- FEE CALCULATION ---
  useEffect(() => {
    const total = parseFloat(feeForm.totalFees) || 0;
    const paid = parseFloat(feeForm.paidFees) || 0;
    const pending = total - paid;
    setFeeForm(prev => ({ ...prev, pendingFees: pending < 0 ? 0 : pending }));
  }, [feeForm.totalFees, feeForm.paidFees]);

  const handleFeeChange = (e) => {
    setFeeForm({ ...feeForm, [e.target.name]: e.target.value });
  };

  // --- ACTIONS ---
  const handleSearch = async () => {
    if (!searchPrn) return alert("Enter PRN");
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/inquiry/${searchPrn}`);
      const data = await res.json();
      if (data.success) {
        openApprovalModal(data.data); 
      } else {
        alert("PRN Not Found");
      }
    } catch (err) { alert("Server Error"); }
    finally { setLoading(false); }
  };

  const openApprovalModal = (student) => {
    setSelectedStudent(student);
    setFeeForm({
      totalFees: 30000,
      paidFees: 0,
      pendingFees: 30000,
      paymentMode: 'Cash'
    });
  };

  const handleSubmitApproval = async () => {
    if (!selectedStudent) return;

    // Payload sent to backend matching Admission Controller
    const payload = {
      prn: selectedStudent.prn,
      feesTotal: feeForm.totalFees,
      feesPaid: feeForm.paidFees,
      paymentMode: feeForm.paymentMode 
    };

    try {
      const res = await fetch('http://localhost:5000/api/admission/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        alert("🎉 Admission Approved Successfully!");
        setSelectedStudent(null);
        setSearchPrn('');
        
        // Refresh Lists
        fetchPendingInquiries();
        fetchAdmittedStudents();
        
        // Switch to Admitted Students view
        setActiveTab('view');
      } else {
        alert("Error: " + data.message);
      }
    } catch (err) { alert("Approval Failed"); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Reject this application?")) return;
    try {
      await fetch(`http://localhost:5000/api/inquiry/delete/${id}`, { method: 'DELETE' });
      fetchPendingInquiries();
    } catch (err) { alert("Delete failed"); }
  };

  return (
    <div className="w-100">
      <Card className="institute-card shadow-lg border-0 mb-4">
        {/* Header */}
        <div className="header-admission-creative text-white p-4">
          <div className="d-flex justify-content-between align-items-center">
             <div>
                <h3 className="mb-1 fw-bold"><FaUniversity className="me-2"/>Admission Approval</h3>
                <p className="mb-0 opacity-75">Manage inquiries, approve students, and collect initial fees.</p>
             </div>
             <div className="text-end">
                <Badge bg="light" text="dark" className="fs-6 px-3 py-2 rounded-pill shadow-sm">
                   Pending: {pendingList.length}
                </Badge>
             </div>
          </div>
        </div>

        <Card.Body className="p-4 bg-light-gradient">
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-4 custom-tabs-creative"
            fill
          >
            {/* TAB 1: NEW APPLICATION */}
            <Tab eventKey="new" title={<span><FaUserClock className="me-2"/>New Applications</span>}>
              
              <div className="tab-content-wrapper fade-in-up">
                {/* Search Box */}
                <Row className="justify-content-center mb-4 mt-2">
                  <Col md={7}>
                    <InputGroup size="lg" className="search-bar-creative shadow-sm">
                      <Form.Control 
                        placeholder="Enter PRN to Quick Approve..." 
                        value={searchPrn} 
                        onChange={(e) => setSearchPrn(e.target.value)} 
                        className="border-0 ps-4"
                      />
                      <Button variant="primary" onClick={handleSearch} disabled={loading} className="px-4 fw-bold">
                        {loading ? '...' : <FaSearch />}
                      </Button>
                    </InputGroup>
                  </Col>
                </Row>

                {/* Pending List Table */}
                <div className="table-responsive bg-white rounded-4 shadow-sm p-3">
                  <Table hover className="align-middle mb-0">
                    <thead className="bg-light text-secondary text-uppercase small">
                      <tr>
                        <th className="ps-3 py-3">PRN</th>
                        <th>Student Name</th>
                        <th>Course / Dept</th>
                        <th>Inquiry Date</th>
                        <th className="text-center">Status</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingList.length > 0 ? pendingList.map((app) => (
                        <tr key={app._id} className="row-hover">
                          <td className="ps-3 fw-bold text-primary">#{app.prn}</td>
                          <td className="fw-bold text-dark">{app.fullName}</td>
                          <td>
                            <div className="small fw-bold">{app.course}</div>
                            <div className="text-muted small">{app.department}</div>
                          </td>
                          <td className="text-muted">{new Date(app.inquiryDate).toLocaleDateString()}</td>
                          <td className="text-center"><Badge bg="warning" text="dark" pill>Pending</Badge></td>
                          <td className="text-center">
                            <Button variant="success" size="sm" className="me-2 rounded-pill px-3" onClick={() => openApprovalModal(app)}>
                              <FaCheckCircle className="me-1"/> Approve
                            </Button>
                            <Button variant="outline-danger" size="sm" className="rounded-pill px-3" onClick={() => handleDelete(app._id)}>
                              <FaTrash className="me-1"/> Reject
                            </Button>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan="6" className="text-center text-muted py-5">No new applications pending.</td></tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              </div>
            </Tab>

            {/* TAB 2: VIEW APPLICATION */}
            <Tab eventKey="view" title={<span><FaList className="me-2"/>View Applications</span>}>
              <div className="tab-content-wrapper fade-in-up">
                <div className="table-responsive bg-white rounded-4 shadow-sm p-3">
                  <Table hover className="align-middle mb-0">
                    <thead className="bg-success text-white">
                      <tr>
                        <th className="ps-3 py-3">PRN</th>
                        <th>Name</th>
                        <th>Course</th>
                        <th>Admission Date</th>
                        <th className="text-end">Total Fees</th>
                        <th className="text-end">Paid</th>
                        <th className="text-end pe-3">Pending Fee</th>
                      </tr>
                    </thead>
                    <tbody>
                      {admittedList.length > 0 ? admittedList.map((std) => {
                        const total = std.feesTotal || 0;
                        const paid = std.feesPaid || 0;
                        const pending = total - paid;
                        return (
                          <tr key={std._id} className="row-hover">
                            <td className="ps-3 fw-bold text-success">#{std.prn}</td>
                            <td className="fw-bold">{std.name}</td>
                            <td>{std.course}</td>
                            <td>{new Date(std.admissionDate).toLocaleDateString()}</td>
                            <td className="text-end fw-bold">₹{total.toLocaleString()}</td>
                            <td className="text-end text-success">₹{paid.toLocaleString()}</td>
                            <td className="text-end pe-3">
                              {pending > 0 ? (
                                <Badge bg="danger" className="fw-normal">₹{pending.toLocaleString()}</Badge>
                              ) : (
                                <Badge bg="success"><FaCheckCircle/> Paid</Badge>
                              )}
                            </td>
                          </tr>
                        );
                      }) : (
                        <tr><td colSpan="7" className="text-center text-muted py-5">No admitted students found yet.</td></tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              </div>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {/* --- CREATIVE MODAL --- */}
      <Modal show={!!selectedStudent} onHide={() => setSelectedStudent(null)} size="lg" centered backdrop="static">
        <Modal.Header closeButton className="modal-header-creative text-white">
          <Modal.Title><FaMoneyBillWave className="me-2"/>Finalize Admission</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4 bg-light">
          {selectedStudent && (
            <>
              {/* Student Summary */}
              <div className="student-summary-card mb-4 p-3 bg-white rounded shadow-sm border-start border-5 border-primary">
                <Row>
                  <Col xs={4}>
                     <div className="text-muted small text-uppercase">PRN Number</div>
                     <div className="fw-bold fs-5 text-primary">{selectedStudent.prn}</div>
                  </Col>
                  <Col xs={4}>
                     <div className="text-muted small text-uppercase">Full Name</div>
                     <div className="fw-bold fs-5">{selectedStudent.fullName}</div>
                  </Col>
                  <Col xs={4}>
                     <div className="text-muted small text-uppercase">Course</div>
                     <div className="fw-bold fs-5">{selectedStudent.course}</div>
                  </Col>
                </Row>
              </div>

              <h6 className="text-primary fw-bold mb-3"><FaWallet className="me-2"/>Fee & Payment Details</h6>
              <div className="bg-white p-4 rounded shadow-sm border">
                
                {/* Row 1: Money Fields */}
                <Row className="g-4 mb-3">
                  {/* Total Fees */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold text-secondary">Total Course Fees</Form.Label>
                      <InputGroup>
                        <InputGroup.Text className="bg-light"><FaRupeeSign/></InputGroup.Text>
                        <Form.Control 
                          type="number" name="totalFees" 
                          value={feeForm.totalFees} onChange={handleFeeChange} 
                          className="fw-bold text-dark fs-5"
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>

                  {/* Paid Fees */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold text-success">Initial Payment (Paid Now)</Form.Label>
                      <InputGroup>
                        <InputGroup.Text className="bg-success text-white"><FaRupeeSign/></InputGroup.Text>
                        <Form.Control 
                          type="number" name="paidFees" 
                          value={feeForm.paidFees} onChange={handleFeeChange}
                          className="border-success fw-bold text-success fs-5"
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Row 2: Status & Mode */}
                <Row className="g-4">
                  {/* Pending Fees */}
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold text-danger">Pending Balance</Form.Label>
                      <InputGroup>
                        <InputGroup.Text className="bg-danger text-white"><FaRupeeSign/></InputGroup.Text>
                        <Form.Control 
                          value={feeForm.pendingFees} readOnly 
                          className="bg-light text-danger fw-bold border-danger fs-5"
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>

                   {/* Payment Mode */}
                   <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold text-secondary">Payment Mode</Form.Label>
                      <InputGroup>
                        <InputGroup.Text className="bg-light"><FaCreditCard/></InputGroup.Text>
                        <Form.Select 
                          name="paymentMode" 
                          value={feeForm.paymentMode} 
                          onChange={handleFeeChange} 
                          className="fw-bold text-dark"
                        >
                          <option>Cash</option>
                          <option>UPI / GPay</option>
                          <option>Bank Transfer</option>
                          <option>Cheque</option>
                        </Form.Select>
                      </InputGroup>
                    </Form.Group>
                  </Col>

                  {/* Progress Bar */}
                  <Col md={12}>
                     <div className="mt-3">
                        <small className="text-muted d-block mb-1">Fee Payment Progress</small>
                        <ProgressBar 
                          now={(feeForm.paidFees / feeForm.totalFees) * 100} 
                          variant={feeForm.pendingFees <= 0 ? "success" : "warning"} 
                          style={{height: '10px', borderRadius: '5px'}}
                          animated
                        />
                     </div>
                  </Col>
                </Row>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer className="bg-light border-0">
          <Button variant="outline-secondary" onClick={() => setSelectedStudent(null)} className="px-4 rounded-pill">Cancel</Button>
          <Button variant="primary" className="px-5 fw-bold shadow-sm rounded-pill" onClick={handleSubmitApproval}>
            <FaCheckCircle className="me-2"/> Finalize Admission
          </Button>
        </Modal.Footer>
      </Modal>

    </div>
  );
};

export default Admissions;