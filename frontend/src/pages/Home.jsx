import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '48px', 
          color: 'white', 
          marginBottom: '20px',
          fontWeight: 'bold'
        }}>
          Online Examination System
        </h1>
        <p style={{ fontSize: '20px', color: 'rgba(255,255,255,0.9)', marginBottom: '50px' }}>
          Choose your view to continue
        </p>
        
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          {/* Student Button */}
          <button
            onClick={() => navigate('/student/login')}
            style={{
              backgroundColor: 'white',
              color: '#667eea',
              padding: '20px 40px',
              border: 'none',
              borderRadius: '15px',
              fontSize: '24px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              transition: 'transform 0.3s',
              width: '250px'
            }}
            onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
          >
            👨‍🎓 STUDENT VIEW
          </button>

          {/* Teacher Button */}
          <button
            onClick={() => navigate('/teacher/dashboard')}
            style={{
              backgroundColor: 'white',
              color: '#764ba2',
              padding: '20px 40px',
              border: 'none',
              borderRadius: '15px',
              fontSize: '24px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              transition: 'transform 0.3s',
              width: '250px'
            }}
            onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
          >
            👨‍🏫 TEACHER VIEW
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
