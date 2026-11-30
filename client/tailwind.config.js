/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        orange: {
          DEFAULT: '#F47716',
          soft: '#FFF1E2',
          deep: '#D9620A',
        },
        cream: '#FFF8F0',
        ink: '#222222',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 32px -12px rgba(244, 119, 22, 0.25)',
        card: '0 18px 40px -24px rgba(34, 34, 34, 0.28)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%': { boxShadow: '0 0 0 0 rgba(244,119,22,0.35)' },
          '70%': { boxShadow: '0 0 0 16px rgba(244,119,22,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(244,119,22,0)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        fadeUp: 'fadeUp 0.6s ease-out both',
        pulseRing: 'pulseRing 2.4s infinite',
      },
    },
  },
  plugins: [],
};
