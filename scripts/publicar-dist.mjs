import { access, cp, rm, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const source = fileURLToPath(new URL('.output/public', root))
const target = fileURLToPath(new URL('dist', root))

// No tocar web/ ni proyectos anteriores. Solo reemplazar la salida compilada.
await access(new URL('.output/public/index.html', root))
await rm(target, { recursive: true, force: true })
await mkdir(target, { recursive: true })
await cp(source, target, { recursive: true })
console.log('Compilación estática disponible en dist/')
