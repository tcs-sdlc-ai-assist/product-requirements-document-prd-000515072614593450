import PropTypes from 'prop-types';
import { Header } from './Header';
import { Footer } from './Footer';

/**
 * PublicLayout — shell for public and auth pages (no sidebar).
 * Header + full-width content + Footer.
 */
export function PublicLayout({ user, onLogout, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header user={user} onLogout={onLogout} />

      <main className="flex-1">
        <div className="mx-auto max-w-[1100px] p-6">
          {children}
        </div>
      </main>

      <Footer />
    </div>
  );
}

PublicLayout.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    avatar: PropTypes.string,
  }),
  onLogout: PropTypes.func,
  children: PropTypes.node,
};
