import React, { useState } from 'react';
import { Form, Button, Container, Card, Alert, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import './styles/Login.css';

const Login = () => {
  const [view, setView] = useState('login'); // 'login', 'register', 'forgot'
  
  // Form States
  const [role, setRole] = useState('Admin'); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState(''); 
  const [confirmPassword, setConfirmPassword] = useState(''); 
  const [fullName, setFullName] = useState(''); 

  // UI States
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // --- 1. HANDLE LOGIN ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role })
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem('user', JSON.stringify(data.user));
        alert("Login Successful!");
        if (data.user && data.user.role === 'Student') navigate('/student-dashboard');
        else navigate('/dashboard');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Server Error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  // --- 2. HANDLE REGISTRATION ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role, fullName })
      });

      const data = await res.json();

      if (data.success) {
        setSuccess('Registration Successful! Please Login.');
        // Clear form
        setUsername(''); setPassword(''); setEmail(''); setFullName(''); setConfirmPassword('');
        setTimeout(() => setView('login'), 2000);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Registration Failed. Server Error.");
    } finally {
      setLoading(false);
    }
  };

  // --- 3. HANDLE DIRECT PASSWORD RESET (No Email Sent) ---
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      return setError('New passwords do not match.');
    }

    setLoading(true);
    try {
      // Calls the new direct reset route
      const res = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: username, 
          email: email, 
          newPassword: password 
        })
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(data.message);
        // Redirect to login after 2 seconds
        setTimeout(() => {
          setView('login');
          setUsername(''); setPassword(''); setEmail(''); setConfirmPassword('');
          setSuccess('');
        }, 2000);
      } else {
        setError(data.message); // e.g., "Invalid Username or Email"
      }
    } catch (err) {
      setError("Request Failed. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="login-container">
      <Card className="login-card">
        <div className="card-body">
          
          <div className="text-center">
            <h2 className="header-title">
              {view === 'login' && 'Welcome Back'}
              {view === 'register' && 'Create Account'}
              {view === 'forgot' && 'Reset Password'}
            </h2>
            <p className="header-subtitle">
              {view === 'forgot' 
                ? 'Verify details to set a new password' 
                : 'Institute Management System'}
            </p>
          </div>

          {error && <Alert variant="danger" className="p-2 text-center small">{error}</Alert>}
          {success && <Alert variant="success" className="p-2 text-center small">{success}</Alert>}

          {/* --- LOGIN VIEW --- */}
          {view === 'login' && (
            <Form onSubmit={handleLogin}>
              <Form.Group className="mb-3">
                <Form.Label>Login As</Form.Label>
                <Form.Select 
                  value={role} onChange={(e) => setRole(e.target.value)} 
                  className="custom-select"
                >
                  <option value="Admin">Admin</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Student">Student</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Username</Form.Label>
                <Form.Control 
                  type="text" required 
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="custom-input"
                  placeholder="Enter username"
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label>Password</Form.Label>
                <Form.Control 
                  type="password" required 
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="custom-input"
                  placeholder="Enter password"
                />
              </Form.Group>

              <div className="d-grid">
                <Button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Logging in...' : 'Sign In'}
                </Button>
              </div>

              <div className="text-center mt-3 d-flex justify-content-between">
                <button type="button" className="btn-link-custom" onClick={() => {
                  setView('forgot'); setError(''); setSuccess(''); setUsername(''); setEmail(''); setPassword('');
                }}>Forgot Password?</button>
                <button type="button" className="btn-link-custom" onClick={() => {
                  setView('register'); setError(''); setSuccess('');
                }}>New Registration</button>
              </div>
            </Form>
          )}

          {/* --- REGISTER VIEW --- */}
          {view === 'register' && (
            <Form onSubmit={handleRegister}>
              <Form.Group className="mb-3">
                <Form.Label>Role</Form.Label>
                <Form.Select 
                  value={role} onChange={(e) => setRole(e.target.value)} 
                  className="custom-select"
                >
                  <option value="Admin">Admin</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Student">Student</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control 
                  type="text" required 
                  value={fullName} onChange={(e) => setFullName(e.target.value)}
                  className="custom-input"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Username</Form.Label>
                <Form.Control 
                  type="text" required 
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="custom-input"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control 
                  type="email" required 
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="custom-input"
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control 
                      type="password" required 
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      className="custom-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Confirm</Form.Label>
                    <Form.Control 
                      type="password" required 
                      value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                      className="custom-input"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-grid">
                <Button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Registering...' : 'Register Now'}
                </Button>
              </div>

              <div className="text-center mt-3">
                <span className="text-muted small">Already have an account? </span>
                <button type="button" className="btn-link-custom" onClick={() => setView('login')}>Sign In</button>
              </div>
            </Form>
          )}

          {/* --- FORGOT / DIRECT RESET VIEW --- */}
          {view === 'forgot' && (
            <Form onSubmit={handleResetPassword}>
              <Form.Group className="mb-3">
                <Form.Label>Username</Form.Label>
                <Form.Control 
                  type="text" required placeholder="Verify your username"
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="custom-input"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Registered Email</Form.Label>
                <Form.Control 
                  type="email" required placeholder="Verify your email"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="custom-input"
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-4">
                    <Form.Label>New Password</Form.Label>
                    <Form.Control 
                      type="password" required placeholder="New password"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      className="custom-input"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-4">
                    <Form.Label>Confirm</Form.Label>
                    <Form.Control 
                      type="password" required placeholder="Confirm"
                      value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                      className="custom-input"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-grid">
                <Button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Processing...' : 'Reset Password'}
                </Button>
              </div>

              <div className="text-center mt-3">
                <button type="button" className="btn-link-custom" onClick={() => setView('login')}>Back to Login</button>
              </div>
            </Form>
          )}

        </div>
      </Card>
    </Container>
  );
};

export default Login;