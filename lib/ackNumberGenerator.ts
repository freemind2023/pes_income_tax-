// Generates a 15-digit acknowledgement number (fake, like real ITR-V)
export function generateAcknowledgementNumber(): string {
  const year = new Date().getFullYear().toString().slice(-2)
  const timestamp = Date.now().toString().slice(-8)
  const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0')
  return `${year}${timestamp}${random}`.slice(0, 15)
}

export function generateChallanNumber(): string {
  return Math.floor(Math.random() * 900000000 + 100000000).toString()
}
