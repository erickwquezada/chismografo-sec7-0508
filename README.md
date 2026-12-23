# Chismógrafo 90's

Aplicación web estática con Firebase Authentication y Cloud Firestore. No requiere instalar Node ni usar un framework.

## 1. Crear el proyecto Firebase independiente

1. Entra a https://console.firebase.google.com/
2. Crea un proyecto nuevo, por ejemplo `chismografo-90s`. No reutilices el proyecto de Sustentable RYR.
3. En Authentication > Sign-in method, habilita **Correo electrónico/Contraseña**.
4. En Firestore Database, crea una base de datos.
5. En la pestaña Rules de Firestore, pega el contenido de `firestore.rules` y publica las reglas.
6. En Configuración del proyecto > General > Tus aplicaciones, registra una aplicación web y copia la configuración de Firebase.

## 2. Conectar la aplicación

Abre `app.js` y reemplaza los valores de `firebaseConfig` por los de tu aplicación web Firebase:

- `apiKey`
- `authDomain`
- `projectId`
- `storageBucket`
- `messagingSenderId`
- `appId`

La configuración web de Firebase identifica tu proyecto; la protección de datos la aplican las reglas de Firestore y Authentication.

## 3. Probar en tu computadora

No abras `index.html` directamente con doble clic: los módulos JavaScript necesitan servirse por HTTP/HTTPS.

Puedes usar la extensión **Live Server** de Visual Studio Code:
1. Abre la carpeta del proyecto en VS Code.
2. Instala la extensión Live Server.
3. Clic derecho en `index.html` > Open with Live Server.

También puedes publicarlo en GitHub Pages (Settings > Pages > Deploy from a branch > `main` > `/root`).

## 4. Seguridad y alcance de esta versión

- Cualquier persona con cuenta iniciada puede leer los perfiles y respuestas.
- Cada usuario solo puede crear/actualizar su propio documento de respuestas.
- Las reglas impiden que un usuario autenticado escriba en el documento de otra persona.
- No se guarda el correo en el perfil público.
- Las preguntas están definidas en `app.js`; todavía no existe un panel para que un administrador las cambie.

## 5. Notas importantes antes de compartir

- Configura dominios autorizados en Firebase Authentication para el dominio donde publiques.
- Revisa los límites y condiciones vigentes del plan gratuito de Firebase.
- Para una comunidad abierta, agrega moderación y una opción para reportar contenido antes de difundir ampliamente la aplicación.
- Las respuestas son visibles para todos los usuarios registrados. No compartas datos sensibles ni contraseñas en el cuestionario.
