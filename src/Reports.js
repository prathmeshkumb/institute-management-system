import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table } from 'react-bootstrap';
import './styles/Reports.css';

const Reports = () => {
  // Live summary values
  const [totalStudents, setTotalStudents] = useState(0);
  const [pendingInquiries, setPendingInquiries] = useState(0);
  const [todayAttendance, setTodayAttendance] = useState('N/A');

  const [recentFees, setRecentFees] = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        // Fees
        const resFees = await fetch('http://localhost:5000/api/fees/history');
        const dataFees = await resFees.json();
        if (Array.isArray(dataFees)) setRecentFees(dataFees.slice(0, 5));

        // Students count
        const resStudents = await fetch('http://localhost:5000/api/students/approved');
        const dataStudents = await resStudents.json();
        setTotalStudents(Array.isArray(dataStudents) ? dataStudents.length : 0);

        // Pending inquiries
        const resPending = await fetch('http://localhost:5000/api/inquiry/pending');
        const dataPending = await resPending.json();
        const pendingArr = (dataPending && dataPending.data) ? dataPending.data : [];
        setPendingInquiries(pendingArr.length);

        // Today's attendance (use same default class as dashboard)
        const today = new Date().toISOString().split('T')[0];
        const defaultClass = 'Class 10';
        const resAtt = await fetch(`http://localhost:5000/api/attendance/${today}/${defaultClass}`);
        const dataAtt = await resAtt.json();
        const records = dataAtt?.records || [];
        if (records.length > 0) {
          const present = records.filter(r => r.status === 'Present').length;
          setTodayAttendance(Math.round((present / records.length) * 100) + '%');
        } else {
          setTodayAttendance('N/A');
        }
      } catch (err) {
        console.error('Failed to load reports data:', err);
      }
    };
    fetchAll();
  }, []);

  return (
    <Container className="reports-page py-4">
      <h2 className="mb-4">System Reports</h2>

      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <Card className="shadow-sm report-card">
            <Card.Body>
              <Card.Title>Total Students</Card.Title>
              <h3>{totalStudents}</h3>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card className="shadow-sm report-card">
            <Card.Body>
              <Card.Title>Pending Inquiries</Card.Title>
              <h3>{pendingInquiries}</h3>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card className="shadow-sm report-card">
            <Card.Body>
              <Card.Title>Today's Attendance</Card.Title>
              <h3>{todayAttendance}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title>Recent Fee Payments</Card.Title>
              <Table hover responsive className="mt-3">
                <thead>
                  <tr>
                    <th>PRN</th>
                    <th>Name</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentFees.length > 0 ? recentFees.map((f, i) => (
                    <tr key={i}>
                      <td>{f.prn}</td>
                      <td>{f.studentName || f.name || '—'}</td>
                      <td>₹{Number(f.amount).toLocaleString()}</td>
                      <td>{new Date(f.date).toLocaleDateString()}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="4" className="text-center text-muted py-4">No fee records found.</td></tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Reports;
