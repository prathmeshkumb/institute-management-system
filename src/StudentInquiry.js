import React, { useState } from 'react';
import { Card, Form, Button, Row, Col } from 'react-bootstrap';
import { FaUserEdit, FaPaperPlane } from 'react-icons/fa';
import './styles/Institute.css';

const StudentInquiry = () => {
  const [formData, setFormData] = useState({
    prn: '', 
    fullName: '',
    gender: 'Male',
    college: '',
    course: 'Full Stack Development',
    department: 'IT', 
    duration: '', 
    address: '',
    mobile: '',
    email: '' 
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!formData.prn || !formData.fullName) return alert("PRN and Name are required!");

    try {
      const res = await fetch('http://localhost:5000/api/inquiry/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ Inquiry Saved Successfully!");
        setFormData({ 
          prn: '', fullName: '', gender: 'Male', college: '', course: 'Full Stack Development', 
          department: 'IT', duration: '', address: '', mobile: '', email: '' 
        });
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) { alert("Server Error"); }
  };

  return (
    <div className="w-100">
      <Card className="institute-card">
        <div className="header-inquiry">
          <h4 className="mb-0"><FaUserEdit className="me-2"/>New Student Inquiry</h4>
          <small>Register student details to generate PRN</small>
        </div>
        <Card.Body className="p-4">
          <Form onSubmit={handleSubmit}>
            
            {/* SINGLE ROW WRAPPER FOR 2-COLUMN GRID */}
            <Row>
              
              {/* 1. PRN */}
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>PRN Number</Form.Label>
                  <Form.Control 
                    name="prn" 
                    value={formData.prn} 
                    onChange={handleChange} 
                    placeholder="e.g. 2025001" 
                    required 
                    className="fw-bold text-primary"
                  />
                </Form.Group>
              </Col>

              {/* 2. Full Name */}
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Student Full Name</Form.Label>
                  <Form.Control 
                    name="fullName" 
                    value={formData.fullName} 
                    onChange={handleChange} 
                    placeholder="Enter full name" 
                    required 
                  />
                </Form.Group>
              </Col>

              {/* 3. Gender */}
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Gender</Form.Label>
                  <Form.Select name="gender" value={formData.gender} onChange={handleChange}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              {/* 4. College */}
              <Col md={6}>
                 <Form.Group className="mb-3">
                   <Form.Label>College Name</Form.Label>
                   <Form.Control name="college" value={formData.college} onChange={handleChange} />
                 </Form.Group>
              </Col>

              {/* 5. Mobile */}
              <Col md={6}>
                 <Form.Group className="mb-3">
                   <Form.Label>Contact Mobile</Form.Label>
                   <Form.Control name="mobile" value={formData.mobile} onChange={handleChange} placeholder="10-digit number" />
                 </Form.Group>
              </Col>

              {/* 6. Email (Added back to balance the grid) */}
              <Col md={6}>
                 <Form.Group className="mb-3">
                   <Form.Label>Email Address</Form.Label>
                   <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} placeholder="name@example.com" />
                 </Form.Group>
              </Col>

              {/* 7. Department */}
              <Col md={6}>
                 <Form.Group className="mb-3">
                    <Form.Label>Department</Form.Label>
                    <Form.Select name="department" value={formData.department} onChange={handleChange}>
                      <option>IT (Information Technology)</option>
                      <option>CS (Computer Science)</option>
                      <option>Management</option>
                      <option>Commerce</option>
                      <option>Civil</option>
                      <option>Mechanical</option>
                    </Form.Select>
                 </Form.Group>
              </Col>

              {/* 8. Course */}
              <Col md={6}>
                 <Form.Group className="mb-3">
                    <Form.Label>Course</Form.Label>
                    <Form.Select name="course" value={formData.course} onChange={handleChange}>
                      <option>Full Stack Development</option>
                      <option>Java Programming</option>
                      <option>Python Data Science</option>
                      <option>Digital Marketing</option>
                      <option>Web Design</option>
                    </Form.Select>
                 </Form.Group>
              </Col>

              {/* 9. Duration (Text) */}
              <Col md={6}>
                 <Form.Group className="mb-3">
                    <Form.Label>Duration OF Months</Form.Label>
                    <Form.Control 
                      name="duration" 
                      value={formData.duration} 
                      onChange={handleChange} 
                      placeholder="e.g. 6 Months" 
                    />
                 </Form.Group>
              </Col>

              {/* 10. Address */}
              <Col md={6}>
                <Form.Group className="mb-4">
                  <Form.Label>Full Address</Form.Label>
                  <Form.Control 
                    as="textarea" 
                    rows={1} 
                    name="address" 
                    value={formData.address} 
                    onChange={handleChange} 
                  />
                </Form.Group>
              </Col>

            </Row>

            <div className="text-end">
              <Button type="submit" className="btn-submit text-white w-25">
                <FaPaperPlane className="me-2"/> Save Inquiry
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default StudentInquiry;