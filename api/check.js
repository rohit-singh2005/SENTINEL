// Vercel serverless function: GET /api/check?url=https://example.com
//
// Browsers block most cross-origin requests (CORS), so uptime checks made from the
// dashboard itself report healthy sites as "down". This function performs the check
// server-side and returns only the status code and response time — never the body —
// so it cannot be used as a general-purpose proxy.

import dns from 'node:dns/promises'
import net from 'node:net'

const MAX_TIMEOUT_MS = 15000

function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    return (
      a === 10 || a === 127 || a === 0 ||
      (a === 169 && b === 254) ||            // link-local / cloud metadata
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||  // carrier-grade NAT
      a >= 224                               // multicast / reserved
    )
  }
  const v6 = ip.toLowerCase()
  if (v6.startsWith('::ffff:')) return isPrivateAddress(v6.slice(7))
  return v6 === '::1' || v6 === '::' || v6.startsWith('fc') || v6.startsWith('fd') || v6.startsWith('fe80')
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  let target
  try {
    target = new URL(String(req.query.url || ''))
  } catch {
    return res.status(400).json({ error: 'Invalid URL' })
  }
  if (!['http:', 'https:'].includes(target.protocol)) {
    return res.status(400).json({ error: 'Only http and https URLs can be checked' })
  }

  // Refuse internal and private addresses (SSRF protection)
  try {
    const host = target.hostname.replace(/^\[|\]$/g, '')
    const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true })
    if (addrs.some(a => isPrivateAddress(a.address))) {
      return res.status(400).json({ error: 'Private or internal addresses cannot be checked' })
    }
  } catch {
    return res.status(200).json({ success: false, statusCode: 0, responseTime: 0, error: 'DNS lookup failed' })
  }

  const timeoutMs = Math.min(Math.max(Number(req.query.timeout) || 10, 1) * 1000, MAX_TIMEOUT_MS)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const start = performance.now()

  try {
    // redirect: 'manual' so a redirect can't lead the check to an internal address;
    // a 3xx answer still counts as "up".
    const response = await fetch(target, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'User-Agent': 'Sentinel-Uptime-Monitor/1.0', 'Cache-Control': 'no-cache' }
    })
    const responseTime = Math.round(performance.now() - start)
    response.body?.cancel().catch(() => {})
    return res.status(200).json({
      success: response.status >= 200 && response.status < 400,
      statusCode: response.status,
      responseTime,
      error: response.status >= 400 ? `HTTP ${response.status}` : null
    })
  } catch (err) {
    const responseTime = Math.round(performance.now() - start)
    const timedOut = err.name === 'AbortError'
    return res.status(200).json({
      success: false,
      statusCode: timedOut ? 408 : 0,
      responseTime,
      error: timedOut ? 'Request Timeout' : `Network error: ${err.cause?.code || err.message}`
    })
  } finally {
    clearTimeout(timer)
  }
}
