"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, CircleHelp, LogIn, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { LegalLink } from "@/components/public/legal-dialog";

/**
 * Chrome y sistema visual del portal ciudadano, compartido por la landing, el
 * explorador del Código y la pantalla de aportes. Vive acá para que las tres
 * pantallas no se desincronicen.
 */

export type ThemeMode = "dark" | "light";

const THEME_KEY = "urbania-portal-theme";

function applyTheme(theme: ThemeMode) {
  // Hay que togglear TAMBIEN "dark": las variantes dark: de Tailwind miran esa
  // clase del <html> (darkMode: "class"), y la gestion interna la setea con otra
  // clave de storage. Si el portal solo maneja urban-light, un "dark" heredado
  // queda pegado y conviven ambas clases: los componentes con isLight se ven
  // claros pero los que usan dark: (el chat de Migue) se renderizan oscuros, con
  // los overrides !important de urban-light lavandoles los inputs por encima.
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.classList.toggle("urban-light", theme === "light");
  document.documentElement.style.colorScheme = theme;
}

export function usePortalTheme() {
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    setTheme(saved);
    applyTheme(saved);

    return () => {
      // Limpia ambas clases: la proxima superficie (shell interno, login) aplica
      // su propio tema al montar. Dejar "dark" aca reintroduce la mezcla.
      document.documentElement.classList.remove("urban-light", "dark");
      document.documentElement.style.colorScheme = "light";
    };
  }, []);

  function toggleTheme() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }

  return { theme, isLight: theme === "light", toggleTheme };
}

export function PortalHeader({
  isLight,
  onToggleTheme,
  active,
  onStartTour
}: {
  isLight: boolean;
  onToggleTheme: () => void;
  active?: "inicio" | "codigo" | "presentar" | "audiencias" | "ayuda" | "sugerencias";
  /** Si la pantalla tiene recorrido guiado, esto muestra "¿Como funciona?". */
  onStartTour?: () => void;
}) {
  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md ${
        isLight ? "border-slate-200 bg-white/90 shadow-[0_1px_0_rgba(9,35,76,0.03)]" : "border-white/10 bg-[#05162f]/85"
      }`}
    >
      <div className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-3 px-5 py-3">
        {/* Lockup de Applaza: logo oficial + ciudad, separador y producto. */}
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2.5">
          <Image
            src="/brand/logo-municipalidad-smt-transparent.png"
            alt="Municipalidad de San Miguel de Tucuman"
            width={40}
            height={40}
            priority
            className="h-10 w-10 shrink-0 object-contain"
          />
          <span className={`hidden shrink-0 whitespace-nowrap leading-tight xl:block ${isLight ? "text-slate-950" : "text-white"}`}>
            <small className={`block text-[10px] font-semibold uppercase tracking-[0.12em] ${isLight ? "text-slate-500" : "text-slate-400"}`}>
              Ciudad
            </small>
            <b className="block font-display text-[15px] font-bold tracking-[-0.015em]">San Miguel de Tucumán</b>
          </span>
          <i aria-hidden className={`mx-1.5 hidden h-9 w-[1.5px] shrink-0 xl:block ${isLight ? "bg-[#c5d6ec]" : "bg-white/15"}`} />
          <div className="min-w-0">
            <p className={`flex items-center gap-2 font-display text-[17px] font-bold leading-none tracking-[-0.015em] ${isLight ? "text-slate-950" : "text-white"}`}>
              UrbanIA
              {/* Distintivo permanente, no un cartel que se cierra y no vuelve:
                  la plataforma esta en beta y quien la usa tiene que poder verlo
                  en cualquier momento, no solo en la primera visita. */}
              <span
                className={`rounded-full border px-2 py-0.5 font-sans text-[9px] font-bold uppercase tracking-[0.12em] ${
                  isLight
                    ? "border-[#f2e4a0] bg-[#fff7d1] text-[#7a5c00]"
                    : "border-amber-300/30 bg-amber-300/10 text-amber-200"
                }`}
              >
                Beta
              </span>
            </p>
            <p className={`mt-1 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.12em] ${isLight ? "text-sky-600" : "text-sky-200/80"}`}>
              Portal ciudadano
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          <NavLink href="/" label="Inicio" isLight={isLight} active={active === "inicio"} />
          <NavLink href="/codigo" label="Codigo" isLight={isLight} active={active === "codigo"} />
          <NavLink href="/presentar" label="Participacion" isLight={isLight} active={active === "presentar"} />
          <NavLink href="/audiencias-publicas" label="Audiencias" isLight={isLight} active={active === "audiencias"} />
          <NavLink href="/ayuda" label="Ayuda" isLight={isLight} active={active === "ayuda"} dataTour="ayuda" />
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {onStartTour ? (
            <button
              onClick={onStartTour}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition ${
                isLight
                  ? "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
                  : "border-white/10 text-slate-300 hover:border-sky-300/40 hover:text-sky-200"
              }`}
              title="Recorrido guiado por esta pantalla"
            >
              <CircleHelp className="h-4 w-4" />
              <span className="hidden md:inline">¿Cómo funciona?</span>
            </button>
          ) : null}
          <button
            onClick={onToggleTheme}
            className={iconControlClass(isLight)}
            aria-label={isLight ? "Activar modo oscuro" : "Activar modo claro"}
            title={isLight ? "Modo oscuro" : "Modo claro"}
          >
            {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <PortalAccountMenu isLight={isLight} />
        </div>
      </div>
    </header>
  );
}

