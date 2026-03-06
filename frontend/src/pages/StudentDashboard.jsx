import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FaCalendarAlt, FaSignOutAlt, FaEye } from 'react-icons/fa';
import axios from '../lib/axios';
import toast from 'react-hot-toast';
import { formatDate, formatTime } from '../lib/util';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [student, setStudent] = useState(null);
  const [exams, setExams] = useState([]); // Student ke apne exams (report cards)
  const [timetable, setTimetable] = useState([]); // Saare upcoming exams
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    let email = params.get('email');
    
    console.log('Email from URL:', email);
    
    if (!email) {
      const savedStudent = localStorage.getItem('student');
      if (savedStudent) {
        const studentData = JSON.parse(savedStudent);
        email = studentData.email;
        setStudent(studentData);
      }
    }
    
    if (!email) {
      navigate('/student/login');
      return;
    }

    fetchStudentData(email);
  }, [location]);

  const fetchStudentData = async (email) => {
    try {
      setLoading(true);
      
      console.log('Fetching data for email:', email);
      
      // Fetch all exams
      const examsRes = await axios.get('/exams');
      console.log('All exams:', examsRes.data);
      
      // STUDENT KE APNE EXAMS (REPORT CARDS)
      // Sirf wahi exams jinka studentEmail is email se match kare
      const studentExams = examsRes.data.filter(exam => {
        // Case insensitive comparison
        const examEmail = exam.studentEmail?.toLowerCase().trim();
        const studentEmail = email.toLowerCase().trim();
        
        console.log(`Comparing: ${examEmail} with ${studentEmail}`);
        
        return examEmail === studentEmail;
      });
      
      console.log('Found student exams:', studentExams);
      setExams(studentExams);
      
      // TIMETABLE - Saare upcoming exams (public view)
      const now = new Date();
      const upcomingExams = examsRes.data.filter(exam => 
        new Date(exam.examdate) > now
      ).sort((a, b) => new Date(a.examdate) - new Date(b.examdate));
      
      setTimetable(upcomingExams);
      
      // Student info set karo
      if (studentExams.length > 0) {
        // Pehle exam se student name lo
        setStudent({
          name: studentExams[0].studentName || email.split('@')[0],
          email: email
        });
      } else {
        setStudent({
          name: email.split('@')[0],
          email: email
        });
      }
      
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('student');
    navigate('/');
  };

  const getStatusBadge = (score) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-blue-100 text-blue-800';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const calculateAverage = () => {
    if (exams.length === 0) return 0;
    const total = exams.reduce((sum, exam) => sum + (exam.Average_Score || 0), 0);
    return (total / exams.length).toFixed(2);
  };

  const totalAttempts = exams.reduce((sum, exam) => sum + (exam.total_Attempt || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8 px-4">
        <div className="container mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Welcome, {student?.name}!</h1>
            <p className="opacity-90 mt-1">{student?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm">My Subjects</h3>
            <p className="text-3xl font-bold text-blue-600">{exams.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm">My Average Score</h3>
            <p className="text-3xl font-bold text-green-600">{calculateAverage()}%</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm">My Total Attempts</h3>
            <p className="text-3xl font-bold text-purple-600">{totalAttempts}</p>
          </div>
        </div>

        {/* MY REPORT CARDS SECTION - Sirf student ke exams */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6">📄 My Report Cards</h2>
          
          {exams.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-500 text-lg">No report cards available</p>
              <p className="text-gray-400 mt-2">Check back later or contact your teacher</p>
              
              {/* Debug info - remove in production */}
              <div className="mt-4 p-4 bg-yellow-50 text-left text-sm">
                <p className="font-bold">Debug Info:</p>
                <p>Your Email: {student?.email}</p>
                <p>Exams found: {exams.length}</p>
                <button 
                  onClick={() => fetchStudentData(student?.email)}
                  className="mt-2 bg-blue-500 text-white px-4 py-2 rounded"
                >
                  Refresh
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exams.map(exam => (
                <div key={exam._id} className="border rounded-lg p-4 hover:shadow-lg transition">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-lg">{exam.subject}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusBadge(exam.Average_Score)}`}>
                      {exam.Average_Score}%
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Date:</span>
                      <span className="font-medium">{formatDate(exam.examdate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Marks:</span>
                      <span className="font-medium">{exam.marks_Attempt}/{exam.totalMarks}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Attempts:</span>
                      <span className="font-medium">{exam.total_Attempt}/3</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status:</span>
                      <span className={exam.Average_Score >= 40 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                        {exam.Average_Score >= 40 ? 'PASSED' : 'FAILED'}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/student/report/${exam._id}`}
                    className="block w-full text-center bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                  >
                    View Full Report
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PUBLIC TIMETABLE SECTION - Saare exams */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <FaCalendarAlt className="text-blue-600" /> Exam Timetable (All Exams)
          </h2>

          {timetable.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No upcoming exams scheduled</p>
            </div>
          ) : (
            <div className="space-y-4">
              {timetable.map(exam => (
                <div key={exam._id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold">{exam.subject}</h3>
                      <p className="text-sm text-gray-600">
                        {formatDate(exam.examdate)} at{' '}
                        {formatTime(exam.examdate)}
                      </p>
                    </div>
                    <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {exam.duration} min
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;