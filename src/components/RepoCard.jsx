import React from 'react';
import './RepoCard.css';

function RepoCard({ repo }) {
  // Format updated_at to a human readable format
  const formatUpdatedDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Check description and replace null with "No description available."
  const description = repo.description || 'No description available.';

  // Determine visibility badge
  const visibility = repo.visibility
    ? repo.visibility.charAt(0).toUpperCase() + repo.visibility.slice(1)
    : (repo.private ? 'Private' : 'Public');

  return (
    <article className="repo-card">
      <div className="repo-card-header">
        <h3 className="repo-name">{repo.name}</h3>
        <span className={`visibility-badge ${visibility.toLowerCase()}`}>
          {visibility}
        </span>
      </div>
      
      <p className="repo-description">{description}</p>
      
      <div className="repo-meta">
        <div className="meta-item language" title="Language">
          <span className="meta-indicator" style={{ backgroundColor: getLangColor(repo.language) }}></span>
          <span>{repo.language || 'Unknown'}</span>
        </div>
        
        <div className="meta-item stars" title="Stars">
          <span className="meta-icon">⭐</span>
          <span>{repo.stargazers_count ?? 0}</span>
        </div>

        <div className="meta-item forks" title="Forks">
          <span className="meta-icon">🍴</span>
          <span>{repo.forks_count ?? 0}</span>
        </div>

        <div className="meta-item updated" title="Last Updated">
          <span className="meta-icon">📅</span>
          <span>Updated {formatUpdatedDate(repo.updated_at)}</span>
        </div>
      </div>
      
      <div className="repo-card-actions">
        <a 
          href={repo.html_url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="open-repo-btn"
          aria-label={`Open repository ${repo.name} in a new tab`}
        >
          Open Repository
        </a>
      </div>
    </article>
  );
}

// Helper to get matching primary language color representing dot
function getLangColor(lang) {
  const colors = {
    javascript: '#f1e05a',
    javascriptreact: '#f1e05a',
    typescript: '#3178c6',
    typescriptreact: '#3178c6',
    html: '#e34c26',
    css: '#563d7c',
    python: '#3572a5',
    java: '#b07219',
    go: '#00add8',
    ruby: '#701516',
    php: '#4f5d95',
    c: '#555555',
    cpp: '#f34b7d',
    csharp: '#178600',
    rust: '#dea584',
    swift: '#f05138',
  };
  if (!lang) return '#8b949e';
  const cleanLang = lang.toLowerCase().replace(/\s+/g, '');
  return colors[cleanLang] || '#8b949e';
}

export default RepoCard;
