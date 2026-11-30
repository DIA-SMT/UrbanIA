import type { Config } from "tailwindcss";

/*
 * Sistema visual compartido con Applaza (DIA): azul municipal #0166ff como
 * primario, celeste #2db0ff, amarillo #f4dc00 y navy #09234c para titulos.
 *
 * `sky` y `slate` se redefinen en vez de agregar escalas nuevas: los componentes
 * ya usan esas dos familias en todos lados (acento y neutros), asi que cambiar
 * la escala alinea la plataforma entera sin reescribir cada clase. Los neutros
 * quedan levemente azulados, como en Applaza, en lugar del gris pizarra.
 */
const applazaBlue = {
  50: "#eaf3ff",
  100: "#d6e8ff",
  200: "#b3d4ff",
  300: "#85b8ff",
  400: "#4d97ff",
  500: "#1f7aff",
  600: "#0166ff",
  700: "#0052d9",
  800: "#0047c2",
  900: "#0a3680",
  950: "#09234c"
};

const applazaNeutral = {
  50: "#f5f8fe",
  100: "#edf2fa",
  200: "#d8e4f5",
  300: "#bfcfe6",
  400: "#8b9db8",
  500: "#65758b",
  600: "#51647c",
  700: "#344a68",
  800: "#1f3557",
  900: "#10284d",
  950: "#09234c"
};

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        sky: applazaBlue,
        slate: applazaNeutral,
        "urban-canvas": "#f5f8fe",
        civic: {
          // Superficies del tema oscuro: navy profundo en lugar del casi negro anterior.
          ink: "#05162f",
          panel: "#0b2549",
          line: "#1e3f70",
          navy: "#09234c",
          blue: "#0166ff",
          "blue-deep": "#0047c2",
          sky: "#2db0ff",
          aqua: "#2db0ff",
          amber: "#f4dc00",
          rose: "#ef5b85",
          /// Verde acento Ciudad Digital (AGENTS.md): estados positivos puntuales,
          /// como el apoyo a una norma. Nunca como color dominante.
          green: "#81fc87",
          // Tintes pastel de Applaza para tarjetas por categoria.
          "tint-blue": "#eaf3ff",
          "tint-sky": "#e4f5ff",
          "tint-yellow": "#fff7d1",
          "tint-green": "#e6f7ec"
        }
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-outfit)", "var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      borderRadius: {
        // Cards de Applaza (--radius-card). xl (12px) ya coincide con inputs y botones cuadrados.
        "2xl": "18px"
      },
      boxShadow: {
        glow: "0 0 40px rgba(1, 102, 255, 0.18)",
        card: "0 2px 12px rgba(9, 35, 76, 0.04)",
        "card-hover": "0 6px 24px rgba(9, 35, 76, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
