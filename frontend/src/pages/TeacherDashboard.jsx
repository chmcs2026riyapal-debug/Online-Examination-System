import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaFileAlt, FaClock, FaCalendarAlt, FaUsers, 
  FaEye, FaSearch, FaEdit, FaTrash, FaChartLine,
  FaFileInvoice, FaSignOutAlt, FaUser
} from 'react-icons/fa';
import axios from '../lib/axios';
import toast from 'react-hot-toast';
import { formatDate, formatTime } from '../lib/util';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [showStudents, setShowStudents] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('name');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showStudentDetails, setShowStudentDetails] = useState(false);
  const [sortBy, setSortBy] = useState('date');
  const [filterSubject, setFilterSubject] = useState('all');
  
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalExams: 0,
    averageScore: 0,
    totalReportCards: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (students.length > 0) {
      filterStudents();
    }
    if (exams.length > 0) {
      filterReportCards();
    }
  }, [searchTerm, searchBy, students, exams, filterSubject, sortBy]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const examsRes = await axios.get('/exams');
      const usersRes = await axios.get('/users');
      const studentsList = usersRes.data.filter(u => u.role === 'student');
      
      const studentNameMap = {};
      studentsList.forEach(s => {
        studentNameMap[s.email] = s.name;
        studentNameMap[s._id] = s.name;
      });
      
      const examsWithNames = examsRes.data.map(exam => {
        let studentName = 'Unknown';
        let studentEmail = exam.studentEmail || 'unknown@email.com';
        
        if (exam.studentName) {
          studentName = exam.studentName;
        } 
        else if (exam.studentEmail && studentNameMap[exam.studentEmail]) {
          studentName = studentNameMap[exam.studentEmail];
        }
        else if (exam.studentId && studentNameMap[exam.studentId]) {
          studentName = studentNameMap[exam.studentId];
        }
        else if (exam.studentEmail) {
          studentName = exam.studentEmail.split('@')[0];
        }
        
        return {
          ...exam,
          studentName: studentName,
          studentEmail: studentEmail
        };
      });
      
      setExams(examsWithNames);
      setFilteredExams(examsWithNames);
      
      const studentsWithAvg = studentsList.map(student => {
        const studentExams = examsWithNames.filter(exam => 
          exam.studentEmail === student.email
        );
        
        const totalPercentage = studentExams.reduce((sum, exam) => sum + (exam.Average_Score || 0), 0);
        const avgPercentage = studentExams.length > 0 ? (totalPercentage / studentExams.length).toFixed(2) : '0.00';
        
        return {
          ...student,
          averageScore: avgPercentage,
          examCount: studentExams.length,
          exams: studentExams
        };
      });
      
      setStudents(studentsWithAvg);
      setFilteredStudents(studentsWithAvg);
      
      const totalScore = examsWithNames.reduce((sum, exam) => sum + (exam.Average_Score || 0), 0);
      const avgScore = examsWithNames.length > 0 ? (totalScore / examsWithNames.length).toFixed(2) : '0.00';
      
      setStats({
        totalStudents: studentsList.length,
        totalExams: examsWithNames.length,
        averageScore: avgScore,
        totalReportCards: examsWithNames.length
      });
      
    } catch (error) {
      console.error('Fetch error:', error);
      
      const demoExams = [
        { _id: 'e1', subject: 'Mathematics', examdate: '2026-02-15T11:02:00', duration: 60, studentEmail: 'john@example.com', studentName: 'John Doe', Average_Score: 85, marks_Attempt: 85, totalMarks: 100, total_Attempt: 1 },
        { _id: 'e2', subject: 'Science', examdate: '2026-02-15T11:33:58', duration: 60, studentEmail: 'john@example.com', studentName: 'John Doe', Average_Score: 78, marks_Attempt: 78, totalMarks: 100, total_Attempt: 1 },
        { _id: 'e3', subject: 'English', examdate: '2026-02-16T10:00:00', duration: 90, studentEmail: 'john@example.com', studentName: 'John Doe', Average_Score: 92, marks_Attempt: 92, totalMarks: 100, total_Attempt: 1 },
        { _id: 'e4', subject: 'Mathematics', examdate: '2026-02-15T11:02:00', duration: 60, studentEmail: 'jane@example.com', studentName: 'Jane Smith', Average_Score: 75, marks_Attempt: 75, totalMarks: 100, total_Attempt: 1 },
        { _id: 'e5', subject: 'Science', examdate: '2026-02-15T11:33:58', duration: 60, studentEmail: 'jane@example.com', studentName: 'Jane Smith', Average_Score: 68, marks_Attempt: 68, totalMarks: 100, total_Attempt: 1 }
      ];
      
      const demoStudents = [
        { _id: '1', name: 'John Doe', email: 'john@example.com', role: 'student' },
        { _id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'student' },
        { _id: '3', name: 'Bob Johnson', email: 'bob@example.com', role: 'student' },
        { _id: '4', name: 'Alice Brown', email: 'alice@example.com', role: 'student' }
      ];
      
      setExams(demoExams);
      setFilteredExams(demoExams);
      
      const studentsWithAvg = demoStudents.map(student => {
        const studentExams = demoExams.filter(exam => exam.studentEmail === student.email);
        const totalPercentage = studentExams.reduce((sum, exam) => sum + (exam.Average_Score || 0), 0);
        const avgPercentage = studentExams.length > 0 ? (totalPercentage / studentExams.length).toFixed(2) : '0.00';
        
        return {
          ...student,
          averageScore: avgPercentage,
          examCount: studentExams.length,
          exams: studentExams
        };
      });
      
      setStudents(studentsWithAvg);
      setFilteredStudents(studentsWithAvg);
      
      setStats({
        totalStudents: demoStudents.length,
        totalExams: demoExams.length,
        averageScore: '78.5',
        totalReportCards: demoExams.length
      });
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    if (!searchTerm.trim()) {
      setFilteredStudents(students);
      return;
    }

    const term = searchTerm.toLowerCase().trim();
    
    const filtered = students.filter(student => {
      if (searchBy === 'name') {
        return student.name?.toLowerCase().includes(term);
      } 
      else if (searchBy === 'subject') {
        return student.exams?.some(exam => 
          exam.subject?.toLowerCase().includes(term)
        );
      } 
      else if (searchBy === 'percentage') {
        const avgScore = parseFloat(student.averageScore);
        
        if (term === 'above80') return avgScore >= 80;
        if (term === '60-80') return avgScore >= 60 && avgScore <= 80;
        if (term === '40-60') return avgScore >= 40 && avgScore <= 60;
        if (term === 'below40') return avgScore < 40;
        
        const num = parseFloat(term);
        if (!isNaN(num)) {
          return Math.abs(avgScore - num) < 0.01;
        }
        
        return false;
      }
      return false;
    });
    
    setFilteredStudents(filtered);
  };

  const filterReportCards = () => {
    let filtered = [...exams];
    
    if (filterSubject !== 'all') {
      filtered = filtered.filter(exam => exam.subject === filterSubject);
    }
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(exam => 
        exam.subject?.toLowerCase().includes(term) ||
        exam.studentName?.toLowerCase().includes(term)
      );
    }
    
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.examdate) - new Date(a.examdate);
      } else if (sortBy === 'score') {
        return b.Average_Score - a.Average_Score;
      } else if (sortBy === 'name') {
        return a.subject.localeCompare(b.subject);
      }
      return 0;
    });
    
    setFilteredExams(filtered);
  };

  const handleDeleteExam = async (examId) => {
    if (window.confirm('Are you sure you want to delete this report card?')) {
      try {
        await axios.delete(`/exams/${examId}`);
        toast.success('Report card deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete report card');
      }
    }
  };

  const getScoreColor = (score) => {
    const numScore = parseFloat(score);
    if (numScore >= 80) return 'text-green-600 bg-green-100';
    if (numScore >= 60) return 'text-blue-600 bg-blue-100';
    if (numScore >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getUniqueSubjects = () => {
    const subjects = exams.map(e => e.subject);
    return ['all', ...new Set(subjects)];
  };

  const groupTimetableByDate = () => {
    const grouped = {};
    const upcomingExams = exams.filter(exam => new Date(exam.examdate) > new Date());
    
    upcomingExams.forEach(exam => {
      const date = formatDate(exam.examdate);
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(exam);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const subjects = getUniqueSubjects();
  const groupedTimetable = groupTimetableByDate();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header with Logout Button */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-8 px-4">
        <div className="container mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
            <p className="opacity-90 mt-1">Welcome back! Manage your examination system</p>
          </div>
          
          <button
            onClick={() => navigate('/')}
            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div 
            className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition"
            onClick={() => setShowStudents(!showStudents)}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm uppercase">Total Students</h3>
                <p className="text-3xl font-bold text-purple-600">{stats.totalStudents}</p>
                <p className="text-xs text-gray-500 mt-2">Click to view list</p>
              </div>
              <FaUsers className="text-4xl text-purple-300" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm uppercase">Report Cards</h3>
                <p className="text-3xl font-bold text-blue-600">{stats.totalReportCards}</p>
              </div>
              <FaFileInvoice className="text-4xl text-blue-300" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm uppercase">Total Exams</h3>
            <p className="text-3xl font-bold text-green-600">{stats.totalExams}</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm uppercase">Average Score</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats.averageScore}%</p>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link to="/teacher/create-report" className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition text-center">
            <FaFileAlt className="text-5xl text-purple-600 mx-auto mb-4" />
            <h3 className="font-bold text-lg">Create Report Card</h3>
            <p className="text-gray-500 text-sm">Add new students and marks</p>
          </Link>
          
          <Link to="/teacher/timetable" className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition text-center">
            <FaCalendarAlt className="text-5xl text-green-600 mx-auto mb-4" />
            <h3 className="font-bold text-lg">Manage Timetable</h3>
            <p className="text-gray-500 text-sm">View and edit schedule</p>
          </Link>
        </div>

        {/* Report Cards Management Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <FaFileInvoice className="text-blue-600" /> All Students' Report Cards
          </h2>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by student name or subject..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="px-4 py-2 border rounded-lg"
              >
                {subjects.map(subject => (
                  <option key={subject} value={subject}>
                    {subject === 'all' ? 'All Subjects' : subject}
                  </option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="date">Sort by Date</option>
                <option value="score">Sort by Score</option>
                <option value="name">Sort by Subject</option>
              </select>
            </div>
          </div>

          {/* Report Cards Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">Student Name</th>
                  <th className="px-4 py-3 text-left">Subject</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-center">Marks</th>
                  <th className="px-4 py-3 text-center">Percentage</th>
                  <th className="px-4 py-3 text-center">Attempts</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map((exam, index) => (
                  <tr key={exam._id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-blue-500 text-sm" />
                        <span className="font-medium">{exam.studentName}</span>
                      </div>
                      <div className="text-xs text-gray-400">{exam.studentEmail}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">{exam.subject}</td>
                    <td className="px-4 py-3">{formatDate(exam.examdate)}</td>
                    <td className="px-4 py-3 text-center">{exam.marks_Attempt}/{exam.totalMarks}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getScoreColor(exam.Average_Score)}`}>
                        {exam.Average_Score}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">{exam.total_Attempt}/3</td>
                    <td className="px-4 py-3 text-center">
                      <span className={exam.Average_Score >= 40 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                        {exam.Average_Score >= 40 ? 'PASS' : 'FAIL'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex justify-center gap-3">
                        <Link
                          to={`/student/report/${exam._id}`}
                          className="text-blue-600 hover:text-blue-800"
                          title="View"
                        >
                          <FaEye size={16} />
                        </Link>
                        <Link
                          to={`/teacher/edit/${exam.studentId || exam._id}`}
                          className="text-green-600 hover:text-green-800"
                          title="Edit"
                        >
                          <FaEdit size={16} />
                        </Link>
                        <button
                          onClick={() => handleDeleteExam(exam._id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <FaTrash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredExams.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No report cards found
            </div>
          )}
        </div>

        {/* Timetable Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <FaCalendarAlt className="text-blue-600" /> Upcoming Exams
            </h2>
            <Link
              to="/teacher/timetable"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <FaEdit size={16} /> Manage Full Timetable
            </Link>
          </div>

          {Object.keys(groupedTimetable).length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No upcoming exams scheduled</p>
              <Link
                to="/teacher/create-timetable"
                className="inline-block mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Create New Exam
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedTimetable).map(([date, dayExams]) => (
                <div key={date} className="border rounded-lg overflow-hidden">
                  <div className="bg-blue-600 text-white px-4 py-2 font-bold">
                    {date}
                  </div>
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">Subject</th>
                        <th className="px-4 py-2 text-left">Time</th>
                        <th className="px-4 py-2 text-left">Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dayExams.map((exam, index) => (
                        <tr key={exam._id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-3 font-medium">{exam.subject}</td>
                          <td className="px-4 py-3">
                            {formatTime(exam.examdate)}
                          </td>
                          <td className="px-4 py-3">{exam.duration} minutes</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Students List Modal */}
      {showStudents && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Student List</h2>
                <button
                  onClick={() => setShowStudents(false)}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                >
                  ✕
                </button>
              </div>
              
              <p className="text-sm text-gray-500 mb-4">
                Found {filteredStudents.length} students
              </p>

              <table className="w-full border-collapse">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-center">Report Cards</th>
                    <th className="px-4 py-3 text-center">Avg Score</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map(student => (
                    <tr key={student._id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{student.name}</td>
                      <td className="px-4 py-3">{student.email}</td>
                      <td className="px-4 py-3 text-center">{student.examCount}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${getScoreColor(student.averageScore)}`}>
                          {student.averageScore}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-3">
                          <Link
                            to={`/student/dashboard?email=${student.email}`}
                            className="text-blue-600 hover:text-blue-800"
                            title="View Dashboard"
                          >
                            <FaEye size={16} />
                          </Link>
                          <Link
                            to={`/teacher/edit/${student._id}`}
                            className="text-green-600 hover:text-green-800"
                            title="Edit Student"
                          >
                            <FaEdit size={16} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;