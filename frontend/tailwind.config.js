/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f9',
          100: '#d8e1f0',
          200: '#b4c5e2',
          300: '#84a0cf',
          400: '#5376b5',
          500: '#355796',
          600: '#264279',
          700: '#1e335f',
          800: '#152547',
          900: '#0b1530',
          950: '#060c1f',
        },
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 2px 15px -3px rgba(11, 21, 48, 0.06), 0 4px 6px -4px rgba(11, 21, 48, 0.04)',
        card: '0 4px 24px -4px rgba(11, 21, 48, 0.08), 0 1px 2px 0 rgba(11, 21, 48, 0.04)',
        elevated: '0 12px 40px -8px rgba(11, 21, 48, 0.14), 0 4px 12px -4px rgba(124, 58, 237, 0.1)',
        glow: '0 0 40px -10px rgba(124, 58, 237, 0.45)',
      },
      backgroundImage: {
        'navy-gradient': 'linear-gradient(135deg, #0b1530 0%, #152547 50%, #2e1065 100%)',
        'brand-gradient': 'linear-gradient(135deg, #6d28d9 0%, #7c3aed 50%, #4f46e5 100%)',
        'subtle-mesh':
          'radial-gradient(at 15% 20%, rgba(124, 58, 237, 0.14) 0px, transparent 50%), radial-gradient(at 85% 15%, rgba(79, 70, 229, 0.14) 0px, transparent 50%), radial-gradient(at 50% 85%, rgba(11, 21, 48, 0.06) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
};
