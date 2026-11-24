import type { ChatAttachment } from './types'

async function openAttachments() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('unsaid-chat', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('attachments')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveChatAttachment(file: File, kind: ChatAttachment['kind']): Promise<ChatAttachment> {
  const id = 'attachment-' + (crypto.randomUUID?.() ?? Date.now())
  const db = await openAttachments()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('attachments', 'readwrite')
      transaction.objectStore('attachments').put(file, id)
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
    })
    return { id, name: file.name, kind }
  } finally {
    db.close()
  }
}

export async function readChatAttachment(id: string): Promise<Blob | undefined> {
  const db = await openAttachments()
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('attachments').objectStore('attachments').get(id)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } finally {
    db.close()
  }
}
