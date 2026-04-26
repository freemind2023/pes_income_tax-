export interface TaxResult {
  income: number
  standard_deduction: number
  taxable_income_after_sd: number
  slab_tax: number
  surcharge: number
  rebate_87a: number
  tax_before_cess: number
  cess: number
  total_tax: number
  slab_breakdown: SlabBreakdown[]
}

export interface SlabBreakdown {
  from: number
  to: number | null
  rate: number
  tax: number
}

export interface HRAExemptionResult {
  actual_hra: number
  rent_minus_10pct_basic: number
  metro_50pct_basic: number
  nonmetro_40pct_basic: number
  exemption: number
}

// ─── Old Regime Slabs (FY 2024-25) ──────────────────────────────────────────

function getOldRegimeSlabs(age: number) {
  if (age >= 80) {
    return [
      { from: 0, to: 500000, rate: 0 },
      { from: 500000, to: 1000000, rate: 0.20 },
      { from: 1000000, to: null, rate: 0.30 },
    ]
  }
  if (age >= 60) {
    return [
      { from: 0, to: 300000, rate: 0 },
      { from: 300000, to: 500000, rate: 0.05 },
      { from: 500000, to: 1000000, rate: 0.20 },
      { from: 1000000, to: null, rate: 0.30 },
    ]
  }
  return [
    { from: 0, to: 250000, rate: 0 },
    { from: 250000, to: 500000, rate: 0.05 },
    { from: 500000, to: 1000000, rate: 0.20 },
    { from: 1000000, to: null, rate: 0.30 },
  ]
}

// ─── New Regime Slabs (FY 2024-25) ──────────────────────────────────────────

const NEW_REGIME_SLABS = [
  { from: 0, to: 300000, rate: 0 },
  { from: 300000, to: 700000, rate: 0.05 },
  { from: 700000, to: 1000000, rate: 0.10 },
  { from: 1000000, to: 1200000, rate: 0.15 },
  { from: 1200000, to: 1500000, rate: 0.20 },
  { from: 1500000, to: null, rate: 0.30 },
]

// ─── Core Slab Tax Calculator ────────────────────────────────────────────────

function computeSlabTax(income: number, slabs: typeof NEW_REGIME_SLABS): { tax: number; breakdown: SlabBreakdown[] } {
  let tax = 0
  const breakdown: SlabBreakdown[] = []

  for (const slab of slabs) {
    if (income <= slab.from) break
    const taxableInSlab = slab.to !== null
      ? Math.min(income, slab.to) - slab.from
      : income - slab.from
    const slabTax = taxableInSlab * slab.rate
    tax += slabTax
    if (taxableInSlab > 0) {
      breakdown.push({ from: slab.from, to: slab.to, rate: slab.rate * 100, tax: slabTax })
    }
  }

  return { tax, breakdown }
}

// ─── Surcharge ────────────────────────────────────────────────────────────────

function computeSurcharge(income: number, baseTax: number): number {
  if (income > 50000000) return baseTax * 0.37
  if (income > 20000000) return baseTax * 0.25
  if (income > 10000000) return baseTax * 0.15
  if (income > 5000000) return baseTax * 0.10
  return 0
}

// ─── Rebate 87A ───────────────────────────────────────────────────────────────

export function computeRebate87A(taxableIncome: number, taxBeforeRebate: number, isNewRegime = false): number {
  const limit = isNewRegime ? 700000 : 500000
  if (taxableIncome <= limit) {
    return Math.min(taxBeforeRebate, isNewRegime ? 25000 : 12500)
  }
  return 0
}

// ─── Health & Education Cess ─────────────────────────────────────────────────

export function applyHealthCess(taxAfterRebate: number): number {
  return Math.round(taxAfterRebate * 0.04)
}

// ─── Old Regime Tax ───────────────────────────────────────────────────────────

export function computeOldRegimeTax(taxableIncome: number, age: number): TaxResult {
  const standard_deduction = 50000
  const taxable_income_after_sd = Math.max(0, taxableIncome - standard_deduction)
  const slabs = getOldRegimeSlabs(age)
  const { tax: slab_tax, breakdown } = computeSlabTax(taxable_income_after_sd, slabs)
  const surcharge = computeSurcharge(taxable_income_after_sd, slab_tax)
  const taxWithSurcharge = slab_tax + surcharge
  const rebate_87a = computeRebate87A(taxable_income_after_sd, taxWithSurcharge, false)
  const tax_before_cess = Math.max(0, taxWithSurcharge - rebate_87a)
  const cess = applyHealthCess(tax_before_cess)

  return {
    income: taxableIncome,
    standard_deduction,
    taxable_income_after_sd,
    slab_tax: Math.round(slab_tax),
    surcharge: Math.round(surcharge),
    rebate_87a: Math.round(rebate_87a),
    tax_before_cess: Math.round(tax_before_cess),
    cess,
    total_tax: Math.round(tax_before_cess + cess),
    slab_breakdown: breakdown,
  }
}

// ─── New Regime Tax ───────────────────────────────────────────────────────────

