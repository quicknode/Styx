import { rewrite } from '@vercel/edge'

/**
 * Vercel hosts the UI only. Every /api request is proxied to the collector, whose address is the
 * STYX_API_ORIGIN environment variable in the Vercel project (for example https://api.example.com).
 * The collector answers /api only to this proxy: each request carries STYX_PROXY_SECRET in x-styx-proxy,
 * and anything a visitor sent in that header is dropped first.
 * Browsers only ever talk to Vercel, and the collector's address never enters this repository.
 */
export const config = { matcher: '/api/:path*' }

export default function middleware(request: Request) {
  const origin = process.env.STYX_API_ORIGIN
  const secret = process.env.STYX_PROXY_SECRET
  if (!origin || !secret) return new Response(JSON.stringify({ error: 'API proxy is not configured' }), { status: 503, headers: { 'content-type': 'application/json' } })
  const url = new URL(request.url)
  const headers = new Headers(request.headers)
  headers.delete('x-styx-proxy')
  headers.set('x-styx-proxy', secret)
  return rewrite(new URL(url.pathname + url.search, origin), { request: { headers } })
}
