/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080B16',
          900: '#0E1326',
          800: '#141B34',
          700: '#1D2747',
        },
        cyan: {
          neon: '#00E5FF',
        },
        purple: {
          electric: '#8B5CF6',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 24px rgba(0, 229, 255, 0.28)',
        'glow-purple': '0 0 24px rgba(139, 92, 246, 0.28)',
      },
    },
  },
  plugins: [],
};
