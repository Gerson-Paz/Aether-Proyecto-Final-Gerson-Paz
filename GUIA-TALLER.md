# OllaMoMa V2 — adaptación para Diseño Web II

Proyecto base: [EndoTheDev/OllaMoMa-v2](https://github.com/EndoTheDev/OllaMoMa-v2). Se conserva el README original, los créditos y la arquitectura Vue 3 + Nuxt. El README del autor declara una licencia MIT; la copia recibida no contiene un archivo LICENSE independiente. Verificar la licencia y los créditos antes de distribuir públicamente una versión modificada.

## Instalación y ejecución

```bash
npm ci
sudo systemctl start ollama
ollama list
curl http://localhost:11434/api/tags
npm run server
```

`npm run server` reutiliza el servicio nativo Ollama existente o ejecuta `ollama serve` si no está activo. Si ya está activo, el comando informa que puede reutilizarse y termina; no hay un segundo servidor Node ni un proxy. Si se inicia en primer plano, se conserva esa terminal. Para el acceso LAN utilizar la configuración systemd del taller.

En otra terminal:

```bash
npm run dev -- --host 0.0.0.0 --port 5176
```

La interfaz sigue usando el host de la página cuando el host guardado es de bucle local (localhost, 127.0.0.1 o [::1]) y el visitante accede desde la red. Los hosts personalizados no se sobrescriben. En Settings, Ollama Host se escribe como IP o nombre, sin `http://` ni puerto. El puerto es un campo separado (11434). Si guardaste otra IP de una práctica anterior, actualízala manualmente o restablece la configuración (no el historial).

## Compilación y publicación

```bash
npm run build
```

Genera un sitio estático en `dist/`, con páginas para chat, models, modelfile y settings. Usa Nuxt generate y copia de la salida pública. No requiere un servidor Nuxt en producción. Los iconos se empaquetan localmente con Lucide; se desactiva la descarga de fuentes remotas. `npm run build:nuxt` conserva la opción de compilación de servidor de Nuxt para el Dockerfile original.

Desde la carpeta del proyecto, para publicar en la raíz del Nginx del taller, respaldar primero `~/proyectos/web`. Se puede copiar `dist/.` dentro de `~/proyectos/web/` sin borrar las carpetas de otros proyectos. Si el compose no monta `./web` como raíz de Nginx, revisar su configuración. No usar `rm -r ~/proyectos/web/*`.

```bash
cp -r dist/. ~/proyectos/web/
cd ~/proyectos
docker compose up -d
```

Ollama debe permitir el origen de la URL publicada, además del origen de desarrollo. Ejemplo de override de systemd para la IP 172.25.4.238:

```ini
[Service]
Environment="OLLAMA_HOST=0.0.0.0:11434"
Environment="OLLAMA_ORIGINS=http://172.25.4.238:5176,http://172.25.4.238:8080,http://localhost:5176,http://localhost:8080"
```

Después de guardar, ejecutar `sudo systemctl daemon-reload` y `sudo systemctl restart ollama`. Verificar la IP actual con `ip -br -4 addr`. No exponer Ollama a internet: la API no tiene autenticación y permite operaciones de administración de modelos. Restringir a la red de confianza durante la presentación. Después, revertir el override del taller o detener Ollama.

El historial se guarda con `useLocalStorage` bajo `app:chat`: perfiles de navegador distintos tienen chats distintos; dos pestañas del mismo perfil y origen pueden compartirlos. No existe autenticación de usuarios, ni aislamiento de permisos para administrar modelos. Cambiar de puerto crea otro origen de localStorage; el chat anterior no migra automáticamente.

## Pruebas

```bash
npm test
# Para probar también Ollama real (usar el nombre exacto de ollama list):
OLLAMA_TEST_MODEL=qwen2.5:0.5b npm test
```

Las pruebas de integración real son opcionales y solo se ejecutan si se indica un modelo instalado. Las unitarias comprueban los stores y los composables usando mocks. `npm run test:unit` ejecuta solo las unitarias. La detección del host de la web tiene una prueba propia.

En Windows o en otro equipo sin Ollama, abrir `http://172.25.4.238:8080/`. Verificar modelos, chat y las rutas Models, Modelfile y Settings. Abrir una ventana de incógnito y comprobar que no aparece la conversación del perfil normal. En una red con recursos escasos, las peticiones simultáneas a Ollama pueden tardar o encolarse. Algunos navegadores restringen copiar al portapapeles en páginas HTTP de red local.

## OpenCode

La skill opcional `.opencode/skills/vue-ollama-final/SKILL.md` sirve para el siguiente ciclo de planificación y modificaciones. Los proveedores OpenRouter y Ollama Cloud se configuran por separado dentro de OpenCode, con las claves privadas de la cuenta del usuario. No son necesarios para ejecutar OllaMoMa local ni se deben incluir en los archivos web o en GitHub.
