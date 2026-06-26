/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        apple: {
          blue: '#007AFF',
          green: '#34C759',
          red: '#FF3B30',
          orange: '#FF9500',
          gray: '#F5F5F7',
          border: '#E5E5EA',
        },
      },
      fontFamily: {
        sf: ['-apple-system', 'SF Pro Display', 'BlinkMacSystemFont', 'Helvetica Neue', 'sans-serif'],
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false,
  },
}
