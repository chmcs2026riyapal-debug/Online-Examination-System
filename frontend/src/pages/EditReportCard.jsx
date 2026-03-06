import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaSave, FaArrowLeft, FaPlus, FaTrash } from 'react-icons/fa';
import axios from '../lib/axios';
import toast from 'react-hot-toast';

const EditReportCard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [student, setStudent] = useState(null);
  const [exams, setExams] = useState([]);

  useEffect(() => {
    fetchStudentData();
  }, [id]);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      
      // Fetch student details
      let studentData = null;
      try {
        const studentRes = await axios.get(`/users/${id}`);
        studentData = studentRes.data;
      } catch (err) {
        console.log('Student not found by ID');
      }

      // Fetch all exams
      const examsRes = await axios.get('/exams');
      
      let studentExams = [];
      
      if (studentData) {
        // Filter by studentId or email
        studentExams = examsRes.data.filter(exam => 
          exam.studentId === id || exam.studentEmail === studentData.email
        );
        setStudent(studentData);
      } else {
        // Try to find by email from exams
        const examWithStudent = examsRes.data.find(exam => exam.studentId === id || exam._id === id);
        if (examWithStudent) {
          studentExams = examsRes.data.filter(exam => 
            exam.studentEmail === examWithStudent.studentEmail
          );
          setStudent({
            _id: id,
            name: examWithStudent.studentName || 'Student',
            email: examWithStudent.studentEmail,
            role: 'student'
          });
        }
      }
      
      setExams(studentExams);
      
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to load student data');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const handleExamChange = (index, field, value) => {
    const updatedExams = [...exams];
    updatedExams[index][field] = value;
    
    // Recalculate percentage
    if (field === 'marks_Attempt' || field === 'totalMarks') {
      const marks = parseFloat(updatedExams[index].marks_Attempt) || 0;
      const totalMarks = parseFloat(updatedExams[index].totalMarks) || 100;
      const percentage = (marks / totalMarks) * 100;
      updatedExams[index].Average_Score = percentage.toFixed(2);
    }
    
    setExams(updatedExams);
  };

  const addSubject = () => {
    const newExam = {
      _id: 'temp_' + Date.now(),
      subject: '',
      marks_Attempt: 0,
      totalMarks: 100,
      Average_Score: 0,
      total_Attempt: 1,
      examdate: new Date().toISOString().split('T')[0]
    };
    setExams([...exams, newExam]);
  };

  const removeSubject = (index) => {
    if (exams.length > 1) {
      setExams(exams.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // 1. Update student
      if (student) {
        try {
          await axios.put(`/users/${id}`, {
            name: student.name,
            email: student.email
          });
        } catch (err) {
          console.log('Student update failed, continuing...');
        }
      }

      // 2. Update each exam
      let updated = 0;
      let created = 0;

      for (const exam of exams) {
        const examData = {
          subject: exam.subject,
          marks_Attempt: parseFloat(exam.marks_Attempt) || 0,
          totalMarks: parseFloat(exam.totalMarks) || 100,
          Average_Score: parseFloat(exam.Average_Score) || 0,
          total_Attempt: parseInt(exam.total_Attempt) || 1,
          examdate: exam.examdate,
          studentId: id,
          studentEmail: student?.email || 'priya@gmail.com',
          studentName: student?.name || 'Priya'
        };

        try {
          if (exam._id.toString().startsWith('temp_')) {
            // Create new exam
            await axios.post('/exams', examData);
            created++;
          } else {
            // Update existing exam
            await axios.put(`/exams/${exam._id}`, examData);
            updated++;
          }
        } catch (examError) {
          console.error(`Error with exam ${exam.subject}:`, examError.response?.data);
          toast.error(`Failed to update ${exam.subject}: ${examError.response?.data?.error || 'Unknown error'}`);
        }
      }

      if (created > 0 || updated > 0) {
        toast.success(`✅ Updated ${updated} and created ${created} exams!`);
        navigate('/teacher/dashboard');
      } else {
        toast.error('No changes were saved');
      }

    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Failed to update report card');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto max-w-4xl px-4">
        <button
          onClick={() => navigate('/teacher/dashboard')}
          className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
        >
          <FaArrowLeft /> Back to Dashboard
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-6">Edit Report Card</h1>

          <form onSubmit={handleSubmit}>
            {/* Student Info */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h2 className="font-semibold mb-3">Student Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={student?.name || ''}
                    onChange={handleStudentChange}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={student?.email || ''}
                    onChange={handleStudentChange}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Subjects */}
            {exams.map((exam, index) => (
              <div key={exam._id} className="mb-4 p-4 border rounded-lg relative">
                {exams.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSubject(index)}
                    className="absolute top-2 right-2 text-red-600"
                  >
                    <FaTrash />
                  </button>
                )}
                
                <h3 className="font-semibold mb-3">Subject {index + 1}</h3>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm mb-1">Subject</label>
                    <input
                      type="text"
                      value={exam.subject || ''}
                      onChange={(e) => handleExamChange(index, 'subject', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Marks</label>
                    <input
                      type="number"
                      value={exam.marks_Attempt || 0}
                      onChange={(e) => handleExamChange(index, 'marks_Attempt', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Total Marks</label>
                    <input
                      type="number"
                      value={exam.totalMarks || 100}
                      onChange={(e) => handleExamChange(index, 'totalMarks', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Attempts</label>
                    <select
                      value={exam.total_Attempt || 1}
                      onChange={(e) => handleExamChange(index, 'total_Attempt', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    >
                      <option value="1">Attempt 1</option>
                      <option value="2">Attempt 2</option>
                      <option value="3">Attempt 3</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Date</label>
                    <input
                      type="date"
                      value={exam.examdate?.split('T')[0] || ''}
                      onChange={(e) => handleExamChange(index, 'examdate', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm mb-1">Percentage</label>
                    <div className="w-full border rounded-lg px-3 py-2 bg-gray-50">
                      {exam.Average_Score || 0}%
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addSubject}
              className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
            >
              <FaPlus /> Add New Subject
            </button>

            <div className="bg-yellow-50 p-3 rounded-lg text-sm mb-4">
              <strong>Note:</strong> Maximum 3 attempts allowed per subject.
            </div>

            <div className="flex gap-4 justify-end">
              <button
                type="button"
                onClick={() => navigate('/teacher/dashboard')}
                className="px-6 py-2 border rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"
              >
                <FaSave /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditReportCard;