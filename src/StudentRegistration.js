import React, { useState } from 'react';
import { Form, Button, Row, Col, Card } from 'react-bootstrap';
import './styles/StudentRegistration.css';

const StudentRegistration = () => {
  const [formData, setFormData] = useState({
    rollNumber: '',
    name: '',       // Renamed from studentName
    dob: '',
    email: '',
    mobile: '',     // Added Student Mobile
    gender: '',
    department: '',
    course: '',
    address: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
    const response = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (response.ok) {
      alert(data.message);
      // Optional: Clear form
      setFormData({
        rollNumber: '', name: '', dob: '', email: '', 
        mobile: '', gender: '', department: '', course: '', address: ''
      });
    } else {
      alert("Error: " + data.error);
    }
  } catch (error) {
    console.error("Connection Error:", error);
    alert("Could not connect to the server.");
  }

    console.log('Registered Data:', formData);
    alert('Student Registration Successful!');
  };

  return (
    <div className="registration-container">
      <Card className="registration-card shadow-sm">
        
        <div className="card-header-custom">
          <h4 className="mb-0 fw-bold text-white">Registration Form</h4>
        </div>
        
        <Card.Body className="p-4">
          <Form onSubmit={handleSubmit}>
            
            {/* ROW 1: Roll No & Name */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="rollNumber">
                  <Form.Label>Roll Number</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="rollNumber" 
                    placeholder="Unique ID"
                    value={formData.rollNumber} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="name">
                  <Form.Label>Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="name" 
                    placeholder="Full Name"
                    value={formData.name} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* ROW 2: DOB & Gender */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="dob">
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control 
                    type="date" 
                    name="dob" 
                    value={formData.dob} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="gender">
                  <Form.Label>Gender</Form.Label>
                  <Form.Select name="gender" value={formData.gender} onChange={handleChange} required>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            {/* ROW 3: Email & Mobile (Student's) */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="email">
                  <Form.Label>Email ID</Form.Label>
                  <Form.Control 
                    type="email" 
                    name="email" 
                    placeholder="student@example.com"
                    value={formData.email} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="mobile">
                  <Form.Label>Mobile Number</Form.Label>
                  <Form.Control 
                    type="tel" 
                    name="mobile" 
                    placeholder="10-digit number"
                    value={formData.mobile} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* ROW 4: Department & Course */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="department">
                  <Form.Label>Department</Form.Label>
                  <Form.Select name="department" value={formData.department} onChange={handleChange} required>
                    <option value="">Select Department</option>
                    <option value="Science">Science</option>
                    <option value="Arts">Arts</option>
                    <option value="Commerce">Commerce</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3 text-start" controlId="course">
                  <Form.Label>Course</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="course" 
                    placeholder="e.g. Computer Science"
                    value={formData.course} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* ROW 5: Address */}
            <Row>
              <Col md={12}>
                <Form.Group className="mb-3 text-start" controlId="address">
                  <Form.Label>Address</Form.Label>
                  <Form.Control 
                    as="textarea"
                    rows={2}
                    name="address" 
                    placeholder="Full Address"
                    value={formData.address} 
                    onChange={handleChange} 
                    required 
                  />
                </Form.Group>
              </Col>
            </Row>

            <hr />
            
            <div className="d-flex justify-content-end">
                <Button type="reset" variant="secondary" className="me-2" onClick={() => setFormData({})}>
                    Clear
                </Button>
                <Button type="submit" className="btn-register text-white px-4">
                    Register
                </Button>
            </div>

          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default StudentRegistration;