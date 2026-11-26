/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dut: {
          50: '#eef4fb',
          100: '#dce8f7',
          200: '#bdd4f0',
          600: '#1657a8',
          700: '#0a468c',
          800: '#003b7a',
          900: '#002752',
          surface: '#f4f6f9',
          'surface-dim': '#e6ebf2',
          'surface-bright': '#ffffff',
          'surface-container-lowest': '#ffffff',
          'surface-container-low': '#f8f9fb',
          'surface-container': '#eef1f6',
          'surface-container-high': '#e3e8f0',
          'surface-container-highest': '#cfd7e3',
          'on-surface': '#111827',
          'on-surface-variant': '#4b5563',
          primary: '#003b7a',
          'on-primary': '#ffffff',
          'primary-container': '#0a468c',
          'on-primary-container': '#dce8f7',
          secondary: '#1657a8',
          'secondary-container': '#2563eb',
          outline: '#64748b',
          'outline-variant': '#dfe4ec',
        }
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04)',
        'card-hover': '0 4px 12px rgba(15, 23, 42, 0.06), 0 1px 3px rgba(15, 23, 42, 0.04)',
        popover: '0 12px 32px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.06)',
      }
    },
  },
  plugins: [],
}
