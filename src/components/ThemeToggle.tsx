type Theme = 'light' | 'dark';

type ThemeToggleProps = {
  theme: Theme;
  onToggle: () => void;
};

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const nextLabel = theme === 'light' ? 'Dark' : 'Light';
  return (
    <button
      type="button"
      className="button"
      onClick={onToggle}
      aria-label={`Switch to ${nextLabel.toLowerCase()} theme`}
    >
      {theme === 'light' ? '🌙 Dark mode' : '☀️ Light mode'}
    </button>
  );
}
