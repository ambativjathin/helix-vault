const BASES = ['A', 'T', 'C', 'G']
const BASE_TO_BITS = { A: 0, T: 1, C: 2, G: 3 }
const MAGIC_BYTES = new Uint8Array([0x48, 0x58, 0x56, 0x31])

function bytesToDirectDna(bytes) {
  const len = bytes.length
  const out = new Array(len * 4)
  let j = 0
  for (let i = 0; i < len; i++) {
    const b = bytes[i]
    out[j++] = BASES[(b >> 6) & 3]
    out[j++] = BASES[(b >> 4) & 3]
    out[j++] = BASES[(b >> 2) & 3]
    out[j++] = BASES[b & 3]
  }
  return out.join('')
}

function directDnaToBytes(seq, startIdx, byteCount) {
  const out = new Uint8Array(byteCount)
  let pos = startIdx
  for (let i = 0; i < byteCount; i++) {
    const b0 = BASE_TO_BITS[seq[pos++]]
    const b1 = BASE_TO_BITS[seq[pos++]]
    const b2 = BASE_TO_BITS[seq[pos++]]
    const b3 = BASE_TO_BITS[seq[pos++]]
    if (b0 === undefined || b1 === undefined || b2 === undefined || b3 === undefined) {
      throw new Error('Invalid nucleotide base encountered during direct decoding')
    }
    out[i] = (b0 << 6) | (b1 << 4) | (b2 << 2) | b3
  }
  return out
}

function bytesToHomopolymerFreeDna(bytes) {
  const len = bytes.length
  const out = new Array(len * 6)
  let prevIdx = 0
  let j = 0
  for (let i = 0; i < len; i++) {
    let val = bytes[i]
    for (let k = 0; k < 6; k++) {
      const trit = val % 3
      val = (val - trit) / 3
      const nextIdx = (prevIdx + 1 + trit) % 4
      out[j++] = BASES[nextIdx]
      prevIdx = nextIdx
    }
  }
  return out.join('')
}

function homopolymerFreeDnaToBytes(seq, startIdx, byteCount) {
  const out = new Uint8Array(byteCount)
  let prevIdx = 0
  let pos = startIdx
  for (let i = 0; i < byteCount; i++) {
    let val = 0
    let mult = 1
    for (let k = 0; k < 6; k++) {
      const nextIdx = BASE_TO_BITS[seq[pos++]]
      if (nextIdx === undefined) {
        throw new Error('Invalid nucleotide base encountered during homopolymer-free decoding')
      }
      const trit = (nextIdx - prevIdx - 1 + 4) % 4
      if (trit > 2) {
        throw new Error('Homopolymer-free constraint violated (possible mutation)')
      }
      val += trit * mult
      mult *= 3
      prevIdx = nextIdx
    }
    out[i] = val & 0xff
  }
  return out
}

function toBase64(bytes) {
  let bin = ''
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i])
  }
  return btoa(bin)
}

function fromBase64(str) {
  const bin = atob(str)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i)
  }
  return out
}

async function deriveAesKey(password, salt) {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  )
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

async function computeSha256(bytes) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

function computeStats(seq) {
  let a = 0
  let t = 0
  let c = 0
  let g = 0
  const len = seq.length
  for (let i = 0; i < len; i++) {
    const ch = seq[i]
    if (ch === 'A') a++
    else if (ch === 'T') t++
    else if (ch === 'C') c++
    else if (ch === 'G') g++
  }
  const gcPercent = len > 0 ? ((g + c) / len) * 100 : 0
  const mw = len > 0 ? a * 313.21 + t * 304.2 + c * 289.18 + g * 329.21 - 61.96 : 0
  const tm =
    len === 0
      ? 0
      : len < 14
        ? 2 * (a + t) + 4 * (g + c)
        : 64.9 + (41 * (g + c - 16.4)) / len
  return {
    counts: { A: a, T: t, C: c, G: g },
    totalBases: len,
    gcPercent: Number(gcPercent.toFixed(2)),
    molecularWeight: Number(Math.max(0, mw).toFixed(2)),
    meltingTemp: Number(tm.toFixed(1)),
  }
}

async function gzipBytes(bytes) {
  if (typeof CompressionStream === 'undefined') return bytes
  const cs = new CompressionStream('gzip')
  const writer = cs.writable.getWriter()
  writer.write(bytes)
  writer.close()
  const buf = await new Response(cs.readable).arrayBuffer()
  return new Uint8Array(buf)
}

async function gunzipBytes(bytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream is not supported in this browser')
  }
  const ds = new DecompressionStream('gzip')
  const writer = ds.writable.getWriter()
  writer.write(bytes)
  writer.close()
  const buf = await new Response(ds.readable).arrayBuffer()
  return new Uint8Array(buf)
}

