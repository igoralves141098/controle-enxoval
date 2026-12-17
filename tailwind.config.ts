import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        border: 'var(--border)',
        sage: {
          DEFAULT: 'var(--sage)',
          foreground: 'var(--sage-foreground)',
          soft: 'var(--sage-soft)',
          border: 'var(--sage-border)',
        },
        sand: {
          DEFAULT: 'var(--sand)',
          soft: 'var(--sand-soft)',
          border: 'var(--sand-border)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
          soft: 'var(--destructive-soft)',
        },
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgba(38, 36, 32, 0.04), 0 1px 2px -1px rgba(38, 36, 32, 0.04)',
        elevated: '0 10px 30px -10px rgba(38, 36, 32, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
