import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaSearch, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const Timetable = ({ isTeacher = false, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimetable();
  }, []);

  useEffect(() => {
    filterExams();
  }, [searchTerm, selectedDate, exams]);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const response = await api.get('/exams');
      
      // Sort by exam date
      const sortedExams = response.data.sort((a, b) => 
        new Date(a.examdate) - new Date(b.examdate)
      );
      
      setExams(sortedExams);
      setFilteredExams(sortedExams);
    } catch (error) {
      toast.error('Failed to fetch timetable');
    } finally {
      setLoading(false);
    }
  };

  const filterExams = () => {
    let filtered = [...exams];

    if (searchTerm) {
      filtered = filtered.filter(exam =>
        exam.subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedDate) {
      filtered = filtered.filter(exam => 
        new Date(exam.examdate).toDateString() === new Date(selectedDate).toDateString()
      );
    }

    setFilteredExams(filtered);
  };

  const groupByDate = () => {
    const grouped = {};
    filteredExams.forEach(exam => {
      const date = new Date(exam.examdate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(exam);
    });
    return grouped;
  };

  const getExamStatus = (examDate) => {
    const now = new Date();
    const examDateTime = new Date(examDate);
    
    if (examDateTime < now) {
      return { text: 'Completed', class: 'badge-ghost' };
    }
    
    const diffTime = examDateTime - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return { text: 'Today', class: 'badge-success' };
    } else if (diffDays === 1) {
      return { text: 'Tomorrow', class: 'badge-warning' };
    } else if (diffDays <= 7) {
      return { text: `${diffDays} days left`, class: 'badge-info' };
    } else {
      return { text: 'Upcoming', class: 'badge-primary' };
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  // Different messages for Teacher vs Student
  if (exams.length === 0) {
    return (
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body text-center py-12">
          {isTeacher ? (
            /* Teacher View - Show Create Button */
            <>
              <div className="flex justify-center mb-4">
                <FaCalendarAlt className="text-6xl text-primary opacity-50" />
              </div>
              <h3 className="text-2xl font-bold mb-2">No Timetable Yet</h3>
              <p className="text-gray-500 mb-6">
                You haven't created any exams. Start by adding your first exam.
              </p>
              <button 
                onClick={() => navigate('/teacher/create')}
                className="btn btn-primary btn-lg gap-2"
              >
                <FaPlus /> Create New Exam
              </button>
            </>
          ) : (
            /* Student View - Show Not Available */
            <>
              <div className="flex justify-center mb-4">
                <FaCalendarAlt className="text-6xl text-warning opacity-50" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Timetable Not Available</h3>
              <p className="text-gray-500">
                Timetable has not been posted yet. Please check back later.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  const groupedExams = groupByDate();

  return (
    <div className="space-y-6">
      {/* Header with Create Button for Teacher */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Exam Schedule</h2>
        {isTeacher && (
          <button
            onClick={() => navigate('/teacher/create')}
            className="btn btn-primary btn-sm gap-2"
          >
            <FaPlus /> Add New Exam
          </button>
        )}
      </div>

      {/* Search and Filter */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h3 className="card-title text-lg mb-4">
            <FaSearch className="mr-2" />
            Search & Filter
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Search by Subject</span>
              </label>
              <input
                type="text"
                placeholder="Enter subject name..."
                className="input input-bordered"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Filter by Date</span>
              </label>
              <input
                type="date"
                className="input input-bordered"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>

          {(searchTerm || selectedDate) && (
            <div className="flex justify-end mt-4">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedDate('');
                }}
                className="btn btn-sm btn-ghost"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Timetable Display */}
      {Object.keys(groupedExams).length === 0 ? (
        <div className="alert alert-info">
          <span>No exams match your search criteria</span>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedExams).map(([date, dayExams]) => (
            <div key={date} className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h3 className="card-title text-primary">
                  <FaCalendarAlt className="mr-2" />
                  {date}
                  <span className="badge badge-sm ml-2">
                    {dayExams.length} Exam{dayExams.length > 1 ? 's' : ''}
                  </span>
                </h3>

                <div className="overflow-x-auto">
                  <table className="table table-zebra w-full">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Time</th>
                        <th>Duration</th>
                        <th>Status</th>
                        {isTeacher && <th>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {dayExams.map((exam) => {
                        const examDate = new Date(exam.examdate);
                        const status = getExamStatus(exam.examdate);

                        return (
                          <tr key={exam._id} className="hover">
                            <td className="font-medium">{exam.subject}</td>
                            <td>
                              {examDate.toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </td>
                            <td>
                              <span className="flex items-center gap-1">
                                <FaClock className="text-gray-400" />
                                {exam.duration} min
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${status.class}`}>
                                {status.text}
                              </span>
                            </td>
                            {isTeacher && (
                              <td>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => onEdit?.(exam)}
                                    className="btn btn-xs btn-info"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => onDelete?.(exam._id)}
                                    className="btn btn-xs btn-error"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Summary */}
                <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
                  <span>Total Exams: {dayExams.length}</span>
                  <span>
                    Total Duration: {dayExams.reduce((sum, exam) => sum + exam.duration, 0)} minutes
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="card bg-base-200">
        <div className="card-body py-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-medium">Status:</span>
            <span className="badge badge-success badge-sm">Today</span>
            <span className="badge badge-warning badge-sm">Tomorrow</span>
            <span className="badge badge-info badge-sm">Upcoming (7 days)</span>
            <span className="badge badge-primary badge-sm">Upcoming</span>
            <span className="badge badge-ghost badge-sm">Completed</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timetable;