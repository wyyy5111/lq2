import tailwindcssAnimate from 'tailwindcss-animate';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1f4ab8',
          light: '#3e63eb',
          dark: '#142f7a',
          muted: '#d0dcff',
          foreground: '#f8fafc',
        },
        accent: '#ff6b6b',
        success: '#22c55e',
        warning: '#f59e0b',
        info: '#38bdf8',
      },
      boxShadow: {
        brand: '0 20px 45px -20px rgba(31, 74, 184, 0.45)',
        glass: '0 25px 80px -45px rgba(15, 23, 42, 0.35)',
      },
      borderRadius: {
        '2xl': '1.5rem',
        '3xl': '2.25rem',
      },
      fontFamily: {
        display: ['"Poppins"', 'ui-sans-serif', 'system-ui'],
        body: ['"Inter"', 'ui-sans-serif', 'system-ui'],
      },
      backgroundImage: {
        'brand-radial': 'radial-gradient(circle at top, rgba(31, 74, 184, 0.16), transparent 55%)',
        'brand-glow': 'linear-gradient(135deg, rgba(31, 74, 184, 0.85) 0%, rgba(63, 131, 248, 0.75) 100%)',
      },
      keyframes: {
        'float-soft': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        'float-soft': 'float-soft 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 3.5s ease-in-out infinite',
        'scale-in': 'scale-in 0.35s ease-out forwards',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
