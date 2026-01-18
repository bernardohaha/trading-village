/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: '#0f172a',
        chakra: {
          blue: '#00f0ff',
          glow: 'rgba(0, 240, 255, 0.6)'
        },
        fox: {
          orange: '#ff6b00'
        },
        healing: {
            green: '#00ff9d'
        }
      },
      fontFamily: {
        pixel: ['"Vt323"', 'monospace'], // Changed to Vt323 as it's more readable than Press Start
        sans: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'village': "url('/src/assets/village-bg.png')",
      }
    },
  },
  plugins: [],
}
