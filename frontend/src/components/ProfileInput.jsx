import { useState } from 'react';

function ProfileInput({ onSubmit, loading, error, success }) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url.trim()) {
      onSubmit(url.trim());
      setUrl('');
    }
  };

  return (
    <div className="profile-input-section">
      <form onSubmit={handleSubmit} className="profile-form">
        <div className="input-group">
          <input
            type="text"
            placeholder="Enter LinkedIn profile URL (e.g., https://linkedin.com/in/username)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
            className="profile-input"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="submit-button"
          >
            {loading ? 'Scraping...' : 'Add Profile'}
          </button>
        </div>
      </form>

      {error && (
        <div className="message error-message">
          ❌ {error}
        </div>
      )}

      {success && (
        <div className="message success-message">
          ✅ {success}
        </div>
      )}

      <div className="info-box">
        <p><strong>How to use:</strong></p>
        <ol>
          <li>Copy a LinkedIn profile URL (format: linkedin.com/in/username)</li>
          <li>Paste it in the input above and click "Add Profile"</li>
          <li>Wait while the app scrapes their recent posts</li>
          <li>Read all posts in one place without visiting LinkedIn!</li>
        </ol>
        <p className="note">
          <strong>Note:</strong> This scraper can only access publicly visible posts.
          Some profiles may require LinkedIn login to view posts.
        </p>
      </div>
    </div>
  );
}

export default ProfileInput;
