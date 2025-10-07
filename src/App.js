import React from 'react';
import './App.css';
import Cube3D from './Cube3D';

function App() {
  return (
    <div className="App">
      <Cube3D />
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '0',
        width: '100%',
        textAlign: 'center',
        color: 'white',
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        pointerEvents: 'none',
        textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
      }}>
      
      </div>
    </div>
  );
}

export default App;