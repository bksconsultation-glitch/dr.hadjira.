/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Clinic brand palette — Dr. Hadj Henni, Chirurgie et Proctolaser
        clinic: {
          blue: '#0B5FA8',      // primary medical blue (from logo)
          'blue-dark': '#08487E',
          'blue-light': '#E8F1FA',
          gray: '#F4F6F8',      // light gray background
          'gray-border': '#E2E8F0',
          ink: '#1E293B',
        },
        status: {
          new: '#94A3B8',
          contacted: '#0EA5E9',
          booked: '#F59E0B',
          confirmed: '#6366F1',
          visited: '#10B981',
          noshow: '#EF4444',
          followup: '#A855F7',
        },
      },
      fontFamily: {
        sans: ['Tajawal', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
