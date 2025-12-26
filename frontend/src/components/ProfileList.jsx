function ProfileList({ profiles, selectedProfile, onProfileSelect, onShowAll, onRefresh }) {
  return (
    <div className="profile-list">
      <div className="sidebar-header">
        <h2>Tracked Profiles</h2>
        <button onClick={onRefresh} className="refresh-button" title="Refresh posts">
          🔄
        </button>
      </div>

      {profiles.length === 0 ? (
        <div className="empty-state">
          <p>No profiles tracked yet.</p>
          <p>Add a LinkedIn profile URL above to get started!</p>
        </div>
      ) : (
        <>
          <button
            onClick={onShowAll}
            className={`profile-item ${!selectedProfile ? 'active' : ''}`}
          >
            <div className="profile-icon">📰</div>
            <div className="profile-info">
              <div className="profile-name">All Posts</div>
              <div className="profile-meta">View all tracked profiles</div>
            </div>
          </button>

          {profiles.map((profile) => (
            <button
              key={profile.id}
              onClick={() => onProfileSelect(profile.id)}
              className={`profile-item ${selectedProfile === profile.id ? 'active' : ''}`}
            >
              {profile.profile_image ? (
                <img
                  src={profile.profile_image}
                  alt={profile.name}
                  className="profile-avatar"
                />
              ) : (
                <div className="profile-icon">👤</div>
              )}
              <div className="profile-info">
                <div className="profile-name">{profile.name || 'Unknown'}</div>
                <div className="profile-meta">
                  {profile.headline && profile.headline.length > 50
                    ? profile.headline.substring(0, 50) + '...'
                    : profile.headline || 'No headline'}
                </div>
                {profile.last_scraped && (
                  <div className="profile-date">
                    Last updated: {new Date(profile.last_scraped).toLocaleDateString()}
                  </div>
                )}
              </div>
            </button>
          ))}
        </>
      )}
    </div>
  );
}

export default ProfileList;
