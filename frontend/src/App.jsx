import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import ProfileInput from './components/ProfileInput';
import ProfileList from './components/ProfileList';
import PostsList from './components/PostsList';

const API_URL = '/api';

function App() {
  const [profiles, setProfiles] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);

  // Fetch all profiles on mount
  useEffect(() => {
    fetchProfiles();
    fetchPosts();
  }, []);

  const fetchProfiles = async () => {
    try {
      const response = await axios.get(`${API_URL}/profiles`);
      if (response.data.success) {
        setProfiles(response.data.profiles);
      }
    } catch (err) {
      console.error('Error fetching profiles:', err);
    }
  };

  const fetchPosts = async (profileId = null) => {
    try {
      const url = profileId
        ? `${API_URL}/posts/${profileId}`
        : `${API_URL}/posts`;

      const response = await axios.get(url);
      if (response.data.success) {
        setPosts(response.data.posts);
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
    }
  };

  const handleScrapeProfile = async (linkedinUrl) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`${API_URL}/scrape`, {
        linkedinUrl
      });

      if (response.data.success) {
        setSuccess(response.data.message);
        await fetchProfiles();
        await fetchPosts();
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError(response.data.error || 'Failed to scrape profile');
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.message ||
        'An error occurred while scraping the profile'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSelect = (profileId) => {
    setSelectedProfile(profileId);
    fetchPosts(profileId);
  };

  const handleShowAllPosts = () => {
    setSelectedProfile(null);
    fetchPosts();
  };

  const handleRefresh = () => {
    if (selectedProfile) {
      fetchPosts(selectedProfile);
    } else {
      fetchPosts();
    }
    fetchProfiles();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>📱 LinkedIn Post Aggregator</h1>
        <p>Track and read LinkedIn posts from your favorite creators</p>
      </header>

      <div className="container">
        <ProfileInput
          onSubmit={handleScrapeProfile}
          loading={loading}
          error={error}
          success={success}
        />

        <div className="content-wrapper">
          <aside className="sidebar">
            <ProfileList
              profiles={profiles}
              selectedProfile={selectedProfile}
              onProfileSelect={handleProfileSelect}
              onShowAll={handleShowAllPosts}
              onRefresh={handleRefresh}
            />
          </aside>

          <main className="main-content">
            <PostsList
              posts={posts}
              loading={loading}
              selectedProfile={selectedProfile}
              profiles={profiles}
            />
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
