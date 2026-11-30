import Image from "next/image";
import Link from "next/link";
import { LegalLink } from "@/components/public/legal-dialog";
import { ArrowLeft, Fingerprint, ShieldCheck } from "lucide-react";
import { destinoSeguro } from "@/lib/auth/cidituc/destino";
import { reintentoLimpia, textoDeError } from "@/lib/auth/cidituc/errores";

type LoginPageProps = {
  initialError?: string;
  /** A dónde volver después de ingresar (`?volverA=`). Se sanea acá. */
  volverA?: string;
  ciditucEnabled: boolean;
};

/**
 * El enlace del botón. Después de un token que no sirvió, el reintento pide
 * `limpiar=1` para que Ciudad Digital borre el token guardado en el navegador:
 * si no, lo vuelve a mandar sin pedir la contraseña (ver lib/auth/cidituc/errores.ts).
 */
function enlaceDeInicio(error: string | undefined, volverA: string | undefined) {
  const parametros = new URLSearchParams();
  const destino = destinoSeguro(volverA);
  if (destino) parametros.set("volverA", destino);
  if (reintentoLimpia(error)) parametros.set("limpiar", "1");
  const query = parametros.toString();
  return query ? `/auth/cidituc/inicio?${query}` : "/auth/cidituc/inicio";
}

export function LoginPage({ initialError, volverA, ciditucEnabled }: LoginPageProps) {
  const errorMessage = initialError ? textoDeError(initialError) ?? "No pudimos completar el acceso. Intentá nuevamente." : null;

  return (
    <main className="min-h-screen bg-[#eff7fb] px-4 py-6 text-slate-950">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-md items-center justify-center">
        <section className="w-full rounded-xl border border-slate-200 bg-white p-6 shadow-[0_18px_46px_rgba(15,23,42,0.08)]">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm font-bold text-sky-800 transition hover:bg-sky-50">
            <ArrowLeft className="h-4 w-4" />
            Volver al portal
          </Link>

          <div className="mb-8 flex items-center gap-3">
            <Image
              src="/brand/logo-municipalidad-smt-transparent.png"
              alt="Municipalidad de San Miguel de Tucumán"
              width={48}
              height={48}
              priority
              className="h-12 w-12 object-contain"
            />
            <div>
              <p className="flex items-center gap-2 text-xl font-black leading-none text-slate-950">
                UrbanIA
                <span className="rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.12em] text-amber-700">
                  Beta
                </span>
              </p>
              <p className="mt-1 text-[10px] font-black uppercase tracking-[0.16em] text-sky-700">Acceso municipal</p>
            </div>
          </div>

          {/* El aviso de beta va ANTES del boton, no en el pie ni en otra
              pantalla: este es el momento en que alguien entrega su DNI, y tiene
              que saber a que antes de hacerlo. */}
          <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
            <p className="font-black">UrbanIA está en versión beta</p>
            <p className="mt-1">
              Es una plataforma en construcción: puede tener errores, estar fuera de servicio sin aviso y cambiar
              mientras avanza. Presentar un aporte acá no inicia un trámite ni un expediente.
            </p>
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-sky-800">
            <ShieldCheck className="h-4 w-4" />
            Identidad verificada
          </div>
          <h1 className="text-2xl font-black leading-tight text-slate-950">Ingresar con Cidituc</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Usá tu cuenta de Ciudad Digital. En tu primer ingreso UrbanIA crea automáticamente tu cuenta ciudadana; no necesitás registrarte ni elegir otra contraseña.
          </p>

          {errorMessage ? (
            <div role="alert" className="mt-5 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold leading-5 text-amber-900">
              {errorMessage}
            </div>
          ) : null}

          {ciditucEnabled ? (
            // Navegacion REAL del navegador, no <Link>: la ruta responde un
            // redirect al login de Ciudad Digital, que es otro dominio. Con
            // routing del lado del cliente el redirect no se sigue y el login no
            // arranca.
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a href={enlaceDeInicio(initialError, volverA)} className="urban-button mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0284c7] px-5 text-sm font-black text-white shadow-[0_12px_28px_rgba(2,132,199,0.22)] hover:bg-[#0369a1]">
              <Fingerprint className="h-4 w-4" />
              Ingresar con Cidituc
            </a>
          ) : (
            <div className="mt-6 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
              El acceso con Cidituc está temporalmente deshabilitado.
            </div>
          )}

          {/*
            Salida para quien NO tiene cuenta de Ciudad Digital: el registro vive
            en ciudaddigital.smt.gob.ar y se enlaza directo, para que un vecino
            nuevo no quede frente a un formulario de ingreso sin salida.
          */}
          <p className="mt-5 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs leading-5 text-slate-600">
            ¿Todavía no tenés cuenta de Ciudadano Digital?{" "}
            <a
              href="https://ciudaddigital.smt.gob.ar/#/registro"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-sky-800 underline-offset-2 hover:underline"
            >
              Creala acá
            </a>
            . Es gratis y te sirve para todos los servicios digitales del municipio.
          </p>

          <p className="mt-4 text-center text-xs leading-5 text-slate-500">
            UrbanIA nunca recibe ni almacena tu contraseña de Cidituc. Los roles y permisos se administran dentro del sistema municipal.
          </p>

          <p className="mt-4 border-t border-slate-100 pt-4 text-center text-xs leading-5 text-slate-500">
            Al ingresar aceptás los{" "}
            <LegalLink documento="terminos" className="font-bold text-sky-800 underline-offset-2 hover:underline">
              Términos de Uso
            </LegalLink>{" "}
            y la{" "}
            <LegalLink documento="privacidad" className="font-bold text-sky-800 underline-offset-2 hover:underline">
              Política de Privacidad
            </LegalLink>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
