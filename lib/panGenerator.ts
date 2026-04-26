const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const DIGITS = '0123456789'

function randomChar(chars: string) {
  return chars[Math.floor(Math.random() * chars.length)]
}

// PAN format: AAAAA9999A (5 letters, 4 digits, 1 letter)
export function generateFakePAN(): string {
  let pan = ''
  for (let i = 0; i < 5; i++) pan += randomChar(ALPHA)
  for (let i = 0; i < 4; i++) pan += randomChar(DIGITS)
  pan += randomChar(ALPHA)
  return pan
}

export function isValidPANFormat(pan: string): boolean {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase())
}

export function maskPAN(pan: string): string {
  return pan.slice(0, 2) + 'XXX' + pan.slice(5, 7) + 'XX' + pan.slice(9)
}
