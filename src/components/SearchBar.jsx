import React from 'react';
import './SearchBar.css';

function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar-container">
      <input
        type="text"
        className="search-input"
        placeholder="Search repositories..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search repositories"
      />
    </div>
  );
}

export default SearchBar;
