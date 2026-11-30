/**
 * Cierra la sesión desde el navegador. El servidor borra la cookie de UrbanIA y
 * devuelve `salida`: la dirección de Ciudad Digital que borra el token que ese
 * login guardó en el navegador y vuelve al inicio de UrbanIA. Sin ese paso, en
 * una computadora compartida la próxima persona que apriete "Ingresar" entraría
 * como la anterior sin que se le pida la contraseña.
 */
export async function cerrarSesion() {
  let destino = "/";
  try {
    const respuesta = await fetch("/api/auth?action=logout", { method: "POST" });
    const cuerpo = (await respuesta.json().catch(() => null)) as { salida?: unknown } | null;
    if (typeof cuerpo?.salida === "string" && cuerpo.salida.startsWith("https://")) destino = cuerpo.salida;
  } finally {
    window.location.href = destino;
  }
}
