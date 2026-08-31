import React from 'react';
import './Spinner.css';

function Spinner() {
  return (
    <div className="spinner-container">
      <div className="loading-spinner" aria-label="Loading spinner"></div>
      <p className="loading-text">Loading repositories...</p>
    </div>
  );
}

export default Spinner;
