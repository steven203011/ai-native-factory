import { useEffect, useState } from 'react';
import { ThemeToggle } from './components/ThemeToggle';
import { FactoryBoard } from './features/board/FactoryBoard';

type Theme = 'light' | 'dark';

export function App() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">AI-Native Factory Board</h1>
          <p className="app-subtitle">
            Humans set intent &amp; merge. Specialist agents build, test, review, and learn.
          </p>
        </div>
        <ThemeToggle
          theme={theme}
          onToggle={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        />
      </header>
      <FactoryBoard />
    </div>
  );
}
