import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider.jsx";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === "dark"}
      title={`Switch to ${nextTheme} mode`}
      className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-sage hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest">
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}
