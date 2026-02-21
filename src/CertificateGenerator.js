import React, { useState } from 'react';
import { Card, Form, Button, Row, Col, InputGroup } from 'react-bootstrap';
import { FaFilePdf, FaDownload, FaUserGraduate, FaUniversity, FaCalendarAlt } from 'react-icons/fa';
import jsPDF from 'jspdf';
import './styles/CertificateGenerator.css';

// --- IMPORT THE LOGO IMAGE HERE ---
import logo from './logo.png'; 

const CertificateGenerator = () => {
  const [docType, setDocType] = useState('Certificate'); 
  
  const [formData, setFormData] = useState({
    studentName: '',
    collegeName: '',
    prn: '', 
    courseName: 'Web Application Development', 
    startDate: '',
    endDate: '',
    duration: '1 Month',
    issueDate: new Date().toISOString().split('T')[0],
    refNo: 'Infynow/2025/101'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generateDocument = () => {
    if (docType === 'Certificate') {
      generateCertificate();
    } else {
      generateLetter();
    }
  };

  // 1. GENERATE CERTIFICATE (Landscape)
  const generateCertificate = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    // Border
    doc.setLineWidth(2);
    doc.setDrawColor(44, 62, 80); 
    doc.rect(10, 10, 277, 190); 

    // --- ADD LOGO ---
    // x=20, y=20, width=40, height=20 (Adjust size as needed)
    doc.addImage(logo, 'PNG', 20, 20, 40, 20);

    // Header Text
    doc.setFont("helvetica", "bold");
    doc.setFontSize(36);
    doc.setTextColor(44, 62, 80); 
    doc.text("CERTIFICATE", 148.5, 40, { align: "center" });
    
    doc.setFontSize(24);
    doc.setTextColor(211, 84, 0); 
    doc.text("OF APPRECIATION", 148.5, 52, { align: "center" });

    // Ref & Date
    doc.setFont("times", "normal");
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Ref: ${formData.refNo}`, 20, 65);
    doc.text(`Date: ${formData.issueDate}`, 240, 65);

    // Salutation
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("TO WHOMSOEVER IT MAY CONCERN", 148.5, 80, { align: "center" });

    // Body
    doc.setFont("times", "normal");
    doc.setFontSize(14);
    const bodyText = `This is to certify that Mr./Ms. ${formData.studentName}, a student of ${formData.collegeName}, has successfully completed their internship from ${formData.startDate} to ${formData.endDate} at "Infynow Software Solutions LLP".`;
    const projectText = `He/She was able to successfully participate in and accomplish all of the tasks required for the project entitled "${formData.courseName}" through which they showcased great work and team player skills.`;
    const wishText = "We at Infynow Software Solutions LLP have thoroughly enjoyed having them as an intern and we wish them all the best in their future endeavors.";

    const splitBody = doc.splitTextToSize(bodyText, 240);
    const splitProject = doc.splitTextToSize(projectText, 240);
    const splitWish = doc.splitTextToSize(wishText, 240);

    let yPos = 100;
    doc.text(splitBody, 28.5, yPos);
    yPos += (splitBody.length * 7) + 5;
    doc.text(splitProject, 28.5, yPos);
    yPos += (splitProject.length * 7) + 5;
    doc.text(splitWish, 28.5, yPos);

    // Signatory
    doc.setFont("helvetica", "bold");
    doc.text("For Infynow Software Solutions LLP,", 220, 160, { align: "center" });
    doc.text("Ajeet P.", 220, 180, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text("Managing Director", 220, 186, { align: "center" });

    doc.save(`${formData.studentName}_Certificate.pdf`);
  };

  // 2. GENERATE LETTER (Portrait)
  const generateLetter = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // --- ADD LOGO ---
    // Placing it at the top left where "infy Now" text used to be
    // x=15, y=10, width=50, height=25
    doc.addImage(logo, 'PNG', 15, 10, 50, 25);

    // Removed the manual text drawing for "infy Now" since the image has it
    // doc.text("infy Now", 20, 25); <-- REMOVED

    // Divider Line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 38, 190, 38);

    // Student Details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    let y = 55;
    doc.text(`Name: ${formData.studentName}`, 20, y);
    doc.text(`PRN: ${formData.prn}`, 20, y + 7);
    doc.text(`College: ${formData.collegeName}`, 20, y + 14);
    doc.text(`Date: ${formData.issueDate}`, 150, y + 14);

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("LETTER OF INTERNSHIP ACCEPTANCE", 105, 90, { align: "center" });
    doc.setLineWidth(0.5);
    doc.line(60, 92, 150, 92); 

    // Body
    doc.setFont("times", "normal");
    doc.setFontSize(12);
    doc.text(`Dear ${formData.studentName},`, 20, 105);

    const p1 = "We are delighted to offer you the opportunity to join Infynow Software Solutions LLP as an intern. This internship program is designed to provide you with hands-on experience and professional development within the dynamic environment of our organization.";
    const splitP1 = doc.splitTextToSize(p1, 170);
    doc.text(splitP1, 20, 115);

    y = 115 + (splitP1.length * 6) + 10;
    doc.setFont("helvetica", "bold");
    doc.text("Program Details:", 20, y);
    
    doc.setFont("times", "normal");
    y += 8;
    doc.text(`Duration: ${formData.duration}`, 30, y);
    doc.text(`Start Date: ${formData.startDate}`, 30, y + 7);
    doc.text(`End Date: ${formData.endDate}`, 30, y + 14);

    y += 25;
    const p2 = "You should note that any information and data collected from you during the course of the internship should be kept confidential at all times. Your duties and assignments will be explained to you on your first day.";
    const splitP2 = doc.splitTextToSize(p2, 170);
    doc.text(splitP2, 20, y);

    y += (splitP2.length * 6) + 15;
    doc.text("We appreciate your interest in Infynow Software Solutions LLP and offer a very warm welcome.", 20, y);

    y += 30;
    doc.setFont("helvetica", "bold");
    doc.text("Yours Sincerely,", 20, y);
    doc.text("Shankar P.", 20, y + 20);
    doc.setFont("helvetica", "normal");
    doc.text("(Human Resource)", 20, y + 26);

    doc.save(`${formData.studentName}_Internship_Letter.pdf`);
  };

  return (
    <div className="certificate-container">
      <Card className="shadow-sm border-0">
        <div className="card-header-cert text-white p-3 d-flex justify-content-between align-items-center">
          <h4 className="mb-0"><FaFilePdf className="me-2"/>Document Generator</h4>
          <div className="btn-group">
             <Button 
               variant={docType === 'Certificate' ? 'light' : 'outline-light'} 
               size="sm" onClick={() => setDocType('Certificate')} className="fw-bold"
             >Certificate</Button>
             <Button 
               variant={docType === 'Letter' ? 'light' : 'outline-light'} 
               size="sm" onClick={() => setDocType('Letter')} className="fw-bold"
             >Internship Letter</Button>
          </div>
        </div>
        
        <Card.Body className="p-4">
          <Row>
            <Col md={12}>
              <h5 className="mb-3 text-secondary border-bottom pb-2">
                {docType === 'Certificate' ? 'Completion Certificate Details' : 'Offer Letter Details'}
              </h5>
              <Form>
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                        <Form.Label>Student Name</Form.Label>
                        <InputGroup>
                            <InputGroup.Text><FaUserGraduate/></InputGroup.Text>
                            <Form.Control name="studentName" value={formData.studentName} onChange={handleChange} placeholder="e.g. Satish Potadar" />
                        </InputGroup>
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                        <Form.Label>College / University</Form.Label>
                        <InputGroup>
                            <InputGroup.Text><FaUniversity/></InputGroup.Text>
                            <Form.Control name="collegeName" value={formData.collegeName} onChange={handleChange} placeholder="e.g. Jain College" />
                        </InputGroup>
                        </Form.Group>
                    </Col>
                </Row>

                <Row>
                    {docType === 'Letter' && (
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>PRN Number</Form.Label>
                                <Form.Control name="prn" value={formData.prn} onChange={handleChange} placeholder="e.g. 2022011..." />
                            </Form.Group>
                        </Col>
                    )}
                    {docType === 'Certificate' && (
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Project / Course Name</Form.Label>
                                <Form.Control name="courseName" value={formData.courseName} onChange={handleChange} />
                            </Form.Group>
                        </Col>
                    )}
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Date of Issue</Form.Label>
                            <Form.Control type="date" name="issueDate" value={formData.issueDate} onChange={handleChange} />
                        </Form.Group>
                    </Col>
                </Row>

                <Row>
                    <Col md={4}>
                        <Form.Group className="mb-3">
                            <Form.Label>Start Date</Form.Label>
                            <Form.Control type="date" name="startDate" value={formData.startDate} onChange={handleChange} />
                        </Form.Group>
                    </Col>
                    <Col md={4}>
                        <Form.Group className="mb-3">
                            <Form.Label>End Date</Form.Label>
                            <Form.Control type="date" name="endDate" value={formData.endDate} onChange={handleChange} />
                        </Form.Group>
                    </Col>
                    <Col md={4}>
                        <Form.Group className="mb-3">
                            <Form.Label>Duration Text</Form.Label>
                            <InputGroup>
                                <InputGroup.Text><FaCalendarAlt/></InputGroup.Text>
                                <Form.Control name="duration" value={formData.duration} onChange={handleChange} placeholder="e.g. 11 Months" />
                            </InputGroup>
                        </Form.Group>
                    </Col>
                </Row>

                <Button variant={docType === 'Certificate' ? "success" : "primary"} className="w-100 fw-bold mt-3" onClick={generateDocument}>
                  <FaDownload className="me-2"/> 
                  {docType === 'Certificate' ? "Generate Certificate (Landscape)" : "Generate Internship Letter (Portrait)"}
                </Button>
              </Form>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
};

export default CertificateGenerator;