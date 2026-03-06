import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUserGraduate, FaChalkboardTeacher } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Login = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name || !email) {
      toast.error('Please enter both name and email');
      return;
    }
    
    setLoading(true);
    
    const success = await login(name, email, role);
    
    if (success) {
      navigate(role === 'teacher' ? '/teacher' : '/student');
    }
    
    setLoading(false);
  };

  // Exact demo credentials
  const fillTeacherDemo = () => {
    setName('Teacher Demo');
    setEmail('teacher@demo.com');
    setRole('teacher');
  };

  const fillStudentDemo = () => {
    setName('Student Demo');
    setEmail('student@demo.com');
    setRole('student');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="card w-96 bg-base-100 shadow-2xl">
        <div className="card-body">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-primary">Online Examination System</h2>
            <p className="text-gray-500 mt-2">Please login to continue</p>
          </div>

          {/* Role Selection */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setRole('student')}
              className={`btn flex-1 ${role === 'student' ? 'btn-primary' : 'btn-soft'}`}
            >
              <FaUserGraduate className="mr-2" />
              STUDENT
            </button>
            <button
              onClick={() => setRole('teacher')}
              className={`btn flex-1 ${role === 'teacher' ? 'btn-primary' : 'btn-soft'}`}
            >
              <FaChalkboardTeacher className="mr-2" />
              TEACHER
            </button>
          </div>

          {/* Demo Buttons */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={fillTeacherDemo}
              className="btn btn-sm btn-outline btn-primary flex-1"
            >
              TEACHER DEMO
            </button>
            <button
              onClick={fillStudentDemo}
              className="btn btn-sm btn-outline btn-secondary flex-1"
            >
              STUDENT DEMO
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Full Name</span>
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                className="input input-bordered"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-control mt-4">
              <label className="label">
                <span className="label-text font-medium">Email Address</span>
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                className="input input-bordered"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-control mt-6">
              <button
                type="submit"
                className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
                disabled={loading}
              >
                {loading ? 'LOGGING IN...' : 'LOGIN'}
              </button>
            </div>
          </form>

          <div className="divider">OR</div>
          
          <p className="text-sm text-center text-gray-500">
            Click on demo buttons above for quick access
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;