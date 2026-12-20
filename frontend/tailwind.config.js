/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#0a0e1a',
          card: '#0f1629',
          'card-hover': '#131c35',
          border: '#1e2d4a',
          'border-light': '#2a3e66',
          primary: '#00ff88',
          secondary: '#00d4ff',
          accent: '#ff6b6b',
          purple: '#8b5cf6',
          yellow: '#fbbf24',
          orange: '#f97316',
          text: '#e2e8f0',
          muted: '#64748b',
          dim: '#334155',
          dark: '#060913',
        },
        severity: {
          critical: '#ff3b3b',
          high: '#ff8800',
          medium: '#fbbf24',
          low: '#00d4ff',
          informational: '#94a3b8',
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon-green': '0 0 15px rgba(0, 255, 136, 0.45)',
        'neon-cyan': '0 0 15px rgba(0, 212, 255, 0.45)',
        'neon-red': '0 0 15px rgba(255, 107, 107, 0.45)',
        'neon-purple': '0 0 15px rgba(139, 92, 246, 0.45)',
        'neon-yellow': '0 0 15px rgba(251, 191, 36, 0.45)',
        'card-glow': '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 0 0 1px rgba(30, 45, 74, 0.6)',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: 1, filter: 'drop-shadow(0 0 8px rgba(0,255,136,0.8))' },
          '50%': { opacity: 0.6, filter: 'drop-shadow(0 0 2px rgba(0,255,136,0.3))' },
        },
        'scanner-line': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        },
        'matrix-rain': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 1000px' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(-20px)', opacity: 0 },
          '100%': { transform: 'translateX(0)', opacity: 1 },
        },
        'radar-sweep': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'flicker': {
          '0%, 19.999%, 22%, 62.999%, 64%, 64.999%, 70%, 100%': { opacity: 0.99 },
          '20%, 21.999%, 63%, 63.999%, 65%, 69.999%': { opacity: 0.4 },
        }
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanner': 'scanner-line 3s linear infinite',
        'matrix': 'matrix-rain 20s linear infinite',
        'slide-in': 'slide-in 0.3s ease-out forwards',
        'radar': 'radar-sweep 4s linear infinite',
        'flicker': 'flicker 3s infinite',
      },
    },
  },
  plugins: [],
}
