export type UserRole = 'student' | 'mentor' | 'admin'
export type SubmissionStatus = 'pending' | 'in_progress' | 'submitted' | 'reviewed'
export type ITRType = 'ITR-1' | 'ITR-2' | 'ITR-3' | 'ITR-4'
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'
export type ResidentialStatus = 'resident' | 'nri' | 'rnor'

export interface Profile {
  id: string
  full_name: string
  pan_number: string
  date_of_birth: string
  phone: string
  role: UserRole
  batch_id: string | null
  avatar_url: string | null
  created_at: string
}

export interface Batch {
  id: string
  name: string
  mentor_id: string
  description: string | null
  created_at: string
}

export interface Assignment {
  id: string
  title: string
  description: string | null
  mentor_id: string
  batch_id: string
  due_date: string | null
  scenario_data: ScenarioData | null
  assessment_year: string
  difficulty: Difficulty
  max_score: number
  created_at: string
}

export interface ScenarioData {
  taxpayer_name: string
  age: number
  residential_status: ResidentialStatus
  salary_income?: SalaryIncome
  house_property?: HouseProperty[]
  capital_gains?: CapitalGain[]
  other_income?: OtherIncome
  deductions?: DeductionData
  tds_deducted?: number
  expected_itr_type?: ITRType
  scoring_rubric?: ScoringRubric
  hints?: string[]
}

export interface SalaryIncome {
  employer_name: string
  tan: string
  basic: number
  hra: number
  lta: number
  special_allowance: number
  other_allowance: number
  perquisites: number
  exempt_allowances: number
}

export interface HouseProperty {
  property_type: 'self_occupied' | 'let_out'
  annual_value: number
  municipal_taxes: number
  home_loan_interest: number
  pre_construction_interest: number
}

export interface CapitalGain {
  asset_type: 'equity' | 'debt' | 'property' | 'other'
  gain_type: 'stcg' | 'ltcg'
  amount: number
  with_indexation?: boolean
}

export interface OtherIncome {
  savings_interest: number
  fd_interest: number
  dividends: number
  family_pension: number
  gifts: number
}

export interface DeductionData {
  section_80c: number
  section_80d_self: number
  section_80d_parents: number
  section_80e: number
  section_80g: number
  section_80tta: number
  section_80ccd: number
}

export interface ScoringRubric {
  itr_form_correct: number
  gross_income_correct: number
  deductions_correct: number
  tax_computed_correct: number
  refund_payable_correct: number
}

export interface Submission {
  id: string
  assignment_id: string
  student_id: string
  status: SubmissionStatus
  form_data: ITRFormData | null
  tax_computed: TaxComputedResult | null
  score: number | null
  mentor_feedback: string | null
  submitted_at: string | null
  reviewed_at: string | null
  created_at: string
}

export interface ITRFormData {
  personal_info: PersonalInfo
  itr_type: ITRType
  salary_income?: SalaryIncome
  house_property?: HouseProperty[]
  capital_gains?: CapitalGain[]
  other_income?: OtherIncome
  deductions?: DeductionData
  tax_paid?: TaxPaidDetails
  bank_details?: BankDetails
  verification?: VerificationData
}

export interface PersonalInfo {
  full_name: string
  pan: string
  date_of_birth: string
  gender: 'male' | 'female' | 'other'
  aadhaar: string
  mobile: string
  email: string
  address_flat: string
  address_street: string
  address_city: string
  address_state: string
  address_pin: string
  address_country: string
  residential_status: ResidentialStatus
  filing_section: string
}

export interface TaxPaidDetails {
  advance_tax: number
  self_assessment_tax: number
  tds_salary: number
  tds_other: number
}

export interface BankDetails {
  account_number: string
  ifsc: string
  bank_name: string
  account_type: 'savings' | 'current'
  is_refund_account: boolean
}

export interface VerificationData {
  verified_by: 'taxpayer' | 'representative'
  verification_method: 'aadhaar_otp' | 'evc' | 'dsc'
  place: string
  date: string
}

export interface TaxComputedResult {
  gross_total_income: number
  total_deductions: number
  taxable_income: number
  old_regime: TaxRegimeResult
  new_regime: TaxRegimeResult
  recommended_regime: 'old' | 'new'
  tds_deducted: number
  net_payable: number
  refund_due: number
  acknowledgement_number?: string
}

export interface TaxRegimeResult {
  income: number
  standard_deduction: number
  taxable_income_after_sd: number
  slab_tax: number
  surcharge: number
  rebate_87a: number
  tax_before_cess: number
  cess: number
  total_tax: number
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  is_read: boolean
  created_at: string
}

export interface Form26ASEntry {
  deductor_name: string
  tan: string
  transaction_date: string
  amount: number
  tds_amount: number
  section: string
}
