/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#FAF9F6',
        surface: '#FFFFFF',
        subtle: '#F3F2EE',
        ink: '#111827',
        slate: {
          muted: '#4B5563',
          soft: '#6B7280',
        },
        line: '#E5E7EB',
        'line-strong': '#D1D5DB',
        accent: {
          DEFAULT: '#0F5132',
          hover: '#0B3D26',
          soft: '#ECF5F0',
          border: '#B7D4C5',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.035em',
        tighter: '-0.03em',
      },
    },
  },
  plugins: [],
}
