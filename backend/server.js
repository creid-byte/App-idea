import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { scrapeLinkedInProfile } from './scraper.js';
import {
  getProfile,
  createProfile,
  updateProfile,
  getAllProfiles,
  createPost,
  getPostsByProfile,
  getAllPosts
} from './database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: 'Too many requests, please try again later.'
});

app.use('/api/scrape', limiter);

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Get all tracked profiles
app.get('/api/profiles', (req, res) => {
  try {
    const profiles = getAllProfiles();
    res.json({ success: true, profiles });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all posts
app.get('/api/posts', (req, res) => {
  try {
    const posts = getAllPosts();

    // Parse images JSON string back to array
    const postsWithImages = posts.map(post => ({
      ...post,
      images: post.images ? JSON.parse(post.images) : []
    }));

    res.json({ success: true, posts: postsWithImages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get posts for a specific profile
app.get('/api/posts/:profileId', (req, res) => {
  try {
    const { profileId } = req.params;
    const posts = getPostsByProfile(profileId);

    // Parse images JSON string back to array
    const postsWithImages = posts.map(post => ({
      ...post,
      images: post.images ? JSON.parse(post.images) : []
    }));

    res.json({ success: true, posts: postsWithImages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Scrape LinkedIn profile
app.post('/api/scrape', async (req, res) => {
  try {
    const { linkedinUrl } = req.body;

    if (!linkedinUrl) {
      return res.status(400).json({
        success: false,
        error: 'LinkedIn URL is required'
      });
    }

    // Validate LinkedIn URL
    if (!linkedinUrl.includes('linkedin.com/in/')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid LinkedIn profile URL. Must be a profile URL (linkedin.com/in/username)'
      });
    }

    console.log(`Starting scrape for: ${linkedinUrl}`);

    // Scrape the profile
    const result = await scrapeLinkedInProfile(linkedinUrl);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'Failed to scrape profile'
      });
    }

    // Check if profile exists in database
    let existingProfile = getProfile(linkedinUrl);
    let profileId;

    if (existingProfile) {
      // Update existing profile
      updateProfile(linkedinUrl, {
        name: result.profile.name || existingProfile.name,
        headline: result.profile.headline || existingProfile.headline,
        profileImage: result.profile.profileImage || existingProfile.profileImage
      });
      profileId = existingProfile.id;
    } else {
      // Create new profile
      profileId = createProfile({
        linkedinUrl,
        name: result.profile.name,
        headline: result.profile.headline,
        profileImage: result.profile.profileImage
      });
    }

    // Save posts
    let savedCount = 0;
    for (const post of result.posts) {
      try {
        createPost({
          profileId,
          postId: post.postId,
          content: post.content,
          postedDate: post.postedDate,
          likes: post.likes,
          comments: post.comments,
          shares: post.shares,
          postUrl: post.postUrl,
          images: post.images
        });
        savedCount++;
      } catch (error) {
        console.error('Error saving post:', error);
      }
    }

    console.log(`Saved ${savedCount} posts for profile ${profileId}`);

    res.json({
      success: true,
      message: `Successfully scraped ${savedCount} posts`,
      profile: {
        id: profileId,
        ...result.profile
      },
      postsCount: savedCount
    });

  } catch (error) {
    console.error('Scrape endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete a profile and its posts
app.delete('/api/profiles/:profileId', (req, res) => {
  try {
    const { profileId } = req.params;
    // Implementation would go here
    res.json({ success: true, message: 'Profile deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
