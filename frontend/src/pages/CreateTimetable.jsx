import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../lib/axios';
import toast from 'react-hot-toast';

const CreateTimetable = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    examDate: '',
    examTime: '',
    duration: '60'
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.examDate || !formData.examTime) {
      toast.error('Please fill all fields');
      return;
    }

    setLoading(true);

    try {
      const examDateTime = new Date(`${formData.examDate}T${formData.examTime}`);
      
      const examData = {
        subject: formData.subject,
        examdate: examDateTime.toISOString(),
        duration: parseInt(formData.duration),
        // Required fields with default values
        marks_Attempt: 0,
        total_Attempt: 0,
        Average_Score: 0,
        totalMarks: 100
      };

      await axios.post('/exams', examData);
      
      toast.success('Timetable entry created successfully!');
      navigate('/teacher/dashboard');
    } catch (error) {
      console.error('Error:', error);
      
      // Demo mode - save to localStorage
      const existingExams = JSON.parse(localStorage.getItem('exams') || '[]');
      const newExam = {
        _id: Date.now().toString(),
        subject: formData.subject,
        examdate: new Date(`${formData.examDate}T${formData.examTime}`).toISOString(),
        duration: parseInt(formData.duration)
      };
      existingExams.push(newExam);
      localStorage.setItem('exams', JSON.stringify(existingExams));
      
      toast.success('Demo: Timetable entry saved locally!');
      navigate('/teacher/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto max-w-2xl px-4">
        <button
          onClick={() => navigate('/teacher/dashboard')}
          className="mb-4 text-blue-600 hover:text-blue-800"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-6">Create Timetable Entry</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Subject Name</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="e.g., Mathematics"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Date</label>
                <input
                  type="date"
                  name="examDate"
                  value={formData.examDate}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Time</label>
                <input
                  type="time"
                  name="examTime"
                  value={formData.examTime}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
              <select
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              >
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
                <option value="180">3 hours</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Creating...' : 'Create Timetable Entry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTimetable;