@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;750&family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-display: 'Manrope', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}

@layer base {
  body {
    background-color: #fbfafe; /* Beautiful soft calm purple-tinted background */
    color: #1e1b4b; /* Deep twilight indigo/purple text for higher contrast and soft feel */
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
}

/* Custom styles for animations or specific views */
.blink-red {
  animation: blinkRed 0.4s ease-in-out;
}

@keyframes blinkRed {
  0%, 100% {
    border-color: #ef4444;
    background-color: rgba(239, 68, 68, 0.05);
  }
  50% {
    border-color: transparent;
    background-color: transparent;
  }
}

