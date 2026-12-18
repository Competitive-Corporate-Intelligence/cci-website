import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts,md}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#132B55',
          900: '#132B55',
          800: '#1B3768',
          700: '#2B4677',
          600: '#4A5F88',
        },
        slate: {
          muted: '#5B6577',
        },
        paper: '#F6F5F1',
        line: '#E3E1DA',
        accent: {
          DEFAULT: '#7A5F3A', // 5.96:1 on white, 5.46:1 on paper
          light: '#C8AD82',
          dark: '#5F4A2D',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4 Variable"', 'Georgia', 'serif'],
      },
      maxWidth: {
        prose: '68ch',
      },
    },
  },
  plugins: [typography],
};
