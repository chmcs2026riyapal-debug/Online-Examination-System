import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaUser, FaEnvelope, FaCalendarAlt, FaEye } from 'react-icons/fa';
import axios from '../lib/axios';
import toast from 'react-hot-toast';
import { formatDate, formatTime } from '../lib/util';

const StudentLogin = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [timetable, setTimetable] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      const response = await axios.get('/exams');
      setTimetable(response.data);
    } catch (error) {
      console.error('Fetch error:', error);
      // Demo data
      setTimetable([
        { _id: '1', subject: 'Mathematics', examdate: '2026-03-10T10:00:00', duration: 60 },
        { _id: '2', subject: 'Science', examdate: '2026-03-12T09:30:00', duration: 90 },
        { _id: '3', subject: 'English', examdate: '2026-03-15T11:00:00', duration: 60 },
        { _id: '4', subject: 'History', examdate: '2026-03-18T13:00:00', duration: 120 },
        { _id: '5', subject: 'Mathematics', examdate: '2026-03-20T10:00:00', duration: 60 }
      ]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name || !email) {
      toast.error('Please enter your name and email');
      return;
    }

    setLoading(true);

    try {
      // Check if student exists
      const response = await axios.get('/users');
      const student = response.data.find(u => 
        u.role === 'student' &&
        u.name?.toLowerCase() === name.toLowerCase() &&
        u.email?.toLowerCase() === email.toLowerCase()
      );

      if (student) {
        // Store student info
        localStorage.setItem('student', JSON.stringify(student));
        toast.success(`Welcome ${student.name}!`);
        navigate(`/student/dashboard?email=${student.email}`);
      } else {
        toast.error('Student not found. Please check your name and email.');
      }
    } catch (error) {
      console.error('Login error:', error);
      // Demo mode
      const demoStudent = {
        _id: 'demo-student',
        name: name,
        email: email,
        role: 'student'
      };
      localStorage.setItem('student', JSON.stringify(demoStudent));
      toast.success('Demo login successful!');
      navigate(`/student/dashboard?email=${email}`);
    } finally {
      setLoading(false);
    }
  };

  const groupByDate = () => {
    const grouped = {};
    timetable.forEach(exam => {
      const date = formatDate(exam.examdate);
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(exam);
    });
    return grouped;
  };

  const groupedTimetable = groupByDate();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-12 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">Online Examination System</h1>
          <p className="text-xl opacity-90">Student Portal</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Login Form */}
          <div>
            <div className="bg-white rounded-lg shadow-xl p-8">
              <h2 className="text-2xl font-bold mb-6 text-center">Student Login</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                    <FaUser className="text-gray-400" /> Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                    <FaEnvelope className="text-gray-400" /> Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2 text-lg font-semibold"
                >
                  <FaEye /> {loading ? 'VERIFYING...' : 'VIEW MY REPORT CARD'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link to="/" className="text-blue-600 hover:text-blue-800 text-sm">
                  ← Back to Home
                </Link>
              </div>

              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Demo Credentials:</strong><br />
                  Name: Student Demo<br />
                  Email: student@demo.com
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Timetable View */}
          <div>
            <div className="bg-white rounded-lg shadow-xl p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaCalendarAlt className="text-blue-600" /> Exam Timetable
              </h2>

              {Object.keys(groupedTimetable).length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No exams scheduled</p>
                </div>
              ) : (
                <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                  {Object.entries(groupedTimetable).map(([date, dayExams]) => (
                    <div key={date} className="border-l-4 border-blue-500 pl-4">
                      <h3 className="font-bold text-lg mb-3 text-blue-600">{date}</h3>
                      <div className="space-y-2">
                        {dayExams.map(exam => (
                          <div key={exam._id} className="flex justify-between items-center p-3 bg-gray-50 rounded hover:bg-gray-100 transition">
                            <div>
                              <span className="font-medium">{exam.subject}</span>
                              <span className="text-sm text-gray-500 ml-4">
                                {formatTime(exam.examdate)}
                              </span>
                            </div>
                            <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                              {exam.duration} min
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 text-sm text-gray-500 text-center">
                <p>Timetable is view-only. Login to access your report cards.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;