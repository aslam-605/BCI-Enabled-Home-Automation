import { useCallback, useEffect, useRef, useState } from 'react'
import { createCommand, initialAppliances } from '../lib/simulation'
import { simulationAdapters } from '../services/simulationService'
import type { Appliance, CommandName, CommandRecord, SignalPoint } from '../types'

export function useBciSimulation() {
  const [isRunning, setIsRunning] = useState(true)
  const [isReady, setIsReady] = useState(false)
  const phase = useRef(0)
  const [signal, setSignal] = useState<SignalPoint[]>(() => simulationAdapters.eeg.readWindow(0))
  const [appliances, setAppliances] = useState<Appliance[]>(initialAppliances)
  const [history, setHistory] = useState<CommandRecord[]>([])
  const [latestCommand, setLatestCommand] = useState<CommandRecord | null>(null)

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsReady(true), 650)
    return () => window.clearTimeout(timeout)
  }, [])

  useEffect(() => {
    if (!isRunning || !isReady) return
    const interval = window.setInterval(() => {
      phase.current += 1
      setSignal(simulationAdapters.eeg.readWindow(phase.current * 2))
    }, 350)
    return () => window.clearInterval(interval)
  }, [isRunning, isReady])

  const recognizeCommand = useCallback((command?: CommandName) => {
    const recognized = command ?? simulationAdapters.classifier.classify()
    const record = createCommand(recognized)
    setAppliances((current) => simulationAdapters.appliances.apply(current, recognized))
    setLatestCommand(record)
    setHistory((current) => [record, ...current].slice(0, 6))
    return record
  }, [])

  useEffect(() => {
    if (!isRunning || !isReady) return
    const interval = window.setInterval(() => recognizeCommand(), 7200)
    return () => window.clearInterval(interval)
  }, [isRunning, isReady, recognizeCommand])

  const toggleAppliance = useCallback((id: Appliance['id']) => {
    setAppliances((current) => simulationAdapters.appliances.toggle(current, id))
  }, [])

  const reset = useCallback(() => {
    setIsRunning(true)
    setSignal(simulationAdapters.eeg.readWindow(0))
    phase.current = 0
    setAppliances(initialAppliances)
    setHistory([])
    setLatestCommand(null)
  }, [])

  return { isRunning, setIsRunning, isReady, signal, appliances, history, latestCommand, recognizeCommand, toggleAppliance, reset }
}
