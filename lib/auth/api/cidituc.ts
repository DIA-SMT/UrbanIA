import { UserRole, UserStatus } from "@prisma/client";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ciditucErrorCode, ciditucFlowCookieName, ciditucFlowMaxAge, legacyCiditucCookieNames } from "@/lib/auth/cidituc-flow";
import { CIDITUC_CLAVE, CIDITUC_LOGIN } from "@/lib/auth/cidituc/config";
import { destinoSeguro } from "@/lib/auth/cidituc/destino";
import type { ErrorIngreso } from "@/lib/auth/cidituc/errores";
import { urlDelLogin } from "@/lib/auth/cidituc/login";
import { createSessionToken, sessionCookieName } from "@/lib/auth/session";
import { roleHasPermission } from "@/lib/auth/api";
import { prisma } from "@/lib/db/prisma";
import { ciditucProvider } from "@/lib/auth/identity/cidituc";

/*
 * El ingreso por Cidituc, de punta a punta. Armado sobre el de El Sanmiguelino
 * (`src/lib/auth/cidituc/flujo.ts`), el referente del estándar DIA:
 *
 *   /auth/cidituc/inicio → ciudaddigital.smt.gob.ar/#/login → /auth/cidituc/callback?auth=…
 *
 * El token de Cidituc no se guarda en ningún lado y no sobrevive al callback: lo
 * único que queda es la sesión de UrbanIA, firmada con nuestro secreto. Cidituc
 * dice quién es la persona; qué puede hacer lo decide UrbanIA.
 */

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/"
};

function clearCookie(response: NextResponse, name: string) {
  response.cookies.set(name, "", { ...cookieOptions, maxAge: 0 });
}

function clearFlowCookies(response: NextResponse) {
  clearCookie(response, ciditucFlowCookieName);
  legacyCiditucCookieNames.forEach((name) => clearCookie(response, name));
}

/** Lo que guardamos en la cookie del flujo: el nonce y a dónde volver. */
async function leerFlujo(): Promise<{ nonce: string; destino: string | null }> {
  const guardado = (await cookies()).get(ciditucFlowCookieName)?.value ?? "";
  const corte = guardado.indexOf("|");
  return {
    nonce: corte === -1 ? guardado : guardado.slice(0, corte),
    destino: destinoSeguro(corte === -1 ? null : guardado.slice(corte + 1))
  };
}

async function conError(request: Request, error: ErrorIngreso) {
  // El destino se rescata de la cookie ANTES de borrarla: quien reintenta
  // vuelve a donde iba, no al inicio.
  const { destino } = await leerFlujo();
  const parametros = new URLSearchParams({ error });
  if (destino) parametros.set("volverA", destino);

  const response = NextResponse.redirect(new URL(`/ingresar?${parametros}`, request.url), 303);
  clearFlowCookies(response);
  return response;
}

function normalizedBirthDate(value: string | null) {
  return value ? new Date(`${value}T00:00:00`) : null;
}

function syntheticEmail(ciditucId: string) {
  return `cidituc-${ciditucId}@urbania.local`;
}

/**
 * Arranca el ingreso: guarda el nonce y el destino, y manda al login de Ciudad
 * Digital. Con `?limpiar=1` —el reintento después de un token que no sirvió— el
 * login borra antes el token que tenga guardado.
 */
export async function handleCiditucStart(request: Request) {
  if (!ciditucProvider.isEnabled()) return conError(request, "sin-configurar");

  const parametros = new URL(request.url).searchParams;
  const destino = destinoSeguro(parametros.get("volverA"));
  const nonce = crypto.randomUUID();

  let destinoCidituc: string;
  try {
    destinoCidituc = urlDelLogin(CIDITUC_LOGIN, CIDITUC_CLAVE, nonce, parametros.get("limpiar") === "1");
  } catch {
    console.error(
      `CIDITUC_LOGIN_URL no es una URL válida: ${JSON.stringify(CIDITUC_LOGIN)}. ` +
        "Va el origen solo (https://ciudaddigital.smt.gob.ar); el #/login lo agrega urlDelLogin()."
    );
    return conError(request, "sin-configurar");
  }

  const response = NextResponse.redirect(destinoCidituc, 303);
  legacyCiditucCookieNames.forEach((name) => clearCookie(response, name));
  response.cookies.set(ciditucFlowCookieName, destino ? `${nonce}|${destino}` : nonce, {
    ...cookieOptions,
    maxAge: ciditucFlowMaxAge
  });
  return response;
}