export function computeNewRegimeTax(taxableIncome: number): TaxResult {
  const standard_deduction = 75000
  const taxable_income_after_sd = Math.max(0, taxableIncome - standard_deduction)
  const { tax: slab_tax, breakdown } = computeSlabTax(taxable_income_after_sd, NEW_REGIME_SLABS)
  const surcharge = computeSurcharge(taxable_income_after_sd, slab_tax)
  const taxWithSurcharge = slab_tax + surcharge
  const rebate_87a = computeRebate87A(taxable_income_after_sd, taxWithSurcharge, true)
  const tax_before_cess = Math.max(0, taxWithSurcharge - rebate_87a)
  const cess = applyHealthCess(tax_before_cess)

  return {
    income: taxableIncome,
    standard_deduction,
    taxable_income_after_sd,
    slab_tax: Math.round(slab_tax),
    surcharge: Math.round(surcharge),
    rebate_87a: Math.round(rebate_87a),
    tax_before_cess: Math.round(tax_before_cess),
    cess,
    total_tax: Math.round(tax_before_cess + cess),
    slab_breakdown: breakdown,
  }
}

// ─── HRA Exemption (Section 10(13A)) ─────────────────────────────────────────

export function computeHRAExemption(
  basic: number,
  hra: number,
  rentPaid: number,
  isMetro: boolean
): HRAExemptionResult {
  const actual_hra = hra
  const rent_minus_10pct_basic = Math.max(0, rentPaid - 0.1 * basic)
  const metro_50pct_basic = 0.5 * basic
  const nonmetro_40pct_basic = 0.4 * basic
  const cityLimit = isMetro ? metro_50pct_basic : nonmetro_40pct_basic
  const exemption = Math.min(actual_hra, rent_minus_10pct_basic, cityLimit)

  return { actual_hra, rent_minus_10pct_basic, metro_50pct_basic, nonmetro_40pct_basic, exemption }
}

// ─── Capital Gains ────────────────────────────────────────────────────────────

export function computeSTCG(gains: number, assetType: 'equity' | 'debt' | 'property' | 'other'): { tax: number; rate: number } {
  if (assetType === 'equity') return { tax: Math.round(gains * 0.15), rate: 15 }
  return { tax: 0, rate: 0 } // added to normal income
}

export function computeLTCG(
  gains: number,
  assetType: 'equity' | 'debt' | 'property' | 'other',
  indexation = false
): { tax: number; rate: number; exemptionLimit: number } {
  if (assetType === 'equity') {
    const exemptionLimit = 100000
    const taxableGains = Math.max(0, gains - exemptionLimit)
    return { tax: Math.round(taxableGains * 0.10), rate: 10, exemptionLimit }
  }
  if (indexation) {
    return { tax: Math.round(gains * 0.20), rate: 20, exemptionLimit: 0 }
  }
  return { tax: Math.round(gains * 0.125), rate: 12.5, exemptionLimit: 0 }
}

// ─── Full Tax Computation (for wizard step 5) ─────────────────────────────────

export function computeFullTax(params: {
  salaryIncome: number
  housePropertyIncome: number
  stcgEquity: number
  ltcgEquity: number
  otherIncome: number
  deductions: number
  tdsDeducted: number
  age: number
}) {
  const { salaryIncome, housePropertyIncome, otherIncome, deductions, tdsDeducted, age,
    stcgEquity, ltcgEquity } = params

  const stcg = computeSTCG(stcgEquity, 'equity')
  const ltcg = computeLTCG(ltcgEquity, 'equity')

  const gross_total_income = salaryIncome + Math.min(0, housePropertyIncome) + otherIncome
  const total_deductions = Math.min(deductions, 150000 + 50000 + 25000 + 25000 + 50000) // rough cap
  const taxable_income = Math.max(0, gross_total_income - total_deductions)

  const oldRegime = computeOldRegimeTax(taxable_income, age)
  const newRegime = computeNewRegimeTax(gross_total_income) // new regime uses gross (no chapter VIA)

  const oldTotal = oldRegime.total_tax + stcg.tax + ltcg.tax
  const newTotal = newRegime.total_tax + stcg.tax + ltcg.tax

  const recommended_regime = newTotal <= oldTotal ? 'new' : 'old'
  const chosen_tax = recommended_regime === 'new' ? newTotal : oldTotal

  return {
    gross_total_income,
    total_deductions,
    taxable_income,
    old_regime: oldRegime,
    new_regime: newRegime,
    stcg_tax: stcg.tax,
    ltcg_tax: ltcg.tax,
    recommended_regime,
    tds_deducted: tdsDeducted,
    net_payable: Math.max(0, chosen_tax - tdsDeducted),
    refund_due: Math.max(0, tdsDeducted - chosen_tax),
  }
}

// ─── Section 80C Max Limit ────────────────────────────────────────────────────

export const DEDUCTION_LIMITS = {
  SECTION_80C: 150000,
  SECTION_80D_SELF_BELOW_60: 25000,
  SECTION_80D_SELF_ABOVE_60: 50000,
  SECTION_80D_PARENTS_BELOW_60: 25000,
  SECTION_80D_PARENTS_ABOVE_60: 50000,
  SECTION_80E: Infinity,
  SECTION_80TTA: 10000,
  SECTION_80TTB: 50000,
  SECTION_80CCD_1B: 50000,
}
