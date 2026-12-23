// MD5 d'un court texte ASCII/UTF-8, en hexadécimal. Le serveur nomme « Fahrer fällt aus » par left(md5(…), 16) (20261218525000) ; le navigateur n'a pas MD5.
// Sert seulement à RECONNAÎTRE une référence, jamais à protéger quoi que ce soit.
const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]
const T = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0)
export function md5(text) {
  const b = new TextEncoder().encode(String(text)), n = ((b.length + 8) >> 6) + 1, w = new Uint32Array(n * 16)
  for (let i = 0; i < b.length; i++) w[i >> 2] |= b[i] << ((i % 4) * 8)
  w[b.length >> 2] |= 0x80 << ((b.length % 4) * 8); w[n * 16 - 2] = b.length * 8
  let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]
  for (let o = 0; o < w.length; o += 16) {
    let [A, B, C, D] = h
    for (let i = 0; i < 64; i++) {
      const r = i >> 4, f = r === 0 ? (B & C) | (~B & D) : r === 1 ? (D & B) | (~D & C) : r === 2 ? B ^ C ^ D : C ^ (B | ~D)
      const g = r === 0 ? i : r === 1 ? (5 * i + 1) % 16 : r === 2 ? (3 * i + 5) % 16 : (7 * i) % 16, x = (A + f + T[i] + w[o + g]) >>> 0, s = S[r * 4 + (i % 4)]
      A = D; D = C; C = B; B = (B + ((x << s) | (x >>> (32 - s)))) >>> 0
    }
    h = [h[0] + A, h[1] + B, h[2] + C, h[3] + D].map((x) => x >>> 0)
  }
  return h.map((x) => [0, 8, 16, 24].map((s) => ((x >>> s) & 255).toString(16).padStart(2, '0')).join('')).join('')
}
