'use client'

import { computeOldRegimeTax, computeNewRegimeTax } from '@/lib/taxEngine'

interface Props {
  grossIncome: number
  totalDeductions: number
  age: number
}

function fmt(n: number) {
  return `₹${n.toLocaleString('en-IN')}`
}

function pct(n: number) {
  return `${n}%`
}

export function TaxSummaryTable({ grossIncome, totalDeductions, age }: Props) {
  const taxableOld = Math.max(0, grossIncome - totalDeductions)
  const oldResult = computeOldRegimeTax(taxableOld, age)
  const newResult = computeNewRegimeTax(grossIncome) // new regime: no chapter VIA deductions

  const oldBetter = oldResult.total_tax < newResult.total_tax
  const savings = Math.abs(oldResult.total_tax - newResult.total_tax)

  return (
    <div className="space-y-6">
      {/* Regime comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RegimeCard
          title="Old Regime"
          result={oldResult}
          taxableIncome={taxableOld}
          isRecommended={oldBetter}
          note="Allows Chapter VI-A deductions (80C, 80D etc.)"
        />
        <RegimeCard
          title="New Regime"
          result={newResult}
          taxableIncome={grossIncome - newResult.standard_deduction}
          isRecommended={!oldBetter}
          note="Standard deduction ₹75,000 only. No other deductions."
        />
      </div>

      {/* Savings banner */}
      <div className={`p-4 rounded-lg border-2 ${oldBetter ? 'bg-green-50 border-green-300' : 'bg-blue-50 border-blue-300'}`}>
        <p className="font-semibold text-gray-800">
          💡 Recommendation: <span className={oldBetter ? 'text-green-700' : 'text-blue-700'}>
            {oldBetter ? 'Old Regime' : 'New Regime'}
          </span> saves you <strong>{fmt(savings)}</strong> in tax.
        </p>
      </div>

      {/* Old regime slab breakdown */}
      <div className="bg-white border rounded-lg overflow-hidden">
        <div className="bg-[#003366] text-white px-4 py-2 text-sm font-medium">
          Old Regime — Slab-wise Tax Calculation (Taxable Income: {fmt(taxableOld)})
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-xs">
              <th className="text-left px-4 py-2">Income Slab</th>
              <th className="text-right px-4 py-2">Rate</th>
              <th className="text-right px-4 py-2">Tax</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {oldResult.slab_breakdown.map((s, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-gray-700">
                  {fmt(s.from)} – {s.to ? fmt(s.to) : 'Above'}
                </td>
                <td className="px-4 py-2 text-right">{pct(s.rate)}</td>
                <td className="px-4 py-2 text-right font-medium">{fmt(s.tax)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50 font-bold text-sm">
              <td className="px-4 py-2" colSpan={2}>Total Slab Tax</td>
              <td className="px-4 py-2 text-right">{fmt(oldResult.slab_tax)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

function RegimeCard({ title, result, taxableIncome, isRecommended, note }: {
  title: string
  result: ReturnType<typeof computeOldRegimeTax>
  taxableIncome: number
  isRecommended: boolean
  note: string
}) {
  const rows = [
    { label: 'Gross Income', value: fmt(result.income) },
    { label: 'Standard Deduction', value: `-${fmt(result.standard_deduction)}` },
    { label: 'Taxable Income', value: fmt(result.taxable_income_after_sd), bold: true },
    { label: 'Tax on Slab', value: fmt(result.slab_tax) },
    { label: 'Surcharge', value: fmt(result.surcharge) },
    { label: 'Rebate u/s 87A', value: `-${fmt(result.rebate_87a)}`, color: 'text-green-600' },
    { label: 'Tax Before Cess', value: fmt(result.tax_before_cess) },
    { label: 'Health & Edu. Cess (4%)', value: fmt(result.cess) },
    { label: 'Total Tax Payable', value: fmt(result.total_tax), bold: true, color: 'text-[#003366]' },
  ]

  return (
    <div className={`rounded-lg border-2 overflow-hidden ${isRecommended ? 'border-green-400' : 'border-gray-200'}`}>
      <div className={`px-4 py-2 flex items-center justify-between ${isRecommended ? 'bg-green-600' : 'bg-gray-600'} text-white`}>
        <span className="font-bold">{title}</span>
        {isRecommended && <span className="text-xs bg-white text-green-700 px-2 py-0.5 rounded-full font-semibold">✓ RECOMMENDED</span>}
      </div>
      <div className="p-2">
        <p className="text-xs text-gray-500 italic mb-2 px-2">{note}</p>
        <table className="w-full text-sm">
          <tbody className="divide-y">
            {rows.map((r, i) => (
              <tr key={i} className={r.bold ? 'bg-gray-50' : 'hover:bg-gray-50'}>
                <td className="px-3 py-1.5 text-gray-600 text-xs">{r.label}</td>
                <td className={`px-3 py-1.5 text-right text-xs ${r.color || ''} ${r.bold ? 'font-bold' : ''}`}>{r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