async function encodeFile({ buffer, filename, mimeType, homopolymerAvoidance, password, enableGzip = true }) {
  const plainBytes = new Uint8Array(buffer)
  const sha256 = await computeSha256(plainBytes)

  let workingBytes = plainBytes
  let compressed = false
  if (enableGzip) {
    try {
      const gz = await gzipBytes(plainBytes)
      if (gz.length < plainBytes.length) {
        workingBytes = gz
        compressed = true
      }
    } catch {
      compressed = false
    }
  }

  let payloadBytes = workingBytes
  let encrypted = false
  let saltB64 = null
  let ivB64 = null

  if (password && password.length > 0) {
    encrypted = true
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const key = await deriveAesKey(password, salt)
    const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, workingBytes)
    payloadBytes = new Uint8Array(cipherBuf)
    saltB64 = toBase64(salt)
    ivB64 = toBase64(iv)
  }

  const cipherSha256 = await computeSha256(payloadBytes)

  const payloadSeq = homopolymerAvoidance
    ? bytesToHomopolymerFreeDna(payloadBytes)
    : bytesToDirectDna(payloadBytes)

  const payloadStats = computeStats(payloadSeq)

  const meta = {
    n: filename || 'untitled.bin',
    t: mimeType || 'application/octet-stream',
    s: payloadBytes.length,
    os: plainBytes.length,
    h: sha256,
    m: homopolymerAvoidance ? 1 : 0,
    gc: payloadStats.gcPercent,
    e: encrypted ? 1 : 0,
    c: compressed ? 1 : 0,
  }

  if (encrypted) {
    meta.salt = saltB64
    meta.iv = ivB64
  }

  const encoder = new TextEncoder()
  const metaBytes = encoder.encode(JSON.stringify(meta))
  const lenBytes = new Uint8Array(4)
  new DataView(lenBytes.buffer).setUint32(0, metaBytes.length, false)

  const magicSeq = bytesToDirectDna(MAGIC_BYTES)
  const lenSeq = bytesToDirectDna(lenBytes)
  const metaSeq = bytesToDirectDna(metaBytes)

  const fullSequence = magicSeq + lenSeq + metaSeq + payloadSeq
  const fullStats = computeStats(fullSequence)

  return {
    filename: meta.n,
    mimeType: meta.t,
    byteSize: plainBytes.length,
    payloadByteSize: payloadBytes.length,
    sha256,
    cipherSha256,
    encrypted,
    compressed,
    homopolymerAvoidance: Boolean(homopolymerAvoidance),
    sequence: fullSequence,
    headerLengthBases: magicSeq.length + lenSeq.length + metaSeq.length,
    ...fullStats,
  }
}

async function decodeSequence({ rawText, password }) {
  const lines = rawText.split(/\r?\n/)
  const seqParts = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line || line.startsWith('>') || line.startsWith(';')) continue
    seqParts.push(line.toUpperCase().replace(/[^ATCG]/g, ''))
  }
  const cleanSeq = seqParts.join('')

  if (cleanSeq.length < 32) {
    throw new Error('Sequence too short to contain HELIX//VAULT protocol header')
  }

  const magicBytes = directDnaToBytes(cleanSeq, 0, 4)
  const magicStr = String.fromCharCode(...magicBytes)
  if (magicStr !== 'HXV1') {
    throw new Error('Invalid protocol magic header: expected HXV1')
  }

  const lenBytes = directDnaToBytes(cleanSeq, 16, 4)
  const metaByteLen = new DataView(lenBytes.buffer).getUint32(0, false)
  const metaStart = 32
  const payloadStart = metaStart + metaByteLen * 4

  if (cleanSeq.length < payloadStart) {
    throw new Error('Truncated sequence: metadata header incomplete')
  }

  const metaBytes = directDnaToBytes(cleanSeq, metaStart, metaByteLen)
  const metaJson = new TextDecoder().decode(metaBytes)
  const meta = JSON.parse(metaJson)

  const expectedPayloadBases = meta.m === 1 ? meta.s * 6 : meta.s * 4
  if (cleanSeq.length < payloadStart + expectedPayloadBases) {
    throw new Error(
      `Truncated payload: expected ${expectedPayloadBases} bases, found ${cleanSeq.length - payloadStart}`
    )
  }

  let rawPayloadBytes
  let decodeError = null
  try {
    rawPayloadBytes =
      meta.m === 1
        ? homopolymerFreeDnaToBytes(cleanSeq, payloadStart, meta.s)
        : directDnaToBytes(cleanSeq, payloadStart, meta.s)
  } catch (err) {
    decodeError = err.message
    rawPayloadBytes = new Uint8Array(0)
  }

  let finalBytes = rawPayloadBytes
  if (!decodeError && meta.e === 1) {
    if (!password || password.length === 0) {
      return {
        needsPassword: true,
        filename: meta.n,
        mimeType: meta.t,
        byteSize: meta.os || meta.s,
        expectedSha256: meta.h,
        computedSha256: 'LOCKED_AES_256',
        verified: false,
        decodeError: 'PASSPHRASE REQUIRED TO DECRYPT STRAND',
        encrypted: true,
        homopolymerAvoidance: meta.m === 1,
        buffer: new ArrayBuffer(0),
      }
    }
    try {
      const salt = fromBase64(meta.salt)
      const iv = fromBase64(meta.iv)
      const key = await deriveAesKey(password, salt)
      const plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        rawPayloadBytes
      )
      finalBytes = new Uint8Array(plainBuf)
    } catch {
      return {
        needsPassword: true,
        filename: meta.n,
        mimeType: meta.t,
        byteSize: meta.os || meta.s,
        expectedSha256: meta.h,
        computedSha256: 'AUTH_TAG_FAILED',
        verified: false,
        decodeError: 'INCORRECT PASSPHRASE OR CORRUPTED CIPHERTEXT',
        encrypted: true,
        homopolymerAvoidance: meta.m === 1,
        buffer: new ArrayBuffer(0),
      }
    }
  }

  if (!decodeError && meta.c === 1 && finalBytes.length > 0) {
    try {
      finalBytes = await gunzipBytes(finalBytes)
    } catch {
      decodeError = 'GZIP DECOMPRESSION FAILED (POSSIBLE MUTATION)'
      finalBytes = new Uint8Array(0)
    }
  }

  const computedSha256 =
    finalBytes.length > 0 ? await computeSha256(finalBytes) : 'DECODE_ERROR'
  const verified = !decodeError && computedSha256 === meta.h

  return {
    needsPassword: false,
    filename: meta.n,
    mimeType: meta.t,
    byteSize: meta.os || meta.s,
    expectedSha256: meta.h,
    computedSha256,
    verified,
    decodeError,
    encrypted: meta.e === 1,
    homopolymerAvoidance: meta.m === 1,
    buffer: finalBytes.buffer,
  }
}

