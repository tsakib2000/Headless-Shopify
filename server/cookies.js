import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto'

export function readCookie(header, name) {
  const entry = header?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))
  try {
    return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null
  } catch {
    return null
  }
}

/** Encrypts values with a key derived from a server-only secret, so cookies can hold tokens. */
export function createSealer(secret) {
  const key = Buffer.from(hkdfSync('sha256', secret, '', 'circuit-harbor-account-session', 32))

  function seal(value) {
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', key, iv)
    const data = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()])
    return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url')
  }

  function open(sealed) {
    if (!sealed) return null
    try {
      const bytes = Buffer.from(sealed, 'base64url')
      const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12))
      decipher.setAuthTag(bytes.subarray(12, 28))
      return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8'))
    } catch {
      return null
    }
  }

  return { seal, open }
}
