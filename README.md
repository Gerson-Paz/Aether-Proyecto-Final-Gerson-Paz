# AETHER — Plataforma de videojuegos con IA local

![AETHER](public/img/logo/aether-logo.webp)

**Estudiante:** Gerson Miguel Paz Pantoja  
**Materia:** Diseño Web II  
**Universidad:** Universidad Privada Domingo Savio  
**Docente:** Ing. Jared Lopez L.  
**Gestión:** 2026

## Descripción

AETHER es una tienda demostrativa de videojuegos para PC que integra
un asistente de inteligencia artificial local mediante Ollama.

El proyecto busca demostrar cómo un emprendimiento digital puede
mejorar la atención al cliente, la búsqueda de productos y las
recomendaciones mediante inteligencia artificial.

## Funcionalidades

- Catálogo de 30 videojuegos.
- Buscador, filtros y categorías.
- Fichas con imágenes, galerías, tráileres y requisitos.
- Lista de deseos y carrito de compras.
- Compras simuladas y biblioteca de videojuegos.
- Personalización de la interfaz.
- Asistente especializado Aether AI.
- Historial de conversaciones y respuestas en tiempo real.
- Almacenamiento local y diseño adaptable.

Las compras son demostrativas y no implican pagos reales.

## Tecnologías

- Vue 3
- Nuxt 4
- TypeScript
- Pinia
- Nuxt UI
- Node.js y npm
- Ollama y API REST
- Docker y Nginx
- Vitest

## Instalación y ejecución

Se necesita Node.js, npm y Ollama.

Clonar el repositorio:

    git clone https://github.com/Gerson-Paz/Aether-Proyecto-Final-Gerson-Paz.git
    cd Aether-Proyecto-Final-Gerson-Paz
    npm ci

Iniciar Ollama en Linux:

    sudo systemctl start ollama

Descargar el modelo base y crear el modelo personalizado:

    ollama pull qwen2.5-coder:1.5b
    ollama create qwen-coder-gerson -f Modelfile
    ollama list

Verificar el servicio:

    curl http://localhost:11434/api/tags

Ejecutar el proyecto:

    npm run dev -- --host 0.0.0.0 --port 5176

Abrir http://localhost:5176/

## Inteligencia artificial

Aether AI utiliza el modelo qwen-coder-gerson:latest, creado a partir
de qwen2.5-coder:1.5b mediante un Modelfile personalizado.

El asistente combina información del catálogo con respuestas de
Ollama para recomendar videojuegos y orientar al usuario.

La conexión utiliza la API REST de Ollama sin proxy. El host se
determina a partir de la dirección desde la que se accede a la web.

Para acceder desde otro equipo, Ollama debe permitir conexiones
desde la red local y los orígenes web correspondientes.
No se recomienda exponer su API directamente a Internet.

## Compilación y despliegue

    npm run build

La compilación estática se genera en dist/.

En el entorno del laboratorio se utilizó Nginx mediante Docker
para publicar el contenido de esta carpeta en el puerto 8080.

    cp -r dist/. ~/proyectos/web/
    cd ~/proyectos
    docker compose up -d

Abrir http://localhost:8080/

## Pruebas

    npm run test:unit
    OLLAMA_TEST_MODEL=qwen-coder-gerson:latest npm test -- test/integration

Resultados obtenidos durante el desarrollo:

- 111 pruebas unitarias aprobadas.
- 12 pruebas de integración real con Ollama aprobadas.
- Compilación estática de 37 rutas de la aplicación.

Las pruebas reales requieren que Ollama esté activo y que el
modelo personalizado se encuentre instalado.

## Evidencias

### Página principal

![Inicio](evidencias/01-inicio.png)

### Tienda de videojuegos

![Tienda](evidencias/02-tienda.png)

### Asistente Aether AI

![Chatbot](evidencias/11-aether-ai.png)

Las demás capturas del funcionamiento se encuentran en evidencias/.

## ODS 8 y eje transversal

El proyecto se relaciona con el ODS 8 al demostrar el potencial
de la inteligencia artificial local para mejorar la productividad
y facilitar el acceso a herramientas digitales.

También fortalece competencias de desarrollo web, integración de
tecnologías emergentes y adaptabilidad digital.

## Créditos

Proyecto desarrollado a partir de OllaMoMa V2, de EndoTheDev.

Repositorio original:
https://github.com/EndoTheDev/OllaMoMa-v2

Las imágenes, marcas y tráileres de los videojuegos pertenecen
a sus respectivos titulares y se utilizan como recursos de
referencia para este prototipo académico.

AETHER es una adaptación académica realizada por
Gerson Miguel Paz Pantoja.

## Mejoras realizadas mediante OpenCode

Proveedor: OpenCode API.
Modelo: DeepSeek V4.1 Flash 1214 Free.

- Tarea 1: mejoras de accesibilidad del panel Aether AI.
- Tarea 2: manejo de errores, cancelaciones, reconexiones y pruebas de regresión.

### Resultados finales

- 121 pruebas unitarias y simuladas aprobadas.
- 12 pruebas de integración real con Ollama aprobadas.
- Total: 133 de 133 pruebas aprobadas.
- 13 archivos de pruebas aprobados.
- Tiempo de ejecución registrado: 11,57 segundos.
- Modelo utilizado: qwen-coder-gerson:latest.
- Compilación estática exitosa.

Las evidencias de ambas intervenciones están disponibles en la carpeta evidencias/.
