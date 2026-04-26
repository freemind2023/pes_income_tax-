interface PANCardProps {
  pan: string
  name: string
  dob: string
}

export function PANCard({ pan, name, dob }: PANCardProps) {
  return (
    <div className="bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-300 rounded-lg p-4 w-72 shadow-md font-sans">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Income Tax Department</div>
        <div className="bg-[#003366] text-white text-xs px-2 py-0.5 rounded">Govt. of India</div>
      </div>
      <div className="bg-[#FF6600] h-0.5 w-full mb-3" />
      <div className="text-center mb-2">
        <div className="text-2xl font-bold tracking-widest text-[#003366]">{pan}</div>
        <div className="text-xs text-gray-500 mt-0.5">Permanent Account Number</div>
      </div>
      <div className="mt-3 space-y-1">
        <div>
          <div className="text-xs text-gray-500">Name</div>
          <div className="text-sm font-semibold text-gray-800 uppercase">{name}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500">Date of Birth</div>
          <div className="text-sm font-semibold text-gray-800">{dob}</div>
        </div>
      </div>
      <div className="mt-3 text-xs text-gray-400 italic text-center">
        ⚠ Simulation Only — Not a Real PAN Card
      </div>
    </div>
  )
}
