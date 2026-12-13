export type ApplianceId = 'light' | 'fan' | 'television' | 'door'

export type Appliance = {
  id: ApplianceId
  name: string
  room: string
  isOn: boolean
  power: string
}

export type CommandName = 'Focus' | 'Relax' | 'Attention' | 'Blink' | 'Double Blink'

export type CommandRecord = {
  id: number
  command: CommandName
  action: string
  confidence: number
  time: string
}

export type SignalPoint = {
  time: string
  value: number
}
