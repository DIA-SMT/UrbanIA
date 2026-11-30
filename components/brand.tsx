import Image from "next/image";

/**
 * Marca del sistema interno: logo oficial de la Municipalidad SMT (AGENTS.md) y
 * el nombre del producto, con la tipografia y los acentos de Applaza.
 */
export function Brand({ compact = false }: { compact?: boolean }) {
  // Compacta: logo y nombre solos, para el encabezado del telefono, donde la
  // marca completa no entra junto a los botones de navegacion.
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Image
          src="/brand/logo-municipalidad-smt.png"
          alt="Municipalidad de San Miguel de Tucuman"
          width={36}
          height={36}
          priority
          className="h-9 w-9 shrink-0 object-contain"
        />
        <span className="font-display text-lg font-bold leading-none tracking-[-0.015em] text-slate-950 dark:text-white">UrbanIA</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="grid h-11 w-11 shrink-0 place-items-center">
        <Image
          src="/brand/logo-municipalidad-smt.png"
          alt="Municipalidad de San Miguel de Tucuman"
          width={44}
          height={44}
          priority
          className="h-10 w-10 rounded-lg object-contain"
        />
      </div>
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-display text-xl font-bold leading-none tracking-[-0.015em] text-slate-950 dark:text-white">
          UrbanIA
          {/* El distintivo va tambien adentro: el equipo municipal trabaja sobre
              la misma plataforma en beta y necesita tenerlo presente igual que
              el vecino, sobre todo antes de apoyar una decision en un dato. */}
          <span className="rounded-full border border-[#f2e4a0] bg-[#fff7d1] px-2 py-0.5 font-sans text-[9px] font-bold uppercase tracking-[0.12em] text-[#7a5c00] dark:border-amber-300/30 dark:bg-amber-300/10 dark:text-amber-200">
            Beta
          </span>
        </p>
        <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-200/80">Municipalidad SMT</p>
      </div>
    </div>
  );
}
