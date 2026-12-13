import type { Appliance, ApplianceId, CommandName, CommandRecord } from '../types'

export const initialAppliances: Appliance[] = [
  { id: 'light', name: 'Living room light', room: 'Living room', isOn: true, power: '9 W' },
  { id: 'fan', name: 'Ceiling fan', room: 'Bedroom', isOn: false, power: '—' },
  { id: 'television', name: 'Television', room: 'Living room', isOn: false, power: '—' },
  { id: 'door', name: 'Smart door lock', room: 'Entryway', isOn: true, power: 'Standby' },
]

export const commandRecipes: Record<CommandName, { action: string; appliance: ApplianceId; value: boolean | 'toggle' }> = {
  Focus: { action: 'Turn on living room light', appliance: 'light', value: true },
  Relax: { action: 'Turn off living room light', appliance: 'light', value: false },
  Attention: { action: 'Turn on ceiling fan', appliance: 'fan', value: true },
  Blink: { action: 'Toggle television', appliance: 'television', value: 'toggle' },
  'Double Blink': { action: 'Toggle front door lock', appliance: 'door', value: 'toggle' },
}

export const commandNames: CommandName[] = ['Focus', 'Relax', 'Attention', 'Blink', 'Double Blink']

export function applyCommand(appliances: Appliance[], command: CommandName): Appliance[] {
  const recipe = commandRecipes[command]
  return appliances.map((appliance) => appliance.id === recipe.appliance
    ? { ...appliance, isOn: recipe.value === 'toggle' ? !appliance.isOn : recipe.value }
    : appliance)
}

export function createCommand(command: CommandName): CommandRecord {
  return {
    id: Date.now() + Math.random(),
    command,
    action: commandRecipes[command].action,
    confidence: Math.round(86 + Math.random() * 12),
    time: new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()),
  }
}
