import { NextResponse } from "next/server";
import { salidaCidituc } from "@/lib/auth/cidituc/config";
import { sessionCookieName } from "@/lib/auth/session";

/**
 * Cierra la sesión de UrbanIA y dice a dónde ir para cerrar también la de
 * Ciudad Digital (`salida`, o `null` si no hay integración). Como en El
 * Sanmiguelino, la navegación la hace el cliente: tiene que ser de verdad,
 * porque el token que hay que borrar vive en el `localStorage` de otro sitio.
 */
export async function handleLogout() {
  const response = NextResponse.json({ ok: true, salida: salidaCidituc() });
  response.cookies.set(sessionCookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
  return response;
}
