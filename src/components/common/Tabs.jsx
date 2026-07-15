import { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * Accessible tab panel with keyboard navigation.
 */
export function Tabs({ tabs = [], defaultTab, className = '' }) {
  const [activeId, setActiveId] = useState(defaultTab || (tabs[0] && tabs[0].id) || '');
  const tabRefs = useRef({});

  const activeTab = tabs.find((t) => t.id === activeId) || tabs[0];

  const handleKeyDown = useCallback(
    (e) => {
      const currentIdx = tabs.findIndex((t) => t.id === activeId);
      let nextIdx = currentIdx;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextIdx = (currentIdx + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        e.preventDefault();
        nextIdx = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        nextIdx = tabs.length - 1;
      } else {
        return;
      }

      const nextTab = tabs[nextIdx];
      setActiveId(nextTab.id);
      tabRefs.current[nextTab.id]?.focus();
    },
    [activeId, tabs]
  );

  if (!tabs.length) return null;

  return (
    <div className={clsx(className)}>
      {/* Tab list */}
      <div
        role="tablist"
        aria-label="Tabs"
        className="flex border-b border-border"
        onKeyDown={handleKeyDown}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            role="tab"
            id={`tab-${tab.id}`}
            type="button"
            aria-selected={tab.id === activeId}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={tab.id === activeId ? 0 : -1}
            onClick={() => setActiveId(tab.id)}
            className={clsx(
              'px-4 py-2.5 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
              tab.id === activeId
                ? 'border-b-2 border-primary-600 text-foreground'
                : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab panel */}
      {activeTab && (
        <div
          role="tabpanel"
          id={`tabpanel-${activeTab.id}`}
          aria-labelledby={`tab-${activeTab.id}`}
          tabIndex={0}
          className="pt-4"
        >
          {activeTab.content}
        </div>
      )}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      content: PropTypes.node.isRequired,
    })
  ).isRequired,
  defaultTab: PropTypes.string,
  className: PropTypes.string,
};
