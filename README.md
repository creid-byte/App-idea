# LinkedIn Post Aggregator 📱

A modern web application that allows you to track and read LinkedIn posts from your favorite creators in one centralized platform, without needing to visit their profiles repeatedly.

## Features

- **Profile Tracking**: Add LinkedIn profiles by URL and automatically scrape their recent posts
- **Centralized Feed**: View all posts from tracked profiles in a clean, organized interface
- **Profile Filtering**: View posts from all profiles or filter by specific creators
- **Post Details**: See post content, engagement metrics (likes, comments, shares), and images
- **Persistent Storage**: All posts are stored locally in a SQLite database
- **Refresh Functionality**: Update posts to see the latest content
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Backend
- **Node.js** with Express
- **Puppeteer** for web scraping
- **SQLite** (better-sqlite3) for data storage
- **CORS** for cross-origin requests
- **Rate Limiting** to prevent abuse

### Frontend
- **React 18** with modern hooks
- **Vite** for fast development and building
- **Axios** for API requests
- **CSS3** with responsive design

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd linkedin-post-aggregator
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```

   This will install dependencies for the root, backend, and frontend.

   Alternatively, install manually:
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Set up environment variables (optional)**
   ```bash
   cd backend
   cp .env.example .env
   ```

   Edit `.env` if needed (default port is 3001).

## Running the Application

### Development Mode (Recommended)

Run both frontend and backend concurrently:

```bash
npm run dev
```

This will start:
- **Backend** on `http://localhost:3001`
- **Frontend** on `http://localhost:3000`

### Manual Start

Run backend and frontend separately:

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

## Usage

1. **Open your browser** and navigate to `http://localhost:3000`

2. **Add a LinkedIn profile**:
   - Copy a LinkedIn profile URL (format: `https://linkedin.com/in/username`)
   - Paste it into the input field
   - Click "Add Profile"
   - Wait for the scraper to fetch posts (this may take 10-30 seconds)

3. **View posts**:
   - See all posts in the main feed
   - Click on a profile in the sidebar to filter posts
   - Click "All Posts" to see posts from all tracked profiles

4. **Refresh posts**:
   - Click the refresh button (🔄) in the sidebar
   - Re-scrape a profile by adding it again

## Important Notes

### LinkedIn Scraping Limitations

- **Public Profiles Only**: This application can only scrape publicly visible posts
- **Rate Limiting**: LinkedIn may block requests if you scrape too frequently
- **Login Required**: Some profiles require LinkedIn login to view posts
- **Terms of Service**: Web scraping may violate LinkedIn's Terms of Service
- **Educational Purpose**: This project is for educational purposes only

### Recommendations

- Use responsibly and respect LinkedIn's rate limits
- Don't scrape profiles too frequently (built-in rate limiting helps with this)
- This tool works best with public profiles
- For production use, consider LinkedIn's official APIs (requires approval)

## Project Structure

```
linkedin-post-aggregator/
├── backend/
│   ├── database.js          # SQLite database operations
│   ├── scraper.js           # LinkedIn scraping logic
│   ├── server.js            # Express API server
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProfileInput.jsx    # URL input component
│   │   │   ├── ProfileList.jsx     # Sidebar with profiles
│   │   │   └── PostsList.jsx       # Posts display
│   │   ├── App.jsx                 # Main app component
│   │   ├── App.css                 # App styles
│   │   ├── main.jsx                # Entry point
│   │   └── index.css               # Global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json             # Root package with scripts
└── README.md
```

## API Endpoints

### `GET /api/health`
Health check endpoint

### `GET /api/profiles`
Get all tracked profiles

### `GET /api/posts`
Get all posts from all profiles

### `GET /api/posts/:profileId`
Get posts from a specific profile

### `POST /api/scrape`
Scrape a LinkedIn profile
```json
{
  "linkedinUrl": "https://linkedin.com/in/username"
}
```

## Troubleshooting

### Posts not loading
- Ensure the LinkedIn profile URL is correct and public
- Check if the profile has recent posts
- LinkedIn may have blocked the scraper - try again later

### Backend won't start
- Make sure port 3001 is not in use
- Check that all dependencies are installed: `cd backend && npm install`

### Frontend won't start
- Make sure port 3000 is not in use
- Check that all dependencies are installed: `cd frontend && npm install`

### Database issues
- Delete `backend/linkedin-posts.db` and restart the backend
- The database will be recreated automatically

## Future Enhancements

- [ ] Add LinkedIn authentication for private profiles
- [ ] Implement automatic refresh/scheduling
- [ ] Add search and filtering capabilities
- [ ] Export posts to CSV/JSON
- [ ] Dark mode support
- [ ] Browser extension version
- [ ] Multiple user accounts
- [ ] Post analytics and insights

## Contributing

This is an educational project. Feel free to fork and modify as needed.

## License

MIT License - Feel free to use this project for learning and educational purposes.

## Disclaimer

This application is for educational purposes only. Web scraping may violate LinkedIn's Terms of Service. Use at your own risk. For production applications, please use LinkedIn's official APIs.

---

**Built with ❤️ for learning web scraping and full-stack development**
