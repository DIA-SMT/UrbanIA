/**
 * Por qué alguien puede no haber entrado, y qué se le dice. Mismos códigos que
 * El Sanmiguelino (`src/lib/auth/cidituc/errores.ts`), más el conflicto de
 * cuentas, que es propio de UrbanIA.
 *
 * Se distinguen a propósito: cada uno se arregla en un lugar distinto —el
 * entorno, el login de Ciudad Digital, el backend municipal o el navegador de
 * la persona—.
 *
 * Este módulo no importa nada: lo lee la pantalla de ingreso, que no tiene por
 * qué arrastrar el transporte HTTPS ni la configuración del servidor.
 */

/** Lo que puede decir la validación del token contra el backend. */
export type MotivoRechazo =
  /** Faltan variables: el sitio no está en condiciones de mandar a nadie. */
  | "sin-configurar"
  /** El backend contestó 401/403, o el token no tiene forma de token. */
  | "token-invalido"
  /** La persona existe pero figura dada de baja en Cidituc. */
  | "cuenta-inactiva"
  /** No hubo respuesta del backend, o vino una que no se entiende. */
  | "no-disponible";

export type ErrorIngreso =
  | MotivoRechazo
  /** El callback llegó sin `?auth=`. */
  | "sin-token"
  /** No teníamos cookie: pasaron los diez minutos, o el navegador no la mandó. */
  | "state-vencido"
  /** Cookie y `state` no coinciden: dos pedidos pisándose (dos pestañas). */
  | "state-distinto"
  /** Cidituc dijo que sí y no pudimos crear o vincular la cuenta, o firmar la sesión. */
  | "sesion-fallida"
  /** La cuenta de UrbanIA está suspendida. Autenticar no es autorizar. */
  | "bloqueado"
  /** Los datos de Cidituc coinciden con más de una cuenta de UrbanIA. */
  | "cuenta-en-conflicto";

/** Qué ve la persona. El detalle técnico va al log del servidor, no a la pantalla. */
export const TEXTO_ERROR: Record<ErrorIngreso, string> = {
  "sin-configurar": "El ingreso con Cidituc todavía no está habilitado en UrbanIA.",
  "token-invalido": "Cidituc no reconoció la credencial. Probá ingresar de nuevo.",
  "cuenta-inactiva": "Tu cuenta de Cidituc figura como dada de baja. Consultá en Ciudadano Digital.",
  "no-disponible": "No pudimos comunicarnos con Cidituc. Volvé a intentar en unos minutos.",
  "sin-token": "El ingreso volvió sin credencial. Probá de nuevo.",
  "state-vencido": "La solicitud de ingreso venció. Volvé a empezar desde el botón.",
  "state-distinto": "Había otro ingreso en curso. Cerrá las demás pestañas y probá de nuevo.",
  "sesion-fallida": "Cidituc te reconoció, pero no pudimos abrir tu sesión de UrbanIA. Intentá nuevamente.",
  bloqueado: "Tu cuenta de UrbanIA está suspendida. Comunicate con la administración.",
  "cuenta-en-conflicto": "Los datos de Cidituc coinciden con más de una cuenta de UrbanIA. Comunicate con la administración."
};

/**
 * ¿El reintento tiene que borrar el token que Ciudad Digital guardó en el
 * navegador? Ese login no lo borra nunca y redirige apenas lo ve: con un token
 * vencido, reintentar sin limpiar devuelve el mismo token una y otra vez, y en
 * una computadora compartida la próxima persona chocaría con la cuenta de la
 * anterior.
 */
export function reintentoLimpia(valor: unknown): boolean {
  return valor === "token-invalido" || valor === "cuenta-inactiva" || valor === "bloqueado";
}

/**
 * El mensaje para lo que venga en `?error=`, o `null`. Sólo se muestran códigos
 * conocidos: el valor sale de la barra de direcciones y un enlace preparado no
 * puede poner su propio texto en nuestra pantalla.
 */
export function textoDeError(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  return Object.hasOwn(TEXTO_ERROR, valor) ? TEXTO_ERROR[valor as ErrorIngreso] : null;
}
