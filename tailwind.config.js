/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        kingdomDark: '#030114',
        royalGold: '#fbc531',
        magicPurple: '#8c4ff2',
        magicPink: '#fa3c92',
        dreamCyan: '#00f2fe',
        dreamGreen: '#39ff14'
      },
      fontFamily: {
        cinematic: ['Space Grotesk', 'sans-serif'],
        whimsical: ['Quicksand', 'sans-serif'],
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite alternate',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite alternate',
        'spin-slow': 'spinSlow 20s linear infinite',
      },
      keyframes: {
        float: {
          '0%': { transform: 'translateY(0px) rotate(0deg)' },
          '100%': { transform: 'translateY(-15px) rotate(3deg)' },
        },
        pulseSubtle: {
          '0%': { transform: 'scale(0.98)', opacity: '0.8' },
          '100%': { transform: 'scale(1.02)', opacity: '1' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
}
