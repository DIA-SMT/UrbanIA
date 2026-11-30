import { NextResponse } from "next/server";
import { handleLogout } from "@/lib/auth/api/logout";
import { handleMe } from "@/lib/auth/api/me";
import { handleCiditucCallback, handleCiditucStart } from "@/lib/auth/api/cidituc";

export const dynamic = "force-dynamic";

/*
 * El acceso Cidituc, cierre de sesión y "quién soy" entran por esta única ruta,
 * con la operacion en el query param `action`. Mismo motivo que en el resto de
 * la app: el plan Hobby de Vercel admite 12 funciones serverless por deploy y
 * cada route.ts cuenta una.
 *
 * La autenticación local por correo y contraseña fue retirada: Cidituc es el
 * único proveedor de identidad y el callback aprovisiona la cuenta de UrbanIA.
 *
 * Es un catch-all OPCIONAL por el ingreso con Cidituc. Las URLs públicas son
 * /auth/cidituc/inicio y /auth/cidituc/callback, con la misma forma que las del
 * resto de las apps municipales (estándar DIA 03): la del callback es la que
 * tiene escrita el login de Ciudad Digital y NO se puede cambiar sin coordinar
 * con ellos. Ninguna merece una funcion serverless propia, asi que
 * next.config.ts las reescribe a /api/auth/cidituc-inicio y
 * /api/auth/cidituc-callback: a un SEGMENTO y no a `?action=` porque el query
 * inyectado en un rewrite no le llega al handler (probado en dev), mientras que
 * el segmento si, por params. El query original (`volverA`, `limpiar`, `auth`,
 * `state`) se conserva.
 */
type Segments = { params: Promise<{ segments?: string[] }> };

function accion(request: Request): string {
  return new URL(request.url).searchParams.get("action") ?? "";
}

export async function POST(request: Request) {
  switch (accion(request)) {
    case "logout":
      return handleLogout();
    default:
      return NextResponse.json({ error: "Acción inválida" }, { status: 400 });
  }
}

export async function GET(request: Request, { params }: Segments) {
  // El ingreso llega por segmento (viene reescrito de /auth/cidituc/*); el
  // resto de las operaciones, por `?action=`.
  const segmento = (await params).segments?.[0];
  if (segmento === "cidituc-inicio") return handleCiditucStart(request);
  if (segmento === "cidituc-callback") return handleCiditucCallback(request);

  switch (accion(request)) {
    case "me":
      return handleMe();
    // Compatibilidad: el botón viejo apuntaba acá.
    case "cidituc-start":
      return handleCiditucStart(request);
    case "cidituc-callback":
      return handleCiditucCallback(request);
    default: {
      return NextResponse.redirect(new URL("/ingresar", request.url), 303);
    }
  }
}
