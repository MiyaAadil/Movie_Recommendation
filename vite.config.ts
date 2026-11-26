import type { IncomingMessage } from 'node:http'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import recommend from './api/recommend.ts'
import movieDetails from './api/movie-details.ts'

type ApiHandler = (request: VercelRequest, response: VercelResponse) => Promise<unknown>

function readJsonBody(request: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    request.on('data', (chunk: Buffer | string) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
    request.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'))
      } catch {
        reject(new SyntaxError('Request body must be valid JSON'))
      }
    })
    request.on('error', reject)
  })
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
        const handler = pathname === '/api/recommend'
          ? recommend
          : pathname === '/api/movie-details'
            ? movieDetails
            : undefined

        if (!handler) {
          next()
          return
        }

        const vercelResponse = {
          status(code: number) {
            response.statusCode = code
            return this
          },
          json(data: unknown) {
            response.setHeader('Content-Type', 'application/json; charset=utf-8')
            response.end(JSON.stringify(data))
            return this
          },
        } as unknown as VercelResponse

        try {
          if (request.method === 'POST') {
            Object.assign(request, { body: await readJsonBody(request) })
          }
          await (handler as ApiHandler)(request as VercelRequest, vercelResponse)
        } catch (error) {
          response.statusCode = error instanceof SyntaxError ? 400 : 500
          response.setHeader('Content-Type', 'application/json; charset=utf-8')
          response.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Request failed' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value
  }

  return {
    plugins: [react(), tailwindcss(), localApiPlugin()],
  }
})
