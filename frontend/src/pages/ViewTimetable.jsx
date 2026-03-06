import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaSearch, FaExclamationTriangle } from 'react-icons/fa';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { formatDate, formatTime } from '../lib/util';

const ViewTimetable = () => {
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimetable();
  }, []);

  useEffect(() => {
    filterExams();
  }, [searchTerm, exams]);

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
    if (searchTerm) {
      const filtered = exams.filter(exam =>
        exam.subject?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredExams(filtered);
    } else {
      setFilteredExams(exams);
    }
  };

  const groupByDate = () => {
    const grouped = {};
    filteredExams.forEach(exam => {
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
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  // Check if timetable is empty
  if (exams.length === 0) {
    return (
      <div className="page-container">
        <h1 className="text-3xl font-bold mb-6">Exam Timetable</h1>
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body text-center py-16">
            <div className="flex justify-center mb-6">
              <FaExclamationTriangle className="text-7xl text-warning" />
            </div>
            <h2 className="text-3xl font-bold mb-3">Timetable Not Available</h2>
            <p className="text-gray-500 text-lg mb-2">
              The exam timetable has not been published yet.
            </p>
            <p className="text-gray-400">
              Please check back later or contact your teacher.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const groupedExams = groupByDate();

  return (
    <div className="page-container">
      <h1 className="text-3xl font-bold mb-6">Exam Timetable</h1>

      {/* Search Bar */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <div className="form-control">
            <label className="input input-bordered flex items-center gap-2">
              <FaSearch className="text-gray-400" />
              <input
                type="text"
                className="grow"
                placeholder="Search by subject..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Timetable Display */}
      {Object.keys(groupedExams).length === 0 ? (
        <div className="alert alert-info">
          <span>No exams match your search</span>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedExams).map(([date, dayExams]) => (
            <div key={date} className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 className="card-title text-primary">
                  <FaCalendarAlt className="mr-2" />
                  {date}
                  <span className="badge badge-sm ml-2">
                    {dayExams.length} Exam{dayExams.length > 1 ? 's' : ''}
                  </span>
                </h2>

                <div className="overflow-x-auto">
                  <table className="table table-zebra w-full">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Time</th>
                        <th>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dayExams.map((exam) => {
                        const examDate = new Date(exam.examdate);
                        return (
                          <tr key={exam._id}>
                            <td className="font-medium">{exam.subject}</td>
                            <td>
                              {formatTime(exam.examdate)}
                            </td>
                            <td>{exam.duration} minutes</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewTimetable;