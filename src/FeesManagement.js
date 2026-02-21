import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card, Badge, InputGroup, Table, Modal } from 'react-bootstrap';
import { FaSearch, FaPlus, FaUndo, FaHistory, FaFilePdf, FaArrowLeft, FaMoneyCheckAlt, FaUserGraduate } from 'react-icons/fa';
import jsPDF from 'jspdf';
import './styles/FeesManagement.css';

// Helper function to format date to DD-MM-YYYY
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// Helper function to convert Numbers to Words
const numberToWords = (num) => {
  const a = ['','One ','Two ','Three ','Four ', 'Five ','Six ','Seven ','Eight ','Nine ','Ten ','Eleven ','Twelve ','Thirteen ','Fourteen ','Fifteen ','Sixteen ','Seventeen ','Eighteen ','Nineteen '];
  const b = ['', '', 'Twenty','Thirty','Forty','Fifty', 'Sixty','Seventy','Eighty','Ninety'];
  if ((num = num.toString()).length > 9) return 'overflow';
  let n = ('000000000' + num).slice(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return ''; 
  let str = '';
  str += (n[1] !== '00') ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (n[2] !== '00') ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (n[3] !== '00') ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (n[4] !== '0') ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (n[5] !== '00') ? ((str !== '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
  return str.trim();
};

const FeesManagement = () => {
  // 1. FORM STATE
  const initialFeeState = {
    prn: '',  
    studentName: '',
    mobile: '', // Added for Receipt
    academicYear: '2025-26',
    course: '', 
    totalFees: 0, 
    alreadyPaid: 0, 
    currentPayment: 0, 
    pendingAmount: 0, 
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMode: 'Cash',
    transactionId: '',
    remarks: '',
    paymentStatus: 'Pending'
  };

  const [feeData, setFeeData] = useState(initialFeeState);
  const [showHistory, setShowHistory] = useState(false);
  const [historyData, setHistoryData] = useState([]); 
  const [loading, setLoading] = useState(false);

  // 2. AUTO-CALCULATION LOGIC
  useEffect(() => {
    const total = parseFloat(feeData.totalFees) || 0;
    const previous = parseFloat(feeData.alreadyPaid) || 0;
    const current = parseFloat(feeData.currentPayment) || 0;
    
    const totalPaidSoFar = previous + current;
    const pending = total - totalPaidSoFar;

    let status = 'Pending';
    if (totalPaidSoFar >= total && total > 0) status = 'Paid';
    else if (totalPaidSoFar > 0) status = 'Partial';

    setFeeData(prev => ({
      ...prev,
      pendingAmount: pending < 0 ? 0 : pending,
      paymentStatus: status
    }));
  }, [feeData.totalFees, feeData.alreadyPaid, feeData.currentPayment]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFeeData({ ...feeData, [name]: value });
  };

  // --- SEARCH STUDENT BY PRN ---
  const handleSearch = async () => {
    if(!feeData.prn) return alert("Please enter PRN Number");
    
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/students/${feeData.prn}`);
      const data = await res.json();

      if (data.success && data.student) {
        const s = data.student;
        setFeeData(prev => ({
          ...prev,
          studentName: s.name,
          mobile: s.mobile || '', // Fetch mobile for Receipt
          course: s.course, 
          totalFees: s.feesTotal || 0,
          alreadyPaid: s.feesPaid || 0,
          currentPayment: 0 
        }));
      } else {
        alert("Student Not Found!");
        setFeeData(prev => ({ ...initialFeeState, prn: prev.prn })); 
      }
    } catch (err) {
      console.error(err);
      alert("Error fetching student data");
    } finally {
      setLoading(false);
    }
  };

  // --- DOWNLOAD PDF (Professional Format) ---
  const handleDownloadPDF = (amountToPrint) => {
    const printAmount = amountToPrint || feeData.currentPayment;
    
    if (!feeData.prn || !printAmount || printAmount <= 0) {
      alert("Please ensure a valid payment amount is entered before generating a receipt.");
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // --- Header Section ---
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Infynow Software Solutions LLP", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("F4, 1st Floor, Start Tower, Opp. Canara Bank, Khanapur Road,", pageWidth / 2, 27, { align: "center" });
    doc.text("Near RPD Cross, Tilakwadi, BELAGAVI – 590006.", pageWidth / 2, 32, { align: "center" });
    doc.text("Contact: +91 9513421639 / +91 9611860475", pageWidth / 2, 37, { align: "center" });
    
    doc.setLineWidth(0.5);
    doc.line(15, 42, pageWidth - 15, 42); // Horizontal Line

    // --- Bill Info ---
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    const billNo = `IN-${Date.now().toString().slice(-6)}`;
    doc.text(`Bill No: ${billNo}`, 15, 52);
    // Updated Date Formatting
    doc.text(`Date: ${formatDate(feeData.paymentDate)}`, pageWidth - 50, 52);

    // --- Customer Info ---
    doc.setFont("helvetica", "normal");
    doc.text(`To: ${feeData.studentName} (PRN: ${feeData.prn})`, 15, 62);
    doc.text(`Cell: ${feeData.mobile || '_________________'}`, 15, 70);
    doc.text(`GSTIN: _____________________`, pageWidth - 75, 70);

    // --- Table Structure ---
    doc.setLineWidth(0.2);
    
    // Table Header Row
    doc.rect(15, 78, pageWidth - 30, 10);
    doc.setFont("helvetica", "bold");
    doc.text("Sr. No", 20, 85);
    doc.text("Description", 50, 85);
    doc.text("Amount (Rs)", pageWidth - 45, 85);
    
    // Table Data Row
    doc.rect(15, 88, pageWidth - 30, 25);
    doc.setFont("helvetica", "normal");
    doc.text("1", 24, 100);
    doc.text(`Course Fee - ${feeData.course}`, 50, 100);
    doc.text(`${printAmount}/-`, pageWidth - 40, 100);
    
    // Vertical lines for table columns
    doc.line(40, 78, 40, 113);
    doc.line(pageWidth - 50, 78, pageWidth - 50, 113);

    // --- Totals Section ---
    doc.rect(15, 113, pageWidth - 30, 10);
    doc.setFont("helvetica", "bold");
    doc.text("Total:", pageWidth - 70, 120);
    doc.text(`${printAmount}/-`, pageWidth - 40, 120);

    doc.rect(15, 123, pageWidth - 30, 10);
    doc.text("Grand Total:", pageWidth - 80, 130);
    doc.text(`${printAmount}/-`, pageWidth - 40, 130);
    
    // Vertical line for Totals column
    doc.line(pageWidth - 50, 113, pageWidth - 50, 133);

    // --- Footer Section ---
    doc.setFont("helvetica", "italic");
    const words = numberToWords(printAmount);
    doc.text(`Rupees in Words: ${words} Rupees Only`, 15, 145);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("For: Infynow Software Solutions LLP", pageWidth - 85, 160);
    
    doc.setFont("helvetica", "normal");
    doc.text("Receiver's Signature: ______________________", 15, 180);

    // Save PDF
    doc.save(`${feeData.prn}_Receipt_${billNo}.pdf`);
  };

  // --- ADD FEE (SAVE TO DB) ---
  const handleAddFee = async (e) => {
    e.preventDefault();
    if(!feeData.prn || !feeData.currentPayment || feeData.currentPayment <= 0) {
      return alert("Please enter PRN and a valid Payment Amount");
    }

    const payload = {
      prn: feeData.prn,
      studentName: feeData.studentName,
      amount: feeData.currentPayment, 
      type: "Tuition/General", 
      paymentMode: feeData.paymentMode,
      date: feeData.paymentDate
    };

    try {
      const response = await fetch('http://localhost:5000/api/fees/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok && data.success) { 
        // Automatically download receipt on successful payment
        handleDownloadPDF(feeData.currentPayment);
        
        alert("Fee Payment Saved Successfully! Receipt Downloading...");

        setFeeData(prev => ({
          ...prev,
          alreadyPaid: parseFloat(prev.alreadyPaid) + parseFloat(prev.currentPayment),
          currentPayment: 0 // Reset after saving
        }));
      } else {
        alert("Error: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Server Connection Error");
    }
  };

  // --- HISTORY ---
  const handleHistory = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/fees/history');
      const data = await res.json();
      setHistoryData(data);
      setShowHistory(true);
    } catch (err) { alert("Could not fetch history"); }
  };

  return (
    <div className="fees-container w-100">
      <Card className="fees-card shadow-lg border-0 mb-4">
        {/* Header */}
        <div className="card-header-fees d-flex justify-content-between align-items-center p-4">
          <div>
             <h4 className="mb-1 fw-bold text-white"><FaMoneyCheckAlt className="me-2"/>Fee Collection</h4>
             <small className="text-white-50">Manage student payments</small>
          </div>
          <Button variant="light" size="sm" className="fw-bold px-3 rounded-pill shadow-sm" style={{color: '#2c3e50'}}>
            <FaArrowLeft className="me-1"/> Back to Dashboard
          </Button>
        </div>

        <Card.Body className="p-4 bg-light-gradient">
          <Form>
            
            {/* 1. STUDENT SEARCH SECTION */}
            <div className="section-wrapper mb-4">
              <h6 className="section-title"><FaUserGraduate className="me-2"/>Student Details</h6>
              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>PRN Number</Form.Label>
                    <InputGroup>
                      <Form.Control 
                        name="prn" 
                        value={feeData.prn} 
                        onChange={handleChange} 
                        placeholder="Enter PRN..."
                        className="fw-bold text-primary"
                      />
                      <Button variant="primary" onClick={handleSearch} disabled={loading} className="px-3">
                        {loading ? '...' : <FaSearch />}
                      </Button>
                    </InputGroup>
                  </Form.Group>
                </Col>
                
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Student Name</Form.Label>
                    <Form.Control value={feeData.studentName} readOnly className="bg-white text-dark fw-bold" />
                  </Form.Group>
                </Col>

                <Col md={2}>
                  <Form.Group className="mb-3">
                    <Form.Label>Course</Form.Label>
                    <Form.Control value={feeData.course} readOnly className="bg-white text-dark" />
                  </Form.Group>
                </Col>

                <Col md={2}>
                  <Form.Group className="mb-3">
                    <Form.Label>Year</Form.Label>
                    <Form.Select size="sm" name="academicYear" value={feeData.academicYear} onChange={handleChange} className="py-2">
                      <option>2025-26</option>
                      <option>2026-27</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
            </div>

            {/* 2. PAYMENT DETAILS SECTION */}
            <div className="section-wrapper mb-4">
              <h6 className="section-title"><FaMoneyCheckAlt className="me-2"/>Payment Details</h6>
              <Row className="mb-3">
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-muted small text-uppercase">Total Course Fee</Form.Label>
                    <InputGroup>
                      <InputGroup.Text className="bg-light">₹</InputGroup.Text>
                      <Form.Control value={feeData.totalFees} readOnly className="fw-bold bg-white" />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-muted small text-uppercase">Already Paid</Form.Label>
                    <InputGroup>
                      <InputGroup.Text className="bg-light">₹</InputGroup.Text>
                      <Form.Control value={feeData.alreadyPaid} readOnly className="bg-white text-success fw-bold" />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-success fw-bold small text-uppercase">Current Payment</Form.Label>
                    <InputGroup>
                      <InputGroup.Text className="bg-success text-white border-success">₹</InputGroup.Text>
                      <Form.Control 
                        type="number" 
                        name="currentPayment" 
                        value={feeData.currentPayment} 
                        onChange={handleChange} 
                        className="fw-bold text-success border-success"
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label className="text-danger fw-bold small text-uppercase">Pending Balance</Form.Label>
                    <InputGroup>
                      <InputGroup.Text className="bg-danger text-white border-danger">₹</InputGroup.Text>
                      <Form.Control value={feeData.pendingAmount} readOnly className="bg-white text-danger fw-bold border-danger" />
                    </InputGroup>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Payment Date</Form.Label>
                    <Form.Control type="date" name="paymentDate" value={feeData.paymentDate} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Mode</Form.Label>
                    <Form.Select name="paymentMode" value={feeData.paymentMode} onChange={handleChange}>
                      <option>Cash</option>
                      <option>UPI</option>
                      <option>Bank Transfer</option>
                      <option>Cheque</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group className="mb-3">
                    <Form.Label>Transaction ID (Optional)</Form.Label>
                    <Form.Control name="transactionId" value={feeData.transactionId} onChange={handleChange} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                   <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <div className="mt-0">
                      <Badge bg={feeData.paymentStatus === 'Paid' ? 'success' : 'warning'} className="p-2 fs-6 w-100 rounded-pill">
                        {feeData.paymentStatus}
                      </Badge>
                    </div>
                  </Form.Group>
                </Col>
              </Row>
            </div>

            {/* BUTTONS */}
            <div className="d-flex flex-wrap gap-3 justify-content-start pt-2">
              <Button variant="success" size="lg" className="px-4 shadow-sm" onClick={handleAddFee}>
                <FaPlus className="me-2"/> Collect Fee & Print
              </Button>
              <Button variant="outline-danger" size="lg" className="px-4 shadow-sm" onClick={() => handleDownloadPDF()}>
                <FaFilePdf className="me-2"/> Receipt
              </Button>
              <Button variant="info" size="lg" className="px-4 text-white shadow-sm" onClick={handleHistory}>
                <FaHistory className="me-2"/> History
              </Button>
              <Button variant="secondary" size="lg" className="px-4 shadow-sm" onClick={() => setFeeData(initialFeeState)}>
                <FaUndo className="me-2"/> Reset
              </Button>
            </div>

          </Form>
        </Card.Body>
      </Card>

      {/* HISTORY MODAL */}
      <Modal show={showHistory} onHide={() => setShowHistory(false)} size="lg" centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title><FaHistory className="me-2"/>Fee Transaction History</Modal.Title>
        </Modal.Header>
        <Modal.Body className="bg-light">
          <Table striped hover responsive className="mb-0 bg-white rounded shadow-sm">
            <thead className="bg-dark text-white">
              <tr>
                <th>PRN</th>
                <th>Name</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Mode</th>
              </tr>
            </thead>
            <tbody>
              {historyData.length > 0 ? historyData.map((item, idx) => (
                <tr key={idx}>
                  <td className="fw-bold text-primary">{item.prn}</td>
                  <td>{item.studentName}</td>
                  <td className="fw-bold text-success">₹{item.amount}</td>
                  {/* Updated History Date Formatting */}
                  <td>{formatDate(item.date)}</td>
                  <td><Badge bg="info">{item.paymentMode}</Badge></td>
                </tr>
              )) : (
                <tr><td colSpan="5" className="text-center py-4">No records found.</td></tr>
              )}
            </tbody>
          </Table>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowHistory(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

    </div>
  );
};

export default FeesManagement;