/**
 * Simple footer — centered copyright text, border-t, muted foreground.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border py-6 text-center text-sm text-foreground-muted">
      &copy; {currentYear} Blog SPA Platform. All rights reserved.
    </footer>
  );
}
