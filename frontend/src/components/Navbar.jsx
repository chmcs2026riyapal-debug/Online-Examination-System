import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaUserGraduate, 
  FaChalkboardTeacher, 
  FaCalendarAlt, 
  FaExchangeAlt,
  FaTachometerAlt,
  FaSignOutAlt
} from 'react-icons/fa';

const Navbar = () => {
  const { user, switchToStudent, switchToTeacher, logout } = useAuth();

  if (!user) {
    return (
      <div className="navbar bg-base-100 shadow-lg px-4">
        <div className="flex-1">
          <span className="btn btn-ghost normal-case text-xl">Loading...</span>
        </div>
      </div>
    );
  }

  const handleStudentClick = () => {
    switchToStudent();
    // Navigate to student dashboard
    window.location.href = '/student';
  };

  const handleTeacherClick = () => {
    switchToTeacher();
    // Navigate to teacher dashboard
    window.location.href = '/teacher';
  };

  return (
    <div className="navbar bg-base-100 shadow-lg px-4">
      <div className="flex-1">
        <Link to={user.role === 'teacher' ? '/teacher' : '/student'} className="btn btn-ghost normal-case text-xl font-bold text-primary">
          📚 Online Examination System
        </Link>
      </div>
      
      <div className="flex-none gap-2">
        {/* Role-based Links */}
        {user.role === 'teacher' ? (
          <>
            <Link to="/teacher" className="btn btn-ghost btn-sm gap-2">
              <FaChalkboardTeacher /> Teacher Dashboard
            </Link>
            <Link to="/teacher/timetable" className="btn btn-ghost btn-sm">
              <FaCalendarAlt /> Manage Timetable
            </Link>
          </>
        ) : (
          <>
            <Link to="/student" className="btn btn-primary btn-sm gap-2">
              <FaUserGraduate /> My Dashboard
            </Link>
            <Link to="/timetable" className="btn btn-ghost btn-sm">
              <FaCalendarAlt /> View Timetable
            </Link>
          </>
        )}

        {/* Role Switcher */}
        <div className="dropdown dropdown-end">
          <label tabIndex={0} className="btn btn-ghost btn-sm gap-2">
            <FaExchangeAlt />
            Switch View
          </label>
          <ul tabIndex={0} className="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-48">
            <li>
              <button onClick={handleTeacherClick}>
                <FaChalkboardTeacher /> Teacher View
              </button>
            </li>
            <li>
              <button onClick={handleStudentClick}>
                <FaUserGraduate /> Student View
              </button>
            </li>
          </ul>
        </div>

        {/* User Menu */}
        <div className="dropdown dropdown-end">
          <label tabIndex={0} className="btn btn-ghost btn-circle avatar">
            <div className="w-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </label>
          <ul tabIndex={0} className="mt-3 z-[1] p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-64">
            <li className="menu-title">
              <span>{user?.name}</span>
            </li>
            <li><span className="text-sm text-gray-500">{user?.email}</span></li>
            <li><span className="badge badge-sm mx-2">{user?.role}</span></li>
            <div className="divider my-1"></div>
            <li>
              <Link to={user.role === 'teacher' ? '/teacher' : '/student'}>
                <FaTachometerAlt /> My Dashboard
              </Link>
            </li>
            <li>
              <Link to="/timetable">
                <FaCalendarAlt /> View Timetable
              </Link>
            </li>
            <div className="divider my-1"></div>
            <li>
              <button onClick={logout}>
                <FaSignOutAlt /> Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Navbar;