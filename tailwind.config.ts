import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#05070D', 900: '#0A0F1C', 800: '#111827', 700: '#1A2236', 600: '#243049' },
        electric: { DEFAULT: '#3B82F6', bright: '#60A5FA', deep: '#1D4ED8' },
        violet: { DEFAULT: '#8B5CF6', bright: '#A78BFA', deep: '#6D28D9' },
        cyan: { DEFAULT: '#06B6D4', bright: '#22D3EE' }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif']
      },
      backgroundImage: {
        'hero-gradient': 'radial-gradient(ellipse at top, rgba(59,130,246,0.15), transparent 60%), radial-gradient(ellipse at bottom right, rgba(139,92,246,0.12), transparent 60%)'
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite'
      },
      keyframes: {
        float: { '0%, 100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } }
      }
    }
  },
  plugins: []
};
export default config;