/**
 * `permissions` llega resuelto desde /api/auth?action=me. El menú decide con el
 * PERMISO y no con el nombre del rol, así el día que un administrador le conceda
 * `internal.view` a Ciudadano desde la matriz, estas cuentas ven la puerta sin
 * que haya que tocar código. Es la misma pregunta que se hace el servidor.
 */
type PortalSessionUser = { name: string; role: string; permissions?: string[] };

const portalRoleLabels: Record<string, string> = {
  ADMIN: "Administración",
  OBSERVER: "Consulta",
  CPU_USER: "Usuario municipal",
  CITIZEN: "Ciudadano/a"
};

function PortalAccountMenu({ isLight }: { isLight: boolean }) {
  const [user, setUser] = useState<PortalSessionUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const puedeEntrarAlSistemaInterno = user?.permissions?.includes("internal.view") ?? false;

  useEffect(() => {
    let mounted = true;
    fetch("/api/auth?action=me", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        if (mounted) setUser(payload.user ?? null);
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setLoaded(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  async function logout() {
    try {
      await fetch("/api/auth?action=logout", { method: "POST" });
    } finally {
      window.location.href = "/";
    }
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className={`group inline-flex h-10 items-center gap-1 rounded-full border p-1 pr-2 transition focus:outline-none focus:ring-2 focus:ring-[#0166ff]/30 ${
          isLight
            ? "border-slate-200 bg-white text-slate-600 shadow-sm hover:border-sky-300 hover:text-sky-700"
            : "border-white/10 bg-white/[0.05] text-slate-200 hover:border-sky-300/40 hover:bg-white/[0.09]"
        }`}
        aria-label={user ? `Cuenta de ${user.name}` : "Opciones de acceso"}
        aria-expanded={open}
        aria-haspopup="menu"
        title={user ? user.name : "Ingresar"}
      >
        <span className={`relative grid h-8 w-8 place-items-center rounded-full ${user ? "bg-[#0166ff] text-white" : isLight ? "bg-slate-100 text-slate-600" : "bg-white/10 text-slate-200"}`}>
          <UserRound className="h-[18px] w-[18px]" strokeWidth={2.2} />
          {user ? <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-[#0b2549]" /> : null}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div
          role="menu"
          className={`absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border shadow-[0_18px_45px_rgba(9,35,76,0.18)] ${
            isLight ? "border-slate-200 bg-white" : "border-white/10 bg-[#0b2549]"
          }`}
        >
          <div className={`border-b px-4 py-3.5 ${isLight ? "border-slate-100" : "border-white/10"}`}>
            <p className={`truncate text-sm font-extrabold ${isLight ? "text-slate-900" : "text-white"}`}>
              {!loaded ? "Comprobando sesión…" : user?.name ?? "Cuenta ciudadana"}
            </p>
            <p className={`mt-1 text-xs ${isLight ? "text-slate-500" : "text-slate-400"}`}>
              {user ? portalRoleLabels[user.role] ?? user.role : "Acceso mediante Cidituc"}
            </p>
          </div>

          {user ? (
            // Con sesión, "Ingresar" no es una opción: ya ingresaste. Antes había
            // acá una fila deshabilitada que solo repetía lo que ya dicen el
            // nombre, el rol y el punto verde del avatar. En su lugar va la única
            // puerta que faltaba: hasta ahora, desde el portal no existía ningún
            // link al sistema interno y había que escribir /admin a mano.
            puedeEntrarAlSistemaInterno ? (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-bold transition ${
                  isLight ? "text-sky-700 hover:bg-sky-50" : "text-sky-200 hover:bg-white/[0.06]"
                }`}
              >
                <ArrowRight className="h-4 w-4" />
                Sistema interno
              </Link>
            ) : null
          ) : (
            <Link
              href="/ingresar"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-bold transition ${
                isLight ? "text-slate-700 hover:bg-sky-50 hover:text-sky-700" : "text-slate-200 hover:bg-white/[0.06] hover:text-sky-200"
              }`}
            >
              <LogIn className="h-4 w-4" />
              Ingresar
            </Link>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={logout}
            disabled={!user}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-bold transition ${
              user
                ? isLight
                  ? "text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  : "text-slate-200 hover:bg-rose-400/10 hover:text-rose-300"
                : isLight
                  ? "cursor-not-allowed text-slate-300"
                  : "cursor-not-allowed text-slate-600"
            }`}
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      ) : null}
    </div>
  );
}

function NavLink({
  href,
  label,
  isLight,
  active,
  dataTour
}: {
  href: string;
  label: string;
  isLight: boolean;
  active?: boolean;
  /** Ancla del recorrido guiado ([data-tour]). */
  dataTour?: string;
}) {
  // Pildora de Applaza: hover con tinte azul y el activo en azul con una barra
  // de 3px abajo, en lugar del fondo gris.
  const base = "relative inline-flex h-10 items-center rounded-full px-3.5 text-[14.5px] font-semibold transition";
  if (active) {
    return (
      <Link
        href={href}
        data-tour={dataTour}
        aria-current="page"
        className={`${base} after:absolute after:inset-x-3.5 after:bottom-0.5 after:h-[3px] after:rounded-full after:content-[''] ${
          isLight ? "text-sky-600 after:bg-sky-600" : "text-white after:bg-civic-sky"
        }`}
      >
        {label}
      </Link>
    );
  }
  return (
    <Link
      href={href}
      data-tour={dataTour}
      className={`${base} ${isLight ? "text-slate-700 hover:bg-sky-50 hover:text-sky-600" : "text-slate-300 hover:bg-white/[0.06] hover:text-white"}`}
    >
      {label}
    </Link>
  );
}

export function PortalFooter({ isLight }: { isLight: boolean }) {
  return (
    <footer className={`mt-20 border-t py-8 text-center text-xs ${isLight ? "border-slate-200 text-slate-500" : "border-white/10 text-slate-500"}`}>
      Municipalidad de San Miguel de Tucuman &middot; UrbanIA &middot; Portal ciudadano
      {/* El enlace vive en el pie y no en la navegacion de arriba: esa barra es
          para el contenido de la ciudad (el Codigo, las audiencias) y sumarle un
          sexto item la aprieta en telefono. En el pie es donde se busca este tipo
          de enlace, y ademas queda alcanzable desde CUALQUIER pantalla del
          portal, no solo desde la portada. */}
      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        <Link
          href="/sugerencias"
          className={`font-semibold underline-offset-4 hover:underline ${isLight ? "text-civic-blue-deep" : "text-sky-300"}`}
        >
          Sugerencias sobre el portal
        </Link>
        {/* Se abren en un recuadro sobre la pantalla y no navegan a otra pagina:
            leer la letra chica no deberia costar abandonar lo que se estaba
            haciendo. Las paginas siguen existiendo y el recuadro enlaza a ellas. */}
        <LegalLink
          documento="privacidad"
          isLight={isLight}
          className={`font-semibold underline-offset-4 hover:underline ${isLight ? "text-civic-blue-deep" : "text-sky-300"}`}
        >
          Política de Privacidad
        </LegalLink>
        <LegalLink
          documento="terminos"
          isLight={isLight}
          className={`font-semibold underline-offset-4 hover:underline ${isLight ? "text-civic-blue-deep" : "text-sky-300"}`}
        >
          Términos de Uso
        </LegalLink>
      </div>
    </footer>
  );
}

export function pageClass(isLight: boolean) {
  return isLight ? "min-h-screen bg-[#f5f8fe] text-slate-900" : "min-h-screen bg-[#05162f] text-slate-100";
}

export function iconControlClass(isLight: boolean) {
  return `inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
    isLight
      ? "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
      : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
  }`;
}

export function ghostButtonClass(isLight: boolean) {
  return `inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
    isLight
      ? "border-[#c8d8ea] bg-white text-slate-700 hover:bg-[#f5f9ff] hover:text-sky-600"
      : "border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
  }`;
}

export function panelClass(isLight: boolean) {
  return `rounded-2xl border p-6 md:p-7 ${
    isLight ? "border-slate-200 bg-white shadow-card" : "border-white/10 bg-[#0b2549]"
  }`;
}

export function sectionTitleClass(isLight: boolean) {
  return `mt-4 font-display text-[1.75rem] font-bold leading-tight tracking-[-0.015em] md:text-3xl ${
    isLight ? "text-slate-950" : "text-white"
  }`;
}

export function bodyTextClass(isLight: boolean) {
  return `mt-3 text-sm leading-6 ${isLight ? "text-slate-600" : "text-slate-400"}`;
}

/**
 * Eyebrow de Applaza: mayusculas en azul con la "hoja" amarilla del isotipo
 * adelante. La hoja reemplaza al icono que traen algunos eyebrows (se oculta),
 * para que no compitan dos marcas en la misma linea.
 */
export function eyebrowClass(isLight: boolean) {
  return `inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.12em] before:h-3 before:w-[22px] before:shrink-0 before:-rotate-[8deg] before:rounded-[12px_2px_12px_2px] before:bg-civic-amber before:content-[''] [&>svg]:hidden ${
    isLight ? "text-sky-600" : "text-sky-200"
  }`;
}

export function primaryButtonClass() {
  // text-[#ffffff] y no text-white: la regla global `html.urban-light .text-white`
  // de globals.css pisaria el color y dejaria el texto azul marino sobre azul.
  return "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-civic-blue px-6 text-sm font-bold text-[#ffffff] transition hover:bg-civic-blue-deep";
}

export function secondaryButtonClass(isLight: boolean) {
  return `inline-flex h-12 items-center justify-center gap-2 rounded-full border px-6 text-sm font-bold transition ${
    isLight
      ? "border-[#c8d8ea] bg-white text-slate-800 hover:bg-[#f5f9ff] hover:text-sky-600"
      : "border-white/10 bg-white/[0.05] text-slate-100 hover:bg-white/[0.09]"
  }`;
}

export function cardClass(isLight: boolean) {
  return `rounded-2xl border p-4 text-left transition duration-200 ${
    isLight
      ? "border-slate-200 bg-white shadow-card hover:-translate-y-0.5 hover:border-[#9bc9ff] hover:shadow-card-hover"
      : "border-white/10 bg-white/[0.03] hover:border-sky-300/25 hover:bg-white/[0.05]"
  }`;
}

export function searchWrapClass(isLight: boolean) {
  return `flex h-11 items-center gap-2.5 rounded-xl border px-3.5 transition focus-within:ring-2 ${
    isLight
      ? "border-[#c9d8ec] bg-white focus-within:border-civic-blue focus-within:ring-civic-blue/15"
      : "border-white/10 bg-[#05162f] focus-within:border-sky-300/50 focus-within:ring-sky-300/10"
  }`;
}

export function searchInputClass(isLight: boolean) {
  return `min-w-0 flex-1 bg-transparent text-sm outline-none ${
    isLight ? "text-slate-900 placeholder:text-slate-400" : "text-slate-100 placeholder:text-slate-500"
  }`;
}

export function labelClass(isLight: boolean) {
  return `mb-2 block text-[13px] font-semibold ${isLight ? "text-slate-700" : "text-slate-300"}`;
}

export function chipClass(isLight: boolean) {
  return `rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
    isLight
      ? "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
      : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
  }`;
}

export function activeChipClass(isLight: boolean) {
  return `rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
    isLight ? "border-civic-blue bg-civic-blue text-[#ffffff]" : "border-sky-300/40 bg-sky-300/15 text-sky-100"
  }`;
}
