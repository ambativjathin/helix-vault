let workerInstance = null
let messageId = 0
const pending = new Map()

function getWorker() {
  if (!workerInstance) {
    workerInstance = new Worker(new URL('../workers/dnaWorker.js', import.meta.url), {
      type: 'module',
    })
    workerInstance.onmessage = (e) => {
      const { id, ok, result, error } = e.data
      const entry = pending.get(id)
      if (!entry) return
      pending.delete(id)
      if (ok) {
        entry.resolve(result)
      } else {
        entry.reject(new Error(error))
      }
    }
    workerInstance.onerror = (err) => {
      for (const [, entry] of pending) {
        entry.reject(new Error(err.message || 'DNA worker crashed'))
      }
      pending.clear()
    }
  }
  return workerInstance
}

function callWorker(type, payload, transfer = []) {
  return new Promise((resolve, reject) => {
    const id = ++messageId
    pending.set(id, { resolve, reject })
    getWorker().postMessage({ id, type, payload }, transfer)
  })
}

export async function encodeFileInWorker(
  file,
  homopolymerAvoidance,
  password = '',
  enableGzip = true
) {
  const buffer = await file.arrayBuffer()
  return callWorker(
    'ENCODE',
    {
      buffer,
      filename: file.name,
      mimeType: file.type || 'application/octet-stream',
      homopolymerAvoidance,
      password,
      enableGzip,
    },
    [buffer]
  )
}

export async function decodeSequenceInWorker(rawText, password = '') {
  return callWorker('DECODE', { rawText, password })
}

export async function decodePackedDnaInWorker(file, password = '') {
  const buffer = await file.arrayBuffer()
  return callWorker('DECODE_PACKED', { buffer, password }, [buffer])
}

export async function verifyStrandInWorker(strand) {
  return callWorker('VERIFY', {
    sequence: strand.sequence,
    expectedSha256: strand.sha256,
    cipherSha256: strand.cipherSha256,
    byteSize: strand.byteSize,
    payloadByteSize: strand.payloadByteSize,
    homopolymerAvoidance: strand.homopolymerAvoidance,
    headerLengthBases: strand.headerLengthBases,
  })
}
