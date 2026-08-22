/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand
        'brand-primary': '#3E54D3',
        'brand-secondary': '#4F80E2',
        'brand-cyan': '#15CDCA',
        'brand-mint': '#4FE0B6',

        // Surfaces — very dark navy, never pure black
        'bg-base': '#0A0D16',
        'bg-elevated-1': '#10131F',
        'bg-elevated-2': '#161A29',
        'bg-elevated-3': '#1E2333',
        'border-subtle': '#262B3D',
        'border-strong': '#343A52',

        // Text
        'text-primary': '#F4F5F9',
        'text-secondary': '#A6ACC2',
        'text-tertiary': '#6E7590',

        // Semantic
        'positive': '#4FE0B6',
        'positive-dim': '#1E3A34',
        'negative': '#E2685F',
        'negative-dim': '#3A2224',

        // Category accents
        'cat-food': '#E2685F',
        'cat-travel': '#4F80E2',
        'cat-fun': '#9C6FE0',
        'cat-shopping': '#E0B04F',
        'cat-bills': '#15CDCA'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      borderRadius: {
        'chat-ai': '4px 20px 20px 20px',
        'chat-user': '20px 4px 20px 20px'
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.3)'
      },
      keyframes: {
        'pulse-dot': {
          '0%, 100%': { opacity: 0.4 },
          '50%': { opacity: 1 }
        },
        'fade-in-up': {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' }
        },
        'scale-in': {
          '0%': { opacity: 0, transform: 'scale(0.96)' },
          '100%': { opacity: 1, transform: 'scale(1)' }
        },
        'thinking-bounce': {
          '0%, 100%': { transform: 'scale(0.5)', opacity: 0.4 },
          '50%': { transform: 'scale(1)', opacity: 1 }
        }
      },
      animation: {
        'pulse-dot': 'pulse-dot 1.4s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.26s ease-out',
        'scale-in': 'scale-in 0.25s ease-out',
        'thinking-bounce': 'thinking-bounce 1.2s ease-in-out infinite'
      }
    }
  },
  plugins: []
}
