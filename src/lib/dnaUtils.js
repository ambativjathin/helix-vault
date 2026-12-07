export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export function formatNumber(num) {
  return new Intl.NumberFormat('en-US').format(num || 0)
}

export function getFormatTag(filename, mimeType) {
  if (filename && filename.includes('.')) {
    const ext = filename.split('.').pop().toUpperCase()
    if (ext.length <= 5) return ext
  }
  if (mimeType && mimeType.includes('/')) {
    return mimeType.split('/')[1].toUpperCase().slice(0, 5)
  }
  return 'BIN'
}

export function wrapFastaSequence(seq, lineWidth = 80) {
  const lines = []
  for (let i = 0; i < seq.length; i += lineWidth) {
    lines.push(seq.slice(i, i + lineWidth))
  }
  return lines.join('\n')
}

export function strandToFasta(strand) {
  const header = `>HELIX_VAULT|id=${strand.id}|file=${strand.filename}|mime=${strand.mimeType}|bytes=${strand.byteSize}|sha256=${strand.sha256}|gc=${strand.gcPercent}|mode=${strand.homopolymerAvoidance ? 'HPA' : '2BIT'}`
  return `${header}\n${wrapFastaSequence(strand.sequence)}`
}

export function downloadTextFile(content, filename, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function downloadBufferFile(buffer, filename, mimeType) {
  const blob = new Blob([buffer], { type: mimeType || 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function mutateSequence(sequence, headerLengthBases, mutationCount) {
  if (mutationCount <= 0 || sequence.length <= headerLengthBases) return sequence
  const bases = ['A', 'T', 'C', 'G']
  const arr = sequence.split('')
  const payloadLen = arr.length - headerLengthBases
  const step = Math.max(1, Math.floor(payloadLen / mutationCount))
  for (let i = 0; i < mutationCount; i++) {
    const idx = headerLengthBases + ((i * step + 7) % payloadLen)
    const current = arr[idx]
    const alternatives = bases.filter((b) => b !== current)
    arr[idx] = alternatives[i % alternatives.length]
  }
  return arr.join('')
}

export function strandToPackedDna(sequence) {
  const baseMap = { A: 0, T: 1, C: 2, G: 3 }
  const len = sequence.length
  const packedLen = Math.ceil(len / 4)
  const out = new Uint8Array(8 + packedLen)
  out[0] = 0x48
  out[1] = 0x58
  out[2] = 0x32
  out[3] = 0x42
  new DataView(out.buffer).setUint32(4, len, false)
  let outIdx = 8
  for (let i = 0; i < len; i += 4) {
    const b0 = baseMap[sequence[i]] ?? 0
    const b1 = i + 1 < len ? (baseMap[sequence[i + 1]] ?? 0) : 0
    const b2 = i + 2 < len ? (baseMap[sequence[i + 2]] ?? 0) : 0
    const b3 = i + 3 < len ? (baseMap[sequence[i + 3]] ?? 0) : 0
    out[outIdx++] = (b0 << 6) | (b1 << 4) | (b2 << 2) | b3
  }
  return out
}

export function getPackedDnaSize(totalBases) {
  return 8 + Math.ceil((totalBases || 0) / 4)
}

export function formatPhysicalDnaMass(bytes) {
  if (!bytes || bytes <= 0) return '0 fg'
  const grams = bytes / (215 * 1e15)
  if (grams >= 1e-6) return `${(grams * 1e6).toFixed(2)} µg`
  if (grams >= 1e-9) return `${(grams * 1e9).toFixed(2)} ng`
  if (grams >= 1e-12) return `${(grams * 1e12).toFixed(2)} pg`
  if (grams >= 1e-15) return `${(grams * 1e15).toFixed(2)} fg`
  return `${(grams * 1e18).toFixed(2)} ag`
}

export const NUCLEOTIDE_STYLES = {
  A: { bg: '#D9381E', text: '#FAFAFA', label: 'ADENINE' },
  T: { bg: '#3D5A80', text: '#FAFAFA', label: 'THYMINE' },
  C: { bg: '#E5E5E5', text: '#111111', label: 'CYTOSINE' },
  G: { bg: '#111111', text: '#FAFAFA', label: 'GUANINE' },
}
