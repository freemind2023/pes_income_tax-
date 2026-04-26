'use client'

import { useState, useMemo } from 'react'
import { PortalHeader } from '@/components/portal/Header'
import { PortalFooter } from '@/components/portal/Footer'
import { computeOldRegimeTax, computeNewRegimeTax, DEDUCTION_LIMITS } from '@/lib/taxEngine'

function fmt(n: number) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

export default function TaxCalculatorPage() {
  const [income, setIncome] = useState(800000)
  const [age, setAge] = useState(30)
  const [deductions80c, setDeductions80c] = useState(150000)
  const [deductions80d, setDeductions80d] = useState(25000)
  const [deductionsOther, setDeductionsOther] = useState(0)

  const totalDeductions = Math.min(deductions80c, DEDUCTION_LIMITS.SECTION_80C) +
    Math.min(deductions80d, DEDUCTION_LIMITS.SECTION_80D_SELF_BELOW_60) + deductionsOther

  const oldResult = useMemo(() => computeOldRegimeTax(Math.max(0, income - totalDeductions), age), [income, totalDeductions, age])
  const newResult = useMemo(() => computeNewRegimeTax(income), [income])
  const savings = Math.abs(oldResult.total_tax - newResult.total_tax)
  const recommended = oldResult.total_tax <= newResult.total_tax ? 'old' : 'new'

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <PortalHeader />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-[#003366]">Tax Calculator</h1>
          <p className="text-gray-500 mt-1">FY 2024-25 (AY 2025-26) — Old vs New Regime Comparison</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Input panel */}
          <div className="bg-white rounded-lg border shadow-sm p-5 space-y-5">
            <h2 className="font-bold text-[#003366] text-lg">Your Income Details</h2>

            <SliderField
              label="Annual Income (₹)"
              value={income}
              min={100000}
              max={5000000}
              step={50000}
              onChange={setIncome}
              display={fmt(income)}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age Category</label>
              <select value={age} onChange={e => setAge(parseInt(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded text-sm">
                <option value={30}>Below 60 years</option>
                <option value={65}>60–80 years (Senior Citizen)</option>
                <option value={85}>Above 80 years (Super Senior)</option>
              </select>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold text-gray-700 mb-3 text-sm">Deductions (Old Regime Only)</h3>
              <SliderField
                label="Section 80C (LIC, PPF, ELSS)"
                value={deductions80c}
                min={0}
                max={150000}
                step={10000}
                onChange={setDeductions80c}
                display={fmt(deductions80c)}
                limit={`Max: ${fmt(DEDUCTION_LIMITS.SECTION_80C)}`}
              />
              <SliderField
                label="Section 80D (Health Insurance)"
                value={deductions80d}
                min={0}
                max={50000}
                step={5000}
                onChange={setDeductions80d}
                display={fmt(deductions80d)}
              />
              <SliderField
                label="Other Deductions (80E, 80G, etc.)"
                value={deductionsOther}
                min={0}
                max={200000}
                step={10000}
                onChange={setDeductionsOther}
                display={fmt(deductionsOther)}
              />
            </div>

            <div className="bg-blue-50 rounded p-3 text-sm">
              <div className="flex justify-between"><span>Total Deductions</span><strong>{fmt(totalDeductions)}</strong></div>
              <div className="flex justify-between mt-1"><span>Taxable Income (Old)</span><strong>{fmt(Math.max(0, income - totalDeductions - 50000))}</strong></div>
              <div className="flex justify-between mt-1"><span>Taxable Income (New)</span><strong>{fmt(Math.max(0, income - 75000))}</strong></div>
            </div>
          </div>

          {/* Results panel */}
          <div className="space-y-4">
            {/* Recommendation */}
            <div className={`rounded-lg p-4 border-2 ${recommended === 'new' ? 'bg-blue-50 border-blue-400' : 'bg-green-50 border-green-400'}`}>
              <p className="font-bold text-lg">
                💡 {recommended === 'new' ? 'New Regime' : 'Old Regime'} is Better
              </p>
              <p className="text-sm text-gray-600 mt-1">
                You save <strong>{fmt(savings)}</strong> per year by choosing {recommended === 'new' ? 'New' : 'Old'} Regime.
              </p>
            </div>

            {/* Side by side */}
            <div className="grid grid-cols-2 gap-3">
              <RegimeResult
                title="Old Regime"
                result={oldResult}
                isRecommended={recommended === 'old'}
                color="green"
              />
              <RegimeResult
                title="New Regime"
                result={newResult}
                isRecommended={recommended === 'new'}
                color="blue"
              />
            </div>

            {/* Slab breakdown */}
            <div className="bg-white rounded-lg border shadow-sm p-4">
              <h3 className="font-semibold text-gray-700 mb-3 text-sm">
                {recommended === 'new' ? 'New' : 'Old'} Regime Slab Breakdown
              </h3>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-500 border-b">
                    <th className="text-left py-1">Slab</th>
                    <th className="text-right py-1">Rate</th>
                    <th className="text-right py-1">Tax</th>
                  </tr>
                </thead>
                <tbody>
                  {(recommended === 'new' ? newResult : oldResult).slab_breakdown.map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-1">{fmt(s.from)} – {s.to ? fmt(s.to) : 'Above'}</td>
                      <td className="py-1 text-right">{s.rate}%</td>
                      <td className="py-1 text-right font-medium">{fmt(s.tax)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 bg-[#003366] rounded-lg p-5 text-white text-center">
          <h3 className="text-lg font-bold mb-2">Practice Filing ITR on Our Simulation Portal</h3>
          <p className="text-blue-200 text-sm mb-4">Join as a student to file practice returns with guidance from mentors</p>
          <a href="/auth/register" className="bg-[#FF6600] hover:bg-orange-500 px-6 py-2.5 rounded font-medium transition-colors inline-block">
            Register Now →
          </a>
        </div>
      </main>
      <PortalFooter />
    </div>
  )
}

function SliderField({ label, value, min, max, step, onChange, display, limit }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; display: string; limit?: string
}) {
  return (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <div className="text-right">
          <span className="text-sm font-bold text-[#003366]">{display}</span>
          {limit && <div className="text-xs text-gray-400">{limit}</div>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#003366]"
      />
      <div className="flex justify-between text-xs text-gray-400 mt-0.5">
        <span>{fmt(min)}</span>
        <span>{fmt(max)}</span>
      </div>
    </div>
  )
}

function RegimeResult({ title, result, isRecommended, color }: {
  title: string
  result: ReturnType<typeof computeOldRegimeTax>
  isRecommended: boolean
  color: 'green' | 'blue'
}) {
  const colorCls = color === 'green'
    ? 'bg-green-600 text-white'
    : 'bg-blue-600 text-white'

  const rows = [
    { label: 'Slab Tax', value: fmt(result.slab_tax) },
    { label: 'Surcharge', value: fmt(result.surcharge) },
    { label: 'Rebate 87A', value: `-${fmt(result.rebate_87a)}` },
    { label: 'Cess (4%)', value: fmt(result.cess) },
    { label: 'Total Tax', value: fmt(result.total_tax), bold: true },
  ]

  return (
    <div className={`rounded-lg border-2 overflow-hidden ${isRecommended ? `border-${color}-400` : 'border-gray-200'}`}>
      <div className={`${colorCls} px-3 py-2 text-xs font-bold flex justify-between`}>
        <span>{title}</span>
        {isRecommended && <span>✓ Best</span>}
      </div>
      <div className="p-3 space-y-1">
        {rows.map(r => (
          <div key={r.label} className="flex justify-between text-xs">
            <span className="text-gray-600">{r.label}</span>
            <span className={r.bold ? 'font-bold text-[#003366]' : ''}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
