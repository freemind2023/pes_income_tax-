'use client'

import { CheckCircle } from 'lucide-react'

const STEPS = [
  { id: 1, label: 'Personal Info' },
  { id: 2, label: 'ITR Form' },
  { id: 3, label: 'Income Details' },
  { id: 4, label: 'Deductions' },
  { id: 5, label: 'Tax Computation' },
  { id: 6, label: 'Tax Paid' },
  { id: 7, label: 'Bank Details' },
  { id: 8, label: 'Declaration' },
]

interface Props {
  currentStep: number
  onStepClick?: (step: number) => void
}

export function FormStepper({ currentStep, onStepClick }: Props) {
  return (
    <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 overflow-x-auto">
        <div className="flex items-center min-w-max">
          {STEPS.map((step, idx) => (
            <div key={step.id} className="flex items-center">
              <button
                onClick={() => onStepClick?.(step.id)}
                disabled={step.id > currentStep}
                className={`flex items-center gap-2 px-3 py-2 rounded transition-colors ${
                  step.id === currentStep
                    ? 'bg-[#003366] text-white'
                    : step.id < currentStep
                    ? 'text-green-700 hover:bg-green-50 cursor-pointer'
                    : 'text-gray-400 cursor-not-allowed'
                }`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 flex-shrink-0 ${
                  step.id === currentStep
                    ? 'border-white bg-white text-[#003366]'
                    : step.id < currentStep
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-gray-300'
                }`}>
                  {step.id < currentStep ? <CheckCircle size={14} /> : step.id}
                </div>
                <span className="text-xs font-medium whitespace-nowrap">{step.label}</span>
              </button>
              {idx < STEPS.length - 1 && (
                <div className={`h-px w-6 mx-1 ${step.id < currentStep ? 'bg-green-400' : 'bg-gray-300'}`} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