/**
 * Vuelta desde Cidituc: valida el token, crea o vincula la cuenta y emite la
 * sesión de UrbanIA.
 *
 * La cookie del flujo se exige siempre: un enlace al callback armado por otro
 * llega sin ella y se rechaza. El `state`, en cambio, se compara sólo si viene:
 * el login de Ciudad Digital lo devuelve únicamente si la rama de UrbanIA en
 * `PrivateRoute.jsx` lo reenvía, y si algún día deja de hacerlo el ingreso no se
 * tiene que cortar.
 */
export async function handleCiditucCallback(request: Request) {
  const parametros = new URL(request.url).searchParams;
  const token = parametros.get("auth") ?? "";
  const estadoDevuelto = parametros.get("state") ?? "";
  const { nonce, destino } = await leerFlujo();

  if (!nonce || (estadoDevuelto && nonce !== estadoDevuelto)) {
    const causa: ErrorIngreso = !nonce ? "state-vencido" : "state-distinto";
    // Sólo si estaban, nunca el valor: identifica el caso sin registrar el nonce.
    console.error("Ingreso por Cidituc rechazado al comparar el state.", {
      causa,
      cookiePresente: Boolean(nonce),
      statePresente: Boolean(estadoDevuelto),
      tokenPresente: Boolean(token)
    });
    return conError(request, causa);
  }

  if (!token) return conError(request, "sin-token");

  const result = await ciditucProvider.validateToken(token);
  if (!result.ok) return conError(request, ciditucErrorCode(result.error));

  try {
    const person = result.person;
    const email = person.email?.toLowerCase() ?? null;
    const [ciditucOwner, dniOwner, emailOwner] = await Promise.all([
      prisma.user.findUnique({ where: { ciditucId: person.id } }),
      prisma.user.findUnique({ where: { dni: person.dni } }),
      email ? prisma.user.findUnique({ where: { email } }) : Promise.resolve(null)
    ]);

    const owners = [ciditucOwner, dniOwner, emailOwner].filter(Boolean);
    const ownerIds = new Set(owners.map((owner) => owner!.id));
    if (ownerIds.size > 1) return conError(request, "cuenta-en-conflicto");

    const existingUser = ciditucOwner ?? dniOwner ?? emailOwner;
    if (existingUser?.ciditucId && existingUser.ciditucId !== person.id) {
      return conError(request, "cuenta-en-conflicto");
    }

    const matchedOnlyByEmail = Boolean(existingUser && !ciditucOwner && !dniOwner && emailOwner);
    if (matchedOnlyByEmail && existingUser?.dni && existingUser.dni !== person.dni) {
      return conError(request, "cuenta-en-conflicto");
    }

    if (existingUser && existingUser.status !== UserStatus.ACTIVE) {
      // Se borra además la sesión que pueda haber quedado viva: con una sesión
      // vigente /ingresar rebota y la persona nunca llega a leer el aviso.
      const response = await conError(request, "bloqueado");
      clearCookie(response, sessionCookieName);
      return response;
    }

    const birthDate = normalizedBirthDate(person.birthDate);
    const now = new Date();
    const user = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            ciditucId: person.id,
            ciditucVerifiedAt: now,
            // Cidituc puede devolver el nombre vacio (la columna admite NULL):
            // en ese caso se conserva el que ya teniamos en vez de borrarlo.
            name: person.firstName || existingUser.name,
            lastName: person.lastName || existingUser.lastName,
            email: email ?? existingUser.email,
            dni: person.dni,
            birthDate: birthDate ?? existingUser.birthDate,
            lastLoginAt: now
          }
        })
      : await prisma.user.create({
          data: {
            ciditucId: person.id,
            ciditucVerifiedAt: now,
            name: person.firstName,
            lastName: person.lastName || null,
            email: email ?? syntheticEmail(person.id),
            dni: person.dni,
            birthDate,
            role: UserRole.CITIZEN,
            status: UserStatus.ACTIVE,
            lastLoginAt: now
          }
        });

    const session = await createSessionToken({ userId: user.id, role: user.role });
    // Sin destino guardado, decide el PERMISO, igual que /ingresar.
    const siguiente = destino ?? ((await roleHasPermission(user.role, "internal.view")) ? "/admin" : "/");

    // A una URL limpia: el token no queda en la barra de direcciones, ni en el
    // historial, ni en el Referer de la próxima navegación.
    const response = NextResponse.redirect(new URL(siguiente, request.url), 303);
    response.cookies.set(sessionCookieName, session, { ...cookieOptions, maxAge: 60 * 60 * 8 });
    clearFlowCookies(response);
    return response;
  } catch (error) {
    console.error("No se pudo crear o vincular la cuenta de Cidituc.", error instanceof Error ? error.message : error);
    return conError(request, "sesion-fallida");
  }
}
