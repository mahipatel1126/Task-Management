import React, { useState, useEffect } from 'react';
import Spinner from '../components/Spinner';
import ErrorMessage from '../components/ErrorMessage';
import SearchBar from '../components/SearchBar';
import RepoCard from '../components/RepoCard';

// Constant to store username, easy to change
const username = "mahipatel1126"; 

function Projects() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const fetchRepositories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`GitHub user "${username}" was not found (404).`);
        } else if (response.status === 403) {
          throw new Error(`GitHub API rate limit exceeded. Please try again later (403).`);
        } else {
          throw new Error(`Failed to load repositories (status: ${response.status}).`);
        }
      }
      
      const data = await response.json();
      
      if (!Array.isArray(data)) {
        throw new Error("Received unexpected API response format.");
      }
      
      // Sort repositories by updated date (most recent first)
      const sortedData = data.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      setRepos(sortedData);
    } catch (err) {
      setError(err.message || "A network failure occurred. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepositories();
  }, []);

  // Filter repositories in memory based on search query
  const filteredRepos = repos.filter(repo =>
    repo.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="portfolio-page projects-page">
      <style>{`
        .repos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
          width: 100%;
          animation: pageFadeIn 0.3s ease-out;
        }
        .no-repos-found {
          text-align: center;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 15px;
          padding: 48px 24px;
          border: 1px dashed var(--border);
          border-radius: 8px;
          background: rgba(99, 102, 241, 0.01);
          margin: 0;
          width: 100%;
        }
      `}</style>

      <h2 className="page-title">PROJECTS</h2>
      
      <SearchBar value={search} onChange={setSearch} />
      
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchRepositories} />
      ) : filteredRepos.length === 0 ? (
        <p className="no-repos-found">No repositories found.</p>
      ) : (
        <div className="repos-grid">
          {filteredRepos.map(repo => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Projects;
