# Integración con Cidituc

Cidituc (Ciudadano Digital, Municipalidad de San Miguel de Tucumán) es la **única**
puerta de acceso a UrbanIA. El login por contraseña se eliminó y el seed no crea
usuarios: si Cidituc falla, no hay entrada alternativa.

La integración sigue el **estándar DIA 03 · Autenticación y seguridad** (repo
`estandares-dia`) y copia la forma de **El Sanmiguelino**, que es el referente: mismas
variables, mismas rutas, mismos códigos de error.

## Las tres piezas

| Pieza | Dónde vive |
|---|---|
| Login de Ciudad Digital | `https://ciudaddigital.smt.gob.ar` — lo sirve el repo `cidituc` (SPA con HashRouter) |
| Backend de Cidituc | `https://estadisticas.smt.gob.ar:5000` |
| UrbanIA | este repo: botón de ingreso, `/auth/cidituc/inicio` y `/auth/cidituc/callback` |

> **Ya no se usa el derivador `cidituc.smt.gob.ar`** (variable `CIDITUC_DERIVADOR_URL`):
> el equipo de Cidituc lo da de baja. El diario y la Subasta ya migraron.

## Flujo de acceso

```
/ingresar → /auth/cidituc/inicio[?volverA=…][&limpiar=1]
          → ciudaddigital.smt.gob.ar/#/login?next=urbania&state=<nonce>
          → /auth/cidituc/callback?auth=<token>[&state=<nonce>]
          → GET {CIDITUC_API_URL}/usuarios/authStatus   (valida el token)
          → sesión de UrbanIA → redirect limpio al destino
```

1. **`inicio`** genera un nonce y lo guarda en la cookie `httpOnly` `urbania_cidituc =
   <nonce>|<destino>` (lax, 10 min). Redirige (303) al login de Ciudad Digital. El `#/login`
   lo arma el código (`lib/auth/cidituc/login.ts`): `CIDITUC_LOGIN_URL` es solo el origen.
2. **Ciudad Digital** devuelve a la persona al callback según la **rama de UrbanIA** en
   `src/routes/PrivateRoute.jsx` del repo `cidituc`. Esa rama la publica el equipo de
   Cidituc (ver abajo).
3. **El callback exige la cookie del flujo siempre.** El `state` se compara solo si viene:
   la rama lo reenvía si está escrita como la de la Subasta. Sin cookie → `state-vencido`;
   `state` distinto → `state-distinto`.
4. **Validación**: `GET /usuarios/authStatus` con `Authorization: <token>` **crudo, sin
   `Bearer`** (con prefijo da 401 siempre). **UrbanIA no pide ni guarda la clave HS256 de
   Cidituc**: tenerla permitiría fabricar tokens válidos de cualquier app municipal. La
   consulta a `authStatus` *es* la validación.
5. **La cuenta se crea o se vincula.** En el primer ingreso se crea con rol `CITIZEN`; si ya
   existe por DNI o correo, se vincula sin duplicarla. Cidituc dice *quién es* la persona;
   UrbanIA decide *qué puede hacer* (roles, permisos, suspensiones).
6. **Se descarta el token** y se emite la sesión propia. Se redirige a una URL limpia (sin
   `?auth=`), al `volverA` si lo había o, si no, a `/admin` o `/` según el permiso
   `internal.view`.
7. **Salir** borra la cookie de UrbanIA y navega a
   `https://ciudaddigital.smt.gob.ar/?logout=1#/login?next=urbania&salir=1`: Ciudad Digital
   guarda su token en `localStorage` y no lo borra nunca. Sin este paso, en una computadora
   compartida la próxima persona entraría como la anterior.
8. **Reintento con `limpiar=1`** después de `token-invalido`, `cuenta-inactiva` o `bloqueado`:
   el login borra antes el token guardado, si no lo vuelve a mandar sin pedir la contraseña.

### Errores (`/ingresar?error=<código>`)

Definidos en `lib/auth/cidituc/errores.ts`: `sin-configurar`, `token-invalido`,
`cuenta-inactiva`, `no-disponible`, `sin-token`, `state-vencido`, `state-distinto`,
`sesion-fallida`, `bloqueado` y `cuenta-en-conflicto` (propio de UrbanIA). Solo se muestran
textos de códigos conocidos.

## Lo que hay que pedirle al equipo de Cidituc

La rama de UrbanIA en `src/routes/PrivateRoute.jsx` del repo `cidituc`, **igual que la de
`subasta-cementerio`**:

- clave `urbania`;
- callback `https://urbania.smt.gob.ar/auth/cidituc/callback`, que reenvía `auth` y el
  `state` si vino;
- con `salir=1`, volver a `https://urbania.smt.gob.ar/`.

Para confirmar que está publicada:

