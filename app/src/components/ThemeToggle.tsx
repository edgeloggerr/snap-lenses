import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export default function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const isLight = document.documentElement.classList.contains('light');
    setTheme(isLight ? 'light' : 'dark');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('light', next === 'light');
    document.documentElement.classList.toggle('dark', next === 'dark');
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('snaplens-theme', next);
    } catch {
      // Ignore storage restrictions
    }
    trackEvent('theme_toggle', { theme: next });
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      data-track-name={`theme_toggle_${theme === 'dark' ? 'light' : 'dark'}`}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/8 text-zinc-200 transition-all duration-300 hover:border-[#FFFC00] hover:text-[#FFFC00] cursor-pointer ${
        showLabel ? 'px-3.5 py-2 text-xs font-semibold' : 'h-9 w-9 shrink-0'
      } ${className}`}
    >
      {theme === 'dark' ? (
        <>
          <Sun className="h-4 w-4 text-[#FFFC00]" />
          {showLabel && <span>Light Mode</span>}
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-[#0A0A0B]" />
          {showLabel && <span>Dark Mode</span>}
        </>
      )}
    </button>
  );
}
