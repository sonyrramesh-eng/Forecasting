import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
      colors: {
        dw: {
          bg: '#070b18',
          panel: '#101a30',
          panel2: '#14213b',
          cyan: '#42e8f5',
          teal: '#38d9bd',
          muted: '#8fa4c5',
          text: '#edf5ff',
          purple: '#9b8cff',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
