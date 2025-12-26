function PostsList({ posts, loading, selectedProfile, profiles }) {
  if (loading) {
    return (
      <div className="posts-loading">
        <div className="spinner"></div>
        <p>Loading posts...</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="empty-posts">
        <h2>📭 No posts yet</h2>
        <p>
          {selectedProfile
            ? 'No posts found for this profile. Try refreshing or add more profiles.'
            : 'Add a LinkedIn profile to start aggregating posts!'}
        </p>
      </div>
    );
  }

  return (
    <div className="posts-list">
      <div className="posts-header">
        <h2>
          {selectedProfile ? 'Profile Posts' : 'All Posts'}
          <span className="post-count">({posts.length})</span>
        </h2>
      </div>

      {posts.map((post, index) => (
        <article key={post.id || index} className="post-card">
          <div className="post-header">
            <div className="post-author">
              {post.profile_image ? (
                <img
                  src={post.profile_image}
                  alt={post.name}
                  className="post-avatar"
                />
              ) : (
                <div className="post-avatar-placeholder">👤</div>
              )}
              <div className="post-author-info">
                <div className="post-author-name">{post.name || 'Unknown Author'}</div>
                {post.headline && (
                  <div className="post-author-headline">{post.headline}</div>
                )}
                {post.posted_date && (
                  <div className="post-date">{post.posted_date}</div>
                )}
              </div>
            </div>
          </div>

          <div className="post-content">
            {post.content || 'No content available'}
          </div>

          {post.images && post.images.length > 0 && (
            <div className="post-images">
              {post.images.map((img, imgIndex) => (
                <img
                  key={imgIndex}
                  src={img}
                  alt={`Post image ${imgIndex + 1}`}
                  className="post-image"
                />
              ))}
            </div>
          )}

          <div className="post-engagement">
            {post.likes > 0 && (
              <span className="engagement-item">
                👍 {post.likes.toLocaleString()} likes
              </span>
            )}
            {post.comments > 0 && (
              <span className="engagement-item">
                💬 {post.comments.toLocaleString()} comments
              </span>
            )}
            {post.shares > 0 && (
              <span className="engagement-item">
                🔄 {post.shares.toLocaleString()} shares
              </span>
            )}
          </div>

          {post.post_url && (
            <div className="post-actions">
              <a
                href={post.post_url}
                target="_blank"
                rel="noopener noreferrer"
                className="view-original-link"
              >
                View on LinkedIn →
              </a>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

export default PostsList;
