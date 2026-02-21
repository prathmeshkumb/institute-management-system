import React, { useState, useEffect } from 'react';
import { Card, Table, Form, InputGroup, Button, Badge, Row, Col } from 'react-bootstrap';
import { FaSearch, FaEdit, FaTrash, FaSync, FaUserGraduate, FaIdCard } from 'react-icons/fa';
import './styles/Institute.css'; // Using the new CSS for consistent look

const StudentsList = () => {
  // 1. SAFE INITIALIZATION
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch students immediately on load
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      // Changed to 'approved' to match your Server logic
      const response = await fetch('http://localhost:5000/api/students/approved');
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (Array.isArray(data)) {
        setStudents(data);
      } else {
        console.error("API returned invalid data format:", data);
        setStudents([]); 
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]); 
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student? This cannot be undone.")) {
      try {
        await fetch(`http://localhost:5000/api/students/delete/${id}`, { method: 'DELETE' });
        fetchStudents(); // Refresh list after delete
      } catch (err) {
        alert("Failed to delete student");
      }
    }
  };

  // 3. FILTERING LOGIC (PRN or Name)
  const filteredStudents = students.filter(student => 
    (student.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.prn || "").toString().includes(searchTerm)
  );

  return (
    <div className="w-100">
      <Card className="institute-card shadow-sm border-0">
        
        {/* HEADER */}
        <div className="header-inquiry d-flex justify-content-between align-items-center text-white">
          <h4 className="mb-0 fw-bold"><FaUserGraduate className="me-2"/>Approved Student Directory</h4>
          <Button variant="light" size="sm" onClick={fetchStudents} disabled={loading} className="fw-bold">
            <FaSync className={loading ? 'fa-spin me-1' : 'me-1'} /> Refresh List
          </Button>
        </div>

        <Card.Body className="p-4">
          
          {/* SEARCH BAR & COUNT */}
          <Row className="mb-4">
            <Col md={6}>
              <InputGroup size="lg" className="shadow-sm">
                <InputGroup.Text className="bg-white text-primary border-end-0">
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control 
                  type="text" 
                  placeholder="Search by Student Name or PRN..." 
                  className="border-start-0 ps-0"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={6} className="text-end align-self-center">
              <Badge bg="secondary" className="fs-6 px-4 py-2 rounded-pill">
                Total Students: {filteredStudents.length}
              </Badge>
            </Col>
          </Row>

          {/* STUDENTS TABLE */}
          <div className="table-responsive bg-white rounded shadow-sm border">
            <Table hover className="mb-0 align-middle text-start">
              <thead className="bg-dark text-white">
                <tr>
                  <th className="py-3 px-3">PRN</th>
                  <th className="py-3">Student Name</th>
                  <th className="py-3">Department</th>
                  <th className="py-3">Course</th>
                  <th className="py-3">Contact</th>
                  <th className="py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="6" className="text-center py-5">Loading data...</td></tr>
                ) : filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student._id}>
                      {/* PRN COLUMN */}
                      <td className="px-3">
                        <Badge bg="primary" className="p-2"><FaIdCard className="me-1"/>{student.prn}</Badge>
                      </td>
                      
                      {/* NAME COLUMN */}
                      <td className="fw-bold text-dark">{student.name}</td>
                      
                      {/* DEPARTMENT COLUMN */}
                      <td>
                        <span className="fw-bold text-secondary">{student.department || "N/A"}</span>
                      </td>

                      {/* COURSE COLUMN */}
                      <td>
                        <Badge bg="info" text="dark" className="fw-normal">{student.course}</Badge>
                      </td>
                      
                      {/* CONTACT COLUMN */}
                      <td>
                        <div className="fw-bold">{student.mobile}</div>
                        <small className="text-muted">{student.email}</small>
                      </td>
                      
                      {/* ACTIONS COLUMN */}
                      <td className="text-center">
                        <Button variant="outline-primary" size="sm" className="me-2" title="View Details">
                          <FaEdit />
                        </Button>
                        <Button variant="outline-danger" size="sm" title="Delete Student" onClick={() => handleDelete(student._id)}>
                          <FaTrash />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">
                      <h5>No students found</h5>
                      <p>Admit a student from the "Admission Approval" tab to see them here.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>

        </Card.Body>
      </Card>
    </div>
  );
};

export default StudentsList;