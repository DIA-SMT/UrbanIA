import "server-only";

import { urlDeSalida } from "@/lib/auth/cidituc/login";

/*
 * Configuración del ingreso con Cidituc / Ciudad Digital. Mismas variables y
 * misma forma que El Sanmiguelino (`src/lib/auth/config.ts`), el referente del
 * estándar DIA. Lo lee solo el servidor.
 */

function limpio(valor: string | undefined): string {
  return valor?.trim() ?? "";
}

/**
 * El login de Ciudad Digital (`https://ciudaddigital.smt.gob.ar`). Va el
 * **origen solo**, sin `#`: el `#/login` lo agregan las funciones de
 * `lib/auth/cidituc/login.ts`.
 *
 * Reemplaza al derivador (`cidituc.smt.gob.ar`, variable
 * `CIDITUC_DERIVADOR_URL`), que el equipo de Cidituc da de baja.
 */
export const CIDITUC_LOGIN = limpio(process.env.CIDITUC_LOGIN_URL);

/** El backend contra el que se valida el token. Sin barra final. */
export const CIDITUC_API = limpio(process.env.CIDITUC_API_URL).replace(/\/+$/, "");

/**
 * La URL de retorno. Tiene que ser **la misma** que tiene escrita el login de
 * Ciudad Digital para UrbanIA (repo `cidituc`, `src/routes/PrivateRoute.jsx`).
 */
export const CIDITUC_CALLBACK = limpio(process.env.CIDITUC_CALLBACK_URL);

/** La clave con la que el login nos identifica: `?next=<clave>`. */
export const CIDITUC_CLAVE = limpio(process.env.CIDITUC_CLAVE_APP) || "urbania";

/**
 * ¿Está la integración completa como para mandar a alguien a Cidituc?
 *
 * Es una comprobación de configuración, no un control de seguridad: el único
 * emisor de sesiones es el callback, y el callback exige un token que valida el
 * backend municipal.
 */
export const CIDITUC_CONFIGURADO =
  process.env.CIDITUC_HABILITADO === "1" && Boolean(CIDITUC_LOGIN && CIDITUC_API && CIDITUC_CALLBACK);

/**
 * A dónde mandar a quien cierra sesión: al cierre de Ciudad Digital, que borra
 * el token guardado en el navegador y vuelve al inicio de UrbanIA. `null` si no
 * hay integración.
 *
 * Sin esto, en una computadora compartida la próxima persona que apriete
 * "Ingresar" entraría como la anterior: el login de Ciudad Digital guarda el
 * token y no lo borra nunca.
 */
export function salidaCidituc(): string | null {
  if (!CIDITUC_CONFIGURADO) return null;
  try {
    return urlDeSalida(CIDITUC_LOGIN, CIDITUC_CLAVE);
  } catch {
    // CIDITUC_LOGIN_URL mal escrita: el inicio del ingreso ya lo avisa en el log.
    return null;
  }
}
