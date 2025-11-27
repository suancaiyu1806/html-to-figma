import { Buffer } from 'buffer'

export function base64ToArrayBuffer(base64: string): Uint8Array {
  const buffer = Buffer.from(base64, 'base64')
  return new Uint8Array(buffer)
}
