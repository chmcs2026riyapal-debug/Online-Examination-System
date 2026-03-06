import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaCalendarAlt, FaArrowLeft, FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import axios from '../lib/axios';
import toast from 'react-hot-toast';
import { formatDate, formatTime } from '../lib/util';

const ManageTimetable = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/exams');
      
      // Sort by exam date
      const sortedExams = response.data.sort((a, b) => 
        new Date(a.examdate) - new Date(b.examdate)
      );
      
      setExams(sortedExams);
    } catch (error) {
      console.error('Fetch error:', error);
      // Demo data
      setExams([
        { _id: '1', subject: 'Mathematics', examdate: '2026-03-10T10:00:00', duration: 60 },
        { _id: '2', subject: 'Science', examdate: '2026-03-12T09:30:00', duration: 90 },
        { _id: '3', subject: 'English', examdate: '2026-03-15T11:00:00', duration: 60 },
        { _id: '4', subject: 'History', examdate: '2026-03-18T13:00:00', duration: 120 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      try {
        await axios.delete(`/exams/${id}`);
        toast.success('Exam deleted successfully');
        fetchTimetable();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete exam');
      }
    }
  };

  const handleEdit = (exam) => {
    // Navigate to edit page or open modal
    toast.success(`Editing ${exam.subject} - Implement edit functionality`);
  };

  const groupByDate = () => {
    const grouped = {};
    exams.forEach(exam => {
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

  const groupedExams = groupByDate();

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto max-w-4xl px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate('/teacher/dashboard')}
          className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
        >
          <FaArrowLeft /> Back to Dashboard
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FaCalendarAlt className="text-blue-600" /> Manage Timetable
            </h1>
            <Link
              to="/teacher/create-timetable"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <FaPlus /> Create New Exam
            </Link>
          </div>

          {Object.keys(groupedExams).length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-500">No exams scheduled</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedExams).map(([date, dayExams]) => (
                <div key={date} className="border rounded-lg overflow-hidden">
                  <div className="bg-blue-600 text-white px-4 py-2 font-bold">
                    {date}
                  </div>
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left">Subject</th>
                        <th className="px-4 py-2 text-left">Time</th>
                        <th className="px-4 py-2 text-left">Duration</th>
                        <th className="px-4 py-2 text-center">Actions</th>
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
                          <td className="px-4 py-3 text-center">
                            <div className="flex justify-center gap-3">
                              <button
                                onClick={() => handleEdit(exam)}
                                className="text-green-600 hover:text-green-800"
                                title="Edit"
                              >
                                <FaEdit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(exam._id)}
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageTimetable;