import React from 'react';
import './ErrorMessage.css';

function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-container">
      <div className="error-icon" aria-hidden="true">❌</div>
      <h3 className="error-title">Failed to load repositories.</h3>
      {message && <p className="error-details">{message}</p>}
      {onRetry && (
        <button 
          className="retry-button" 
          onClick={onRetry}
          type="button"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
