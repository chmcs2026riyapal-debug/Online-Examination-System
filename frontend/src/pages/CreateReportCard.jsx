import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus, FaTrash, FaArrowLeft } from 'react-icons/fa';
import axios from '../lib/axios';
import { calculatePercentage } from '../lib/util';
import toast from 'react-hot-toast';

const CreateReportCard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [student, setStudent] = useState({
    name: '',
    email: '',
    role: 'student'
  });

  const [subjects, setSubjects] = useState([
    {
      name: '',
      marks: '',
      totalMarks: '100',
      attempts: '1',
      examDate: '',
      duration: '60'
    }
  ]);

  const handleStudentChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const handleSubjectChange = (index, field, value) => {
    const updatedSubjects = [...subjects];
    updatedSubjects[index][field] = value;
    setSubjects(updatedSubjects);
  };

  const addSubject = () => {
    setSubjects([
      ...subjects,
      { name: '', marks: '', totalMarks: '100', attempts: '1', examDate: '', duration: '60' }
    ]);
  };

  const removeSubject = (index) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((_, i) => i !== index));
    }
  };

  const validateForm = () => {
    // Student validation
    if (!student.name.trim()) {
      toast.error('Please enter student name');
      return false;
    }
    if (!student.email.trim()) {
      toast.error('Please enter student email');
      return false;
    }
    if (!student.email.includes('@') || !student.email.includes('.')) {
      toast.error('Please enter a valid email address (e.g., name@example.com)');
      return false;
    }

    // Subjects validation
    for (let i = 0; i < subjects.length; i++) {
      const sub = subjects[i];
      if (!sub.name.trim()) {
        toast.error(`Please enter subject name for subject ${i + 1}`);
        return false;
      }
      if (!sub.marks) {
        toast.error(`Please enter obtained marks for ${sub.name}`);
        return false;
      }
      if (!sub.totalMarks) {
        toast.error(`Please enter total marks for ${sub.name}`);
        return false;
      }
      if (!sub.examDate) {
        toast.error(`Please select exam date for ${sub.name}`);
        return false;
      }

      const marks = parseFloat(sub.marks);
      const totalMarks = parseFloat(sub.totalMarks);

      if (marks > totalMarks) {
        toast.error(`Marks cannot exceed total marks for ${sub.name}`);
        return false;
      }
      if (marks < 0 || totalMarks <= 0) {
        toast.error(`Invalid marks for ${sub.name}`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const studentEmail = student.email.trim().toLowerCase();
      const studentName = student.name.trim();

      console.log('Creating report card for:', studentName, studentEmail);
      console.log('Subjects:', subjects);

      // Step 1: Check if student already exists
      let studentId;
      let existingStudent = null;

      try {
        // Try to find existing student by email
        const searchRes = await axios.get(`/users?email=${studentEmail}`);

        if (searchRes.data && searchRes.data.length > 0) {
          // Student exists - use existing data
          existingStudent = searchRes.data[0];
          studentId = existingStudent._id;
          console.log('Found existing student:', existingStudent);
          toast.success(`Found existing student: ${existingStudent.name}`);
        }
      } catch (searchError) {
        console.log('Student not found, will create new');
      }

      // Step 2: If student doesn't exist, create new one
      if (!studentId) {
        const studentData = {
          name: studentName,
          email: studentEmail,
          role: 'student'
        };

        console.log('Creating new student:', studentData);

        try {
          const createRes = await axios.post('/users', studentData);
          studentId = createRes.data._id;
          console.log('New student created:', createRes.data);
          toast.success('New student created successfully');
        } catch (createError) {
          console.error('Error creating student:', createError.response?.data);

          if (createError.response?.status === 400) {
            const errorMsg = createError.response.data?.error || '';
            if (errorMsg.includes('duplicate key') || errorMsg.includes('email')) {
              toast.error('This email already exists. Please use a different email.');
            } else {
              toast.error('Invalid student data. Please check all fields.');
            }
          } else {
            toast.error('Failed to create student. Please try again.');
          }
          setLoading(false);
          return;
        }
      }

      // Step 3: Create exams for each subject
      let examsCreated = 0;

      for (const subject of subjects) {
        const marks = parseFloat(subject.marks);
        const totalMarks = parseFloat(subject.totalMarks);
        const percentage = (marks / totalMarks) * 100;

        const examData = {
          studentId: studentId,
          studentEmail: studentEmail,
          studentName: studentName, // 👈 YEH IMPORTANT HAI - student name save karo
          subject: subject.name.trim(),
          examdate: subject.examDate,
          duration: parseInt(subject.duration),
          marks_Attempt: marks,
          total_Attempt: parseInt(subject.attempts),
          Average_Score: percentage,
          totalMarks: totalMarks
        };

        console.log('Creating exam:', examData);

        try {
          await axios.post('/exams', examData);
          examsCreated++;
        } catch (examError) {
          console.error('Error creating exam:', examError.response?.data);
          toast.error(`Failed to create exam for ${subject.name}`);
        }
      }

      if (examsCreated > 0) {
        toast.success(`${examsCreated} report card(s) created successfully for ${studentName}!`);

        // Navigate to student dashboard to see the report cards
        setTimeout(() => {
          navigate(`/student/dashboard?email=${studentEmail}`);
        }, 1500);
      } else {
        toast.error('No exams were created. Please try again.');
      }

    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-2xl font-bold mb-6">Create Report Card</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Student Details - IMPORTANT SECTION */}
            <div className="border rounded-lg p-4 bg-blue-50">
              <h2 className="text-lg font-semibold mb-4 text-blue-800">Student Details</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Student Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={student.name}
                    onChange={handleStudentChange}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., John Doe"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Student Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={student.email}
                    onChange={handleStudentChange}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., john@example.com"
                    required
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Student will login using this email to view their report card
              </p>
            </div>

            {/* Subjects */}
            {subjects.map((subject, index) => (
              <div key={index} className="border rounded-lg p-4 relative">
                {subjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSubject(index)}
                    className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                  >
                    <FaTrash />
                  </button>
                )}

                <h3 className="font-semibold mb-4">Subject {index + 1}</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm mb-1">Subject Name *</label>
                    <input
                      type="text"
                      value={subject.name}
                      onChange={(e) => handleSubjectChange(index, 'name', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                      placeholder="e.g., Mathematics"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-1">Obtained Marks *</label>
                    <input
                      type="number"
                      value={subject.marks}
                      onChange={(e) => handleSubjectChange(index, 'marks', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                      min="0"
                      placeholder="85"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-1">Total Marks *</label>
                    <input
                      type="number"
                      value={subject.totalMarks}
                      onChange={(e) => handleSubjectChange(index, 'totalMarks', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                      min="1"
                      placeholder="100"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-1">Attempts *</label>
                    <select
                      value={subject.attempts}
                      onChange={(e) => handleSubjectChange(index, 'attempts', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                    >
                      <option value="1">Attempt 1</option>
                      <option value="2">Attempt 2</option>
                      <option value="3">Attempt 3</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm mb-1">Exam Date *</label>
                    <input
                      type="date"
                      value={subject.examDate}
                      onChange={(e) => handleSubjectChange(index, 'examDate', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-1">Duration (min) *</label>
                    <input
                      type="number"
                      value={subject.duration}
                      onChange={(e) => handleSubjectChange(index, 'duration', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                      min="15"
                      placeholder="60"
                      required
                    />
                  </div>
                </div>

                {subject.marks && subject.totalMarks && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Percentage:</span>
                      <span className="font-bold text-blue-600">
                        {calculatePercentage(subject.marks, subject.totalMarks)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Add Subject Button */}
            <button
              type="button"
              onClick={addSubject}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
            >
              <FaPlus /> Add Another Subject
            </button>

            {/* Note */}
            <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg text-sm">
              <strong>Note:</strong> Maximum 3 attempts allowed per subject. Student fails if all 3 attempts are below 40%.
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 justify-end">
              <button
                type="button"
                onClick={() => navigate('/teacher/dashboard')}
                className="px-6 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 min-w-[150px]"
              >
                {loading ? 'Creating...' : 'Create Report Card'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateReportCard;