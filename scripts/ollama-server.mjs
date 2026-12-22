import { spawn } from 'node:child_process'

// Reutilizar Ollama de systemd para no ocupar dos veces el puerto 11434.
try {
  const response = await fetch('http://127.0.0.1:11434/api/tags', {
    signal: AbortSignal.timeout(2500)
  })
  if (response.ok && Array.isArray((await response.json()).models)) {
    console.log('Ollama ya está activo en el puerto 11434. Se reutiliza el servicio existente.')
    process.exit(0)
  }
} catch {}

// Si no hay servicio, levantar el motor original; no se crea un proxy.
console.log('Iniciando Ollama. Para acceso por IP, usar la configuración systemd del taller.')
const child = spawn('ollama', ['serve'], { stdio: 'inherit' })
child.on('error', (error) => {
  console.error('No se pudo iniciar Ollama:', error.message)
  process.exitCode = 1
})
child.on('exit', (code, signal) => { process.exitCode = code ?? (signal ? 1 : 0) })
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal))
}
