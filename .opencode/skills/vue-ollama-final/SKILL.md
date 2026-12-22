---
name: vue-ollama-final
description: Revisa y adapta el proyecto Vue 3, Nuxt y Ollama local para Diseño Web II, manteniendo el funcionamiento existente.
---

# Flujo de trabajo

1. Inspecciona los archivos y las instrucciones del proyecto antes de editar.
2. En modo Plan, presenta un plan breve, sin modificar archivos.
3. Conserva Vue 3, Composition API, Nuxt y las dependencias actuales. No agregues dependencias innecesarias.
4. Conserva la conexión directa a Ollama por HTTP y el almacenamiento local de conversaciones por navegador. No agregues un proxy ni un backend propio sin autorización explícita.
5. Usa NPM y conserva package-lock.json. No incluyas claves ni credenciales en el frontend, archivos de entrega o repositorio.
6. Mantén los comandos npm ci, npm run server, npm run dev, npm run build y npm test. La compilación debe generar dist/ con archivos estáticos para Nginx.
7. No borres proyectos anteriores de ~/proyectos/web. No alteres servicios del sistema ni modelos instalados sin autorización.
8. Ejecuta las pruebas unitarias y la compilación disponibles. Distingue las pruebas simuladas de las realizadas con Ollama real. Resume los archivos modificados y cualquier prueba pendiente.
9. Conserva los créditos de OllaMoMa V2. No rediseñes ni agregues nuevas funcionalidades hasta que el usuario las solicite.
