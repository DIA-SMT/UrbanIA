/**
 * A dónde se vuelve después de ingresar. Adaptado de El Sanmiguelino
 * (`src/lib/auth/destino.ts`).
 *
 * A diferencia del diario, UrbanIA no tiene un destino fijo: sin `volverA`, el
 * callback decide por permiso (`/admin` o `/`). Por eso esto devuelve `null`
 * cuando no hay un destino válido. Sin `server-only`: lo usan el middleware
 * (Edge) y la pantalla de ingreso.
 */

/** Un origen que no existe, para que `URL` resuelva una ruta relativa y se
 *  pueda comparar si el resultado sigue siendo "de acá". */
const ORIGEN = "https://urbania.invalid";

/**
 * ¿Es un destino de este sitio? Si no, `null`.
 *
 * Se resuelve con `URL` y se exige que quede en el mismo origen: `//otro.sitio`
 * o `/\otro.sitio` son direcciones absolutas para el navegador aunque empiecen
 * con barra, y aceptarlas haría del ingreso un redirector abierto desde el
 * dominio municipal. Tampoco se vuelve a `/auth`, `/api` ni `/ingresar`: volver
 * al arranque del ingreso lo relanza.
 */
export function destinoSeguro(valor: string | null | undefined): string | null {
  if (!valor || !valor.startsWith("/") || valor.length > 512) return null;
  let url: URL;
  try {
    url = new URL(valor, ORIGEN);
  } catch {
    return null;
  }
  if (url.origin !== ORIGEN) return null;
  if (/^\/(?:auth|api|ingresar)(?:\/|$)/.test(url.pathname)) return null;
  /*
   * El origen se mira ANTES de que `URL` normalice la ruta, y la normalización
   * puede fabricar una dirección de otro sitio: `/.//evil.com` queda en este
   * origen al resolverse, pero su ruta normalizada es `//evil.com`. Así que el
   * resultado se vuelve a resolver y tiene que seguir siendo de acá.
   */
  const destino = url.pathname + url.search + url.hash;
  if (destino.startsWith("//") || new URL(destino, ORIGEN).origin !== ORIGEN) return null;
  return destino;
}

/** El enlace a la pantalla de ingreso que, al terminar, vuelve a `destino`. */
export function rutaDeIngreso(destino: string | null | undefined): string {
  const seguro = destinoSeguro(destino);
  return seguro ? `/ingresar?volverA=${encodeURIComponent(seguro)}` : "/ingresar";
}
