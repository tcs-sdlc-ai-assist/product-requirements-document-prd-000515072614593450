/**
 * Seed Data — initializes default data on first load.
 * Pure JS, no React. Reads/writes localStorage directly (no imports from
 * other service files) to avoid circular dependencies.
 */

const USERS_KEY = 'users';
const POSTS_KEY = 'posts';

/**
 * Check if localStorage already has the 'users' key.
 * If not, seed default accounts and sample blog posts.
 */
export function initializeData() {
  try {
    const existing = localStorage.getItem(USERS_KEY);
    if (existing) {
      return;
    }

    // Seed default users
    const users = [
      {
        username: 'admin',
        password: 'admin',
        role: 'admin',
        avatar: 'A',
      },
      {
        username: 'user',
        password: 'user123',
        role: 'user',
        avatar: 'U',
      },
    ];

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    // Seed sample blog posts with realistic content
    const now = new Date();
    const posts = [
      {
        id: 'seed001',
        title: 'Getting Started with Modern Web Development',
        body: 'The landscape of web development has evolved dramatically over the past decade. From simple static pages to complex single-page applications, the tools and frameworks available today empower developers to build rich, interactive experiences. In this post, we explore the fundamentals every aspiring web developer should know — from HTML semantics and CSS layout techniques to JavaScript ES modules and component-based architecture. Whether you are just starting out or looking to refresh your knowledge, understanding these core concepts will set a solid foundation for your journey.',
        author: 'admin',
        created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'seed002',
        title: 'Why Minimalist Design Matters for User Experience',
        body: 'Minimalist design is more than an aesthetic choice — it is a philosophy that prioritizes clarity, usability, and purpose. By stripping away unnecessary elements, a minimalist interface guides users toward their goals with less friction and cognitive load. Studies consistently show that clean layouts with ample whitespace improve readability, reduce bounce rates, and increase user satisfaction. In this article, we discuss the principles behind effective minimalist design: intentional use of color, typographic hierarchy, consistent spacing, and the courage to leave things out. Great design is not about adding more; it is about finding the essential.',
        author: 'admin',
        created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'seed003',
        title: 'Building a Personal Blog: Lessons Learned',
        body: 'After months of planning and building, I finally launched my personal blog — and the journey taught me far more than any tutorial could. From choosing the right tech stack to designing a content strategy, every decision involved trade-offs. I learned that shipping an imperfect version is better than waiting for perfection, that writing consistently matters more than writing brilliantly, and that a simple, fast-loading site outperforms a feature-heavy one every time. If you are thinking about starting your own blog, my advice is straightforward: pick a stack you enjoy, write about what you know, and publish before you feel ready. The rest will follow.',
        author: 'user',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
    ];

    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch (err) {
    // Silently fail — localStorage may be unavailable or full.
    // The app will still function; data operations will return
    // appropriate error responses from the service managers.
    console.error('Failed to initialize seed data:', err.message);
  }
}
