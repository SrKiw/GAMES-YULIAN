# OmniRoute: qué es y si conviene

Es un programa que se queda encendido en tu ordenador, entre tus herramientas de IA y
las empresas que las ofrecen. Cuando una llega a su límite, pasa la petición a la
siguiente. Eso es verdad y es su función principal.

No está instalado. El juego no usa ninguna IA mientras funciona, así que no le aporta
nada; solo cambiaría cómo trabajas tú con Claude. Tampoco sirve para las sesiones en la
nube como esta: solo para herramientas que corran en tu ordenador.

## Qué haría falta

- Node 22 o 24, y el programa encendido siempre que trabajes.
- Una cuenta en cada empresa que quieras encadenar, y sus claves dentro de OmniRoute.
- Apuntar tu Claude Code a `http://localhost:20128`.

## Qué pasaría por él

Todo lo que escribes y todo el código que lee la IA. OmniRoute dice que no lo manda a
un servidor propio, pero sí llega a la empresa que toque en cada momento, y las
gratuitas pueden tener otras normas sobre qué hacen con tus datos.

Guarda tus claves en una base de datos local. **Sin configurar `STORAGE_ENCRYPTION_KEY`
quedan sin cifrar** (su `SECURITY.md`, línea 80).

## El riesgo principal: tus cuentas

- Puede disfrazar sus peticiones para que parezcan salir del programa oficial de Claude
  (`docs/security/STEALTH_GUIDE.md`, líneas 81 a 130). Su propia guía dice que no es
  para saltarse las condiciones y te deja a ti la responsabilidad.
- Anthropic dice que el acceso con suscripción es para Claude Code y sus aplicaciones, que
  otros programas no pueden guardar ni intermediar esas sesiones, y que puede actuar sin
  avisar (https://code.claude.com/docs/en/legal-and-compliance).
- Trae opciones para sumar varias cuentas de una misma empresa. Si sus condiciones no lo
  permiten, te pueden cerrar la cuenta.
- Al cambiar de empresa cambia el modelo: el trabajo puede salir peor a mitad de tarea.

## Si aun así quieres probarlo

Solo con claves de pago por uso, nunca con tu sesión de suscripción de Claude. Sin el
modo de compatibilidad con programas oficiales ni el que instala un certificado en tu
sistema. Con el cifrado activado, un límite de gasto en cada empresa, y sin abrirlo a
otros ordenadores.

## Si el problema es quedarte sin cuota

Es más sencillo repartir el trabajo en tandas, lanzar menos agentes a la vez, o activar
el uso extra o un plan mayor en tu cuenta de Claude.
