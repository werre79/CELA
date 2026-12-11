/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // Terracotta accent — used sparingly, for CTAs and highlights
        terra: {
          100: '#FDF0E0',
          200: '#F9D8B0',
          300: '#F5C77E',
          400: '#EDAC61',
          500: '#E8945A',
          600: '#D97736',
          700: '#C4622D',
          800: '#9A4420',
          900: '#7A3318',
        },

        // Primary (forest) / accent (terracotta)
        primary: {
          DEFAULT: '#2B5F4E',
          glow:    '#3D7A66',
        },
        accent: {
          DEFAULT: '#C4622D',
          glow:    '#E8945A',
        },
      },

      fontFamily: {
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
        serif: ['"DM Serif Display"', 'serif'],
      },

      borderRadius: {
        'pill': '9999px',
        'glass': '24px',
        'squircle': '20px',
      },

      animation: {
        'fade-in':          'fadeIn 0.8s 0.5s ease-out both',
        'float':            'float 8s ease-in-out infinite',
      },

      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
      },
    },
  },

  plugins: [
    require('@tailwindcss/typography'),

    function ({ addUtilities }) {
      addUtilities({
        '.glass-card': {
          'background':            'rgba(255, 255, 255, 0.06)',
          'backdrop-filter':       'blur(20px)',
          '-webkit-backdrop-filter': 'blur(20px)',
          'border':                '1px solid rgba(255, 255, 255, 0.10)',
          'transition':            'all 0.35s ease',
        },
      });
    },
  ],
};