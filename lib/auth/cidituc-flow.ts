import "server-only";

import type { MotivoRechazo } from "@/lib/auth/cidituc/errores";
import type { IdentityLookupResult } from "@/lib/auth/identity/types";

/**
 * Cookie del flujo: `<nonce>|<a dónde volver>`, diez minutos de vida (como
 * `sm_cidituc` en El Sanmiguelino).
 *
 * El nonce es protección CSRF —que alguien nos empuje un token ajeno al
 * callback— y el destino viaja acá y no en la URL porque el login de Ciudad
 * Digital no nos devuelve parámetros propios: sólo `auth` y el `state`.
 */
export const ciditucFlowCookieName = "urbania_cidituc";
export const ciditucFlowMaxAge = 10 * 60;

// Cookies de flujos anteriores (la del state del derivador y las de la primera
// versión). Se borran al iniciar o terminar el ingreso para que no quede nada
// viejo guardado.
export const legacyCiditucCookieNames = [
  "urbania_cidituc_state",
  "urbania_cidituc_verification",
  "urbania_cidituc_pending"
] as const;

export function ciditucErrorCode(error: Extract<IdentityLookupResult, { ok: false }>["error"]): MotivoRechazo {
  switch (error) {
    case "ACCOUNT_INACTIVE":
      return "cuenta-inactiva";
    case "INVALID_TOKEN":
      return "token-invalido";
    case "NOT_CONFIGURED":
      return "sin-configurar";
    case "UNAVAILABLE":
    default:
      return "no-disponible";
  }
}
