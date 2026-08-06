import type { MessageImage } from '../types'

/** Maximum file size we accept for attachments. */
const MAX_FILE_BYTES = 10 * 1024 * 1024
/** Longest edge after downscaling (keeps localStorage + API small). */
const MAX_DIM = 1024

/** A still-encoded image waiting to be sent with the next message. */
export type PendingImage = MessageImage

/**
 * Reads an image file, downscales it on a canvas, and returns base64 data.
 * Rejects oversized or non-image files.
 */
export function fileToImage(file: File): Promise<PendingImage> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Only image files are supported.'))
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('That image is too large (max 10 MB).'))
      return
    }

    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) throw new Error('Canvas unavailable')
        ctx.drawImage(img, 0, 0, w, h)
        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
        const dataUrl = canvas.toDataURL(mimeType, 0.85)
        resolve({ mimeType, data: dataUrl.split(',')[1], name: file.name })
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Could not read image'))
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read that image.'))
    }
    img.src = url
  })
}

/** Turn a stored image back into a renderable data URL. */
export function imageToDataUrl(image: MessageImage): string {
  return `data:${image.mimeType};base64,${image.data}`
}
