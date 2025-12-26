import puppeteer from 'puppeteer';

export async function scrapeLinkedInProfile(profileUrl) {
  let browser;

  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920x1080'
      ]
    });

    const page = await browser.newPage();

    // Set viewport and user agent
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    console.log(`Navigating to: ${profileUrl}`);

    // Navigate to the profile with recent posts view
    const postsUrl = `${profileUrl}/recent-activity/all/`;
    await page.goto(postsUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000
    });

    // Wait a bit for content to load
    await page.waitForTimeout(3000);

    // Try to scroll to load more posts
    await autoScroll(page);

    // Extract profile information
    const profileData = await page.evaluate(() => {
      const data = {
        name: '',
        headline: '',
        profileImage: ''
      };

      // Try to get profile name
      const nameElement = document.querySelector('h1.text-heading-xlarge') ||
                          document.querySelector('.pv-text-details__left-panel h1');
      if (nameElement) {
        data.name = nameElement.textContent.trim();
      }

      // Try to get headline
      const headlineElement = document.querySelector('.text-body-medium') ||
                              document.querySelector('.pv-text-details__left-panel .text-body-medium');
      if (headlineElement) {
        data.headline = headlineElement.textContent.trim();
      }

      // Try to get profile image
      const imageElement = document.querySelector('img.pv-top-card-profile-picture__image') ||
                           document.querySelector('img[alt*="profile picture"]');
      if (imageElement) {
        data.profileImage = imageElement.src;
      }

      return data;
    });

    console.log('Profile data extracted:', profileData);

    // Extract posts
    const posts = await page.evaluate(() => {
      const postElements = document.querySelectorAll('[data-urn*="urn:li:activity"]') ||
                           document.querySelectorAll('.feed-shared-update-v2') ||
                           document.querySelectorAll('article') ||
                           document.querySelectorAll('.profile-creator-shared-feed-update__container');

      const extractedPosts = [];

      postElements.forEach((postElement, index) => {
        try {
          const post = {
            postId: `post-${Date.now()}-${index}`,
            content: '',
            postedDate: '',
            likes: 0,
            comments: 0,
            shares: 0,
            postUrl: '',
            images: []
          };

          // Get post ID from data attributes
          const urnElement = postElement.closest('[data-urn]');
          if (urnElement) {
            post.postId = urnElement.getAttribute('data-urn');
          }

          // Extract content
          const contentElement = postElement.querySelector('.feed-shared-update-v2__description') ||
                                postElement.querySelector('.feed-shared-text') ||
                                postElement.querySelector('[data-test-id="main-feed-activity-card__commentary"]') ||
                                postElement.querySelector('.update-components-text');

          if (contentElement) {
            // Get the visible text, handling "see more" collapsed content
            const fullText = contentElement.textContent.trim();
            post.content = fullText;
          }

          // Extract posted date
          const dateElement = postElement.querySelector('.feed-shared-actor__sub-description') ||
                             postElement.querySelector('time') ||
                             postElement.querySelector('.update-components-actor__sub-description');

          if (dateElement) {
            const dateText = dateElement.textContent.trim();
            post.postedDate = dateText;
          }

          // Extract engagement metrics
          const socialElement = postElement.querySelector('.social-details-social-counts');
          if (socialElement) {
            // Likes
            const likesElement = socialElement.querySelector('.social-details-social-counts__reactions-count') ||
                                socialElement.querySelector('[aria-label*="reaction"]');
            if (likesElement) {
              const likesText = likesElement.textContent.trim();
              post.likes = parseInt(likesText.replace(/,/g, '')) || 0;
            }

            // Comments
            const commentsElement = socialElement.querySelector('[aria-label*="comment"]') ||
                                   socialElement.querySelector('.social-details-social-counts__comments');
            if (commentsElement) {
              const commentsText = commentsElement.textContent.trim();
              post.comments = parseInt(commentsText.replace(/,/g, '')) || 0;
            }
          }

          // Extract images
          const imageElements = postElement.querySelectorAll('img[src*="media"]');
          imageElements.forEach(img => {
            if (img.src && !img.src.includes('profile-picture')) {
              post.images.push(img.src);
            }
          });

          // Try to get post URL
          const linkElement = postElement.querySelector('a[href*="/feed/update/"]') ||
                             postElement.querySelector('a[href*="activity"]');
          if (linkElement) {
            post.postUrl = linkElement.href;
          }

          // Only add if we have content
          if (post.content) {
            extractedPosts.push(post);
          }
        } catch (error) {
          console.error('Error extracting post:', error);
        }
      });

      return extractedPosts;
    });

    console.log(`Extracted ${posts.length} posts`);

    await browser.close();

    return {
      success: true,
      profile: profileData,
      posts: posts,
      count: posts.length
    };

  } catch (error) {
    console.error('Scraping error:', error);
    if (browser) {
      await browser.close();
    }

    return {
      success: false,
      error: error.message,
      profile: null,
      posts: []
    };
  }
}

// Auto scroll function to load more content
async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let totalHeight = 0;
      const distance = 100;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;

        // Scroll for a maximum amount or until we reach the bottom
        if (totalHeight >= scrollHeight || totalHeight >= 5000) {
          clearInterval(timer);
          resolve();
        }
      }, 100);
    });
  });
}
