import { applyCommand, commandNames } from '../lib/simulation'
import type { Appliance, ApplianceId, CommandName, SignalPoint } from '../types'

export interface EegSignalSource {
  readWindow(phase: number): SignalPoint[]
}

export interface IntentClassifier {
  classify(): CommandName
}

export interface ApplianceController {
  apply(appliances: Appliance[], command: CommandName): Appliance[]
  toggle(appliances: Appliance[], id: ApplianceId): Appliance[]
}

class SimulatedEegSource implements EegSignalSource {
  readWindow(phase: number): SignalPoint[] {
    return Array.from({ length: 64 }, (_, index) => {
      const time = index - 63
      const value = Math.sin((index + phase) * 0.39) * 0.42
        + Math.sin((index + phase) * 0.12) * 0.2
        + Math.sin((index + phase) * 0.91) * 0.12
        + (Math.random() - 0.5) * 0.12
      return { time: String(time), value: Number(value.toFixed(3)) }
    })
  }
}

class DemoIntentClassifier implements IntentClassifier {
  classify(): CommandName {
    return commandNames[Math.floor(Math.random() * commandNames.length)]
  }
}

class LocalApplianceController implements ApplianceController {
  apply(appliances: Appliance[], command: CommandName): Appliance[] {
    return applyCommand(appliances, command)
  }

  toggle(appliances: Appliance[], id: ApplianceId): Appliance[] {
    return appliances.map((appliance) => appliance.id === id
      ? { ...appliance, isOn: !appliance.isOn }
      : appliance)
  }
}

export const simulationAdapters = {
  eeg: new SimulatedEegSource(),
  classifier: new DemoIntentClassifier(),
  appliances: new LocalApplianceController(),
}
