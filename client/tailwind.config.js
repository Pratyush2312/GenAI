/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        "brand-panel": "var(--color-brand-panel)",
        border: "var(--color-border)",
        accent: "var(--color-accent)",
        forest: "var(--color-forest)",
        "forest-hover": "var(--color-forest-hover)",
        "on-forest": "var(--color-on-forest)",
        sage: "var(--color-sage)",
        line: "var(--color-line)",
        "field-line": "var(--color-field-line)",
        "chip-line": "var(--color-chip-line)",
        "art-line": "var(--color-art-line)",
        "art-back": "var(--color-art-back)",
        "art-mid": "var(--color-art-mid)",
        "art-card": "var(--color-art-card)",
        "bar-strong": "var(--color-bar-strong)",
        "bar-soft": "var(--color-bar-soft)",
        placeholder: "var(--color-placeholder)",
        error: "var(--color-error)",
        "error-soft": "var(--color-error-soft)",
        "error-line": "var(--color-error-line)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        card: "0 24px 80px -36px rgba(32, 38, 32, 0.22)"
      }
    }
  },
  plugins: []
};
