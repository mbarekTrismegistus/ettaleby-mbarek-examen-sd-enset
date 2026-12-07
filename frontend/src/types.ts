export type PersonType = 'PHYSICAL' | 'LEGAL'
export type TransferType = 'NORMAL' | 'INSTANT'
export type TransferStatus = 'PENDING' | 'EXECUTED' | 'REJECTED' | 'CANCELED'

export type Beneficiary = {
  id: string
  name: string
  firstName: string
  rib: string
  personType: PersonType
}

export type Transfer = {
  id: string
  beneficiaryId: string
  sourceRib: string
  amount: number
  description: string
  date: string
  type: TransferType
  status: TransferStatus
}

export type NewBeneficiary = Omit<Beneficiary, 'id'>
export type NewTransfer = Pick<Transfer, 'beneficiaryId' | 'sourceRib' | 'amount' | 'description' | 'type'>
