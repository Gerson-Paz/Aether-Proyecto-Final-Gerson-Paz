# Aether AI con Ollama

Aether AI utiliza `qwen-coder-gerson:latest`. El [Modelfile](../Modelfile) de AETHER contiene el sistema y los parámetros del modelo personalizado. Para recrearlo desde la raíz del proyecto, ejecuta estos comandos en el equipo que ejecuta Ollama. [Referencia de la CLI de Ollama](https://docs.ollama.com/cli)

```sh
ollama pull qwen2.5-coder:1.5b
ollama create qwen-coder-gerson:latest -f Modelfile
ollama ls
curl --fail --json '{"model":"qwen-coder-gerson:latest"}' http://localhost:11434/api/show
```

## Mantener el modelo en memoria una hora

Si inicias Ollama manualmente, aplica la variable al proceso del servidor. [Ollama FAQ](https://docs.ollama.com/faq#how-do-i-keep-a-model-loaded-in-memory-or-make-it-unload-immediately)

```sh
OLLAMA_KEEP_ALIVE=1h ollama serve
```

Si el laboratorio usa systemd, un administrador puede añadir manualmente esta sección mediante `sudo systemctl edit ollama.service`, conservar las otras variables del servicio y ejecutar `sudo systemctl daemon-reload` y `sudo systemctl restart ollama.service`. [Configuración de Ollama en Linux](https://docs.ollama.com/linux#customizing)

```ini
[Service]
Environment="OLLAMA_KEEP_ALIVE=1h"
```

La web consulta Ollama por HTTP en el mismo hostname usado para abrir AETHER y en el puerto 11434. En la red del laboratorio, el servicio debe aceptar las peticiones de los orígenes de la web en los puertos 5176 y 8080. La aplicación comprueba el nombre exacto en `/api/tags` y consulta `/api/show` antes de usar el modelo.

## Datos que usa el chat

Las consultas directas sobre precios, géneros, presupuesto, requisitos publicados y flujo de la tienda muestran información calculada desde el catálogo. Cada respuesta identifica las fichas mediante enlaces internos validados. Cuando hace falta interpretar los componentes de un PC o responder a una consulta conversacional, Aether AI envía el turno a Ollama en streaming y conserva el sistema del Modelfile.

En cada petición se limita el texto enviado a 1100 bytes de contenido y como máximo dos turnos anteriores del usuario, con margen para el sistema, la plantilla y la respuesta en el contexto de 2048 tokens. El cálculo en bytes es conservador y no usa un tokenizador en el navegador. El historial y las colecciones de la tienda tienen sus propias claves de almacenamiento. La aplicación omite correos, números largos y credenciales identificables por los formatos habituales antes de guardar o enviar el texto nuevo.

El panel de Aether AI se carga la primera vez que se abre. Aether AI procesa una generación de Ollama a la vez. La espera inicial es de 90 segundos y el flujo se interrumpe tras 45 segundos sin recibir datos. El texto recibido queda en el historial. El panel permite cancelar y reintentar la respuesta.