```bash
curl -s https://ciudaddigital.smt.gob.ar/ | grep -oE '/assets/index-[^"]+\.js'
curl -s https://ciudaddigital.smt.gob.ar/assets/index-XXXX.js | grep -c urbania
```

Hasta que esté, `CIDITUC_HABILITADO` queda en `0` en producción: el login de Ciudad Digital no
sabe a dónde devolver a la persona.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `CIDITUC_HABILITADO` | `"1"` prende la integración |
| `CIDITUC_LOGIN_URL` | origen del login (`https://ciudaddigital.smt.gob.ar`), sin `#` |
| `CIDITUC_API_URL` | API contra la que se valida el token |
| `CIDITUC_CALLBACK_URL` | URL de retorno; idéntica a la escrita en `PrivateRoute.jsx` |
| `CIDITUC_CLAVE_APP` | clave de UrbanIA en el login (`?next=`). Default `urbania` |
| `CIDITUC_CA_PEM` | override del intermedio de la cadena TLS (ver abajo) |

Reemplazan a `CIDITUC_ENABLED`, `CIDITUC_DERIVADOR_URL` y `CIDITUC_JWT_SECRET`, que ya no se
leen y se pueden borrar de Vercel.

## Prueba de conexión a mano

Se le manda al backend un token inválido a propósito: si todo está bien, tiene que
rechazarlo con **401**. Ese 401 *es* la validación funcionando.

```bash
curl -i -H "Authorization: token-invalido-de-prueba" https://estadisticas.smt.gob.ar:5000/usuarios/authStatus
```

- **401 o 403** → todo bien: la URL es correcta, hay conexión y el backend valida.
- **404** → `CIDITUC_API_URL` apunta a un host que no sirve la API de Cidituc.
- **Sin respuesta** → firewall o servidor apagado.
- **Otro código** → el backend tiene un problema propio.

Contra la propia app, sin una persona real: abrir `/auth/cidituc/inicio` (deja la cookie y
redirige), y después pegarle al callback con un token basura en el mismo navegador. Tiene que
volver a `/ingresar?error=token-invalido`; `no-disponible` significa que no llegó al backend.

## La trampa del certificado

El backend manda **un solo certificado** (la hoja `*.smt.gob.ar`), sin el intermedio
"Sectigo Public Server Authentication CA DV R36". Windows completa la cadena con su store,
así que **desde una máquina de desarrollo todo da verde**; el runtime Linux de Vercel solo
tiene raíces de Mozilla y el handshake muere con `UNABLE_TO_VERIFY_LEAF_SIGNATURE`.

Está resuelto en `lib/auth/identity/cidituc-https.ts`, que aporta el intermedio como CA
(`ca: [...tls.rootCertificates, intermedio]`). **Nunca** `rejectUnauthorized: false` ni
`NODE_TLS_REJECT_UNAUTHORIZED=0`: el token viajaría a un servidor sin verificar.

## Dónde está el código

| Qué | Archivo |
|---|---|
| Variables y salida de Ciudad Digital | `lib/auth/cidituc/config.ts` |
| URLs del login y del cierre | `lib/auth/cidituc/login.ts` |
| Códigos y textos de error | `lib/auth/cidituc/errores.ts` |
| Destino seguro (`volverA`) | `lib/auth/cidituc/destino.ts` |
| Flujo inicio/callback con cookie `nonce\|destino` | `lib/auth/api/cidituc.ts` |
| Validación del token y parseo de la persona | `lib/auth/identity/cidituc.ts` |
| Transporte HTTPS con la CA | `lib/auth/identity/cidituc-https.ts` |
| Cierre de sesión (servidor y cliente) | `lib/auth/api/logout.ts`, `lib/auth/cerrar-sesion.ts` |

`/auth/cidituc/inicio` y `/auth/cidituc/callback` se reescriben en `next.config.ts` a
`/api/auth/cidituc-*`, para no sumar funciones serverless.

## Detalles que ya costaron horas

- **Cada endpoint envuelve distinto.** `/usuarios/authStatus` (ciudadanos) devuelve
  `{ usuarioSinContraseña: {...} }`; `/usuarios/authStatusIA` (empleados municipales, le
  da 401 a cualquier vecino) devuelve `{ user: {...} }`. Se aceptan las dos y la plana.
- **Los tipos llegan de MySQL crudo.** El backend hace `SELECT p.*`: los campos vienen
  como **número** si la columna es numérica y como **null** si está vacía. Exigir `string`
  descarta personas válidas en silencio.
- **El dominio importa.** La cookie del flujo la pone el dominio donde empezó el ingreso;
  si la vuelta llega a otro (por ejemplo, el viejo `*.vercel.app`), sale `state-vencido`
  siempre. Por eso el dominio viejo redirige a `urbania.smt.gob.ar` (`next.config.ts`).