async function verifyStrand({
  sequence,
  expectedSha256,
  cipherSha256,
  byteSize,
  payloadByteSize,
  homopolymerAvoidance,
  headerLengthBases,
}) {
  const payloadStart = headerLengthBases
  const targetByteLen = payloadByteSize || byteSize
  const targetHash = cipherSha256 || expectedSha256
  let decodedBytes
  let decodeError = null
  try {
    decodedBytes = homopolymerAvoidance
      ? homopolymerFreeDnaToBytes(sequence, payloadStart, targetByteLen)
      : directDnaToBytes(sequence, payloadStart, targetByteLen)
  } catch (err) {
    decodeError = err.message
    decodedBytes = new Uint8Array(0)
  }

  const computedSha256 =
    decodedBytes.length > 0 ? await computeSha256(decodedBytes) : 'MUTATION_FATAL'
  const verified = !decodeError && computedSha256 === targetHash
  const stats = computeStats(sequence)

  return {
    verified,
    computedSha256,
    expectedVerifyHash: targetHash,
    decodeError,
    ...stats,
  }
}

async function decodePackedDna({ buffer, password }) {
  const bytes = new Uint8Array(buffer)
  if (bytes.length < 8) {
    throw new Error('Invalid .dna archive: file too small')
  }
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])
  if (magic !== 'HX2B') {
    throw new Error('Invalid .dna magic header: expected HX2B')
  }
  const baseCount = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, false)
  const expectedPackedLen = Math.ceil(baseCount / 4)
  if (bytes.length < 8 + expectedPackedLen) {
    throw new Error('Truncated .dna archive')
  }
  const out = new Array(baseCount)
  let outIdx = 0
  for (let i = 8; i < 8 + expectedPackedLen && outIdx < baseCount; i++) {
    const b = bytes[i]
    if (outIdx < baseCount) out[outIdx++] = BASES[(b >> 6) & 3]
    if (outIdx < baseCount) out[outIdx++] = BASES[(b >> 4) & 3]
    if (outIdx < baseCount) out[outIdx++] = BASES[(b >> 2) & 3]
    if (outIdx < baseCount) out[outIdx++] = BASES[b & 3]
  }
  return decodeSequence({ rawText: out.join(''), password })
}

self.onmessage = async (e) => {
  const { id, type, payload } = e.data
  try {
    if (type === 'ENCODE') {
      const result = await encodeFile(payload)
      self.postMessage({ id, ok: true, result })
    } else if (type === 'DECODE') {
      const result = await decodeSequence(payload)
      self.postMessage({ id, ok: true, result }, [result.buffer])
    } else if (type === 'DECODE_PACKED') {
      const result = await decodePackedDna(payload)
      self.postMessage({ id, ok: true, result }, [result.buffer])
    } else if (type === 'VERIFY') {
      const result = await verifyStrand(payload)
      self.postMessage({ id, ok: true, result })
    } else {
      throw new Error(`Unknown worker action: ${type}`)
    }
  } catch (err) {
    self.postMessage({ id, ok: false, error: err.message || 'Worker error' })
  }
}
