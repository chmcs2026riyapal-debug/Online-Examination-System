import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaPrint } from 'react-icons/fa';
import axios from '../lib/axios';
import { formatDate, formatTime } from '../lib/util';

const ViewReportCard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExamDetails();
  }, [id]);

  const fetchExamDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch exam details
      const response = await axios.get(`/exams/${id}`);
      setExam(response.data);
    } catch (error) {
      console.error('Fetch error:', error);
      
      // Demo data
      setExam({
        _id: id,
        subject: 'Mathematics',
        examdate: '2026-02-15T11:02:00',
        marks_Attempt: 85,
        totalMarks: 100,
        Average_Score: 85,
        total_Attempt: 1,
        studentName: 'John Doe',
        studentEmail: 'john@example.com',
        duration: 60,
        attemptHistory: [
          { marks: 85, percentage: 85, date: '2026-02-15' }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Report card not found</div>
      </div>
    );
  }

  const percentage = exam.Average_Score || 0;
  const marksFormat = `${exam.marks_Attempt || 0}/${exam.totalMarks || 100}`;
  const status = percentage >= 40 ? 'PASSED' : 'FAILED';
  const statusColor = percentage >= 40 ? 'text-green-600' : 'text-red-600';

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto max-w-3xl px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
        >
          <FaArrowLeft /> Back
        </button>

        {/* Report Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 print:shadow-none">
          {/* Header */}
          <div className="text-center border-b pb-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Report Card</h1>
            <p className="text-gray-500">Online Examination System</p>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded">
            <div>
              <p className="text-sm text-gray-500">Student Name</p>
              <p className="font-bold">{exam.studentName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-bold">{exam.studentEmail || 'N/A'}</p>
            </div>
          </div>

          {/* Exam Details */}
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4">Exam Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-500">Subject</p>
                <p className="font-bold text-lg">{exam.subject}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-500">Exam Date</p>
                <p className="font-bold">{formatDate(exam.examdate)}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-500">Duration</p>
                <p className="font-bold">{exam.duration || 60} minutes</p>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-500">Attempts</p>
                <p className="font-bold">{exam.total_Attempt || 0}/3</p>
              </div>
            </div>
          </div>

          {/* Marks Section */}
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4">Marks Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded text-center">
                <p className="text-sm text-gray-500">Marks Obtained</p>
                <p className="text-3xl font-bold text-blue-600">{marksFormat}</p>
              </div>
              <div className="p-4 bg-green-50 rounded text-center">
                <p className="text-sm text-gray-500">Percentage</p>
                <p className="text-3xl font-bold text-green-600">{percentage.toFixed(2)}%</p>
              </div>
            </div>
          </div>

          {/* Result Status */}
          <div className="mb-6 p-4 rounded text-center" style={{
            backgroundColor: percentage >= 40 ? '#f0fdf4' : '#fef2f2'
          }}>
            <p className="text-sm text-gray-500">Final Result</p>
            <p className={`text-4xl font-bold ${statusColor}`}>{status}</p>
          </div>

          {/* Attempt History */}
          {exam.attemptHistory && exam.attemptHistory.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-4">Attempt History</h2>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">Attempt</th>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Marks</th>
                    <th className="px-4 py-2 text-left">Percentage</th>
                    <th className="px-4 py-2 text-left">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {exam.attemptHistory.map((attempt, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-4 py-3">Attempt {index + 1}</td>
                      <td className="px-4 py-3">{formatDate(attempt.date)}</td>
                      <td className="px-4 py-3">{attempt.marks}/{exam.totalMarks || 100}</td>
                      <td className="px-4 py-3">{attempt.percentage.toFixed(2)}%</td>
                      <td className="px-4 py-3">
                        <span className={attempt.percentage >= 40 ? 'text-green-600' : 'text-red-600'}>
                          {attempt.percentage >= 40 ? 'Pass' : 'Fail'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer Note */}
          <div className="text-sm text-gray-500 border-t pt-4">
            <p>Note: Maximum 3 attempts allowed per subject. Student fails if all 3 attempts are below 40%.</p>
          </div>

          {/* Print Button */}
          <div className="text-right mt-6 print:hidden">
            <button
              onClick={handlePrint}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center gap-2 ml-auto"
            >
              <FaPrint /> Print Report Card
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewReportCard;