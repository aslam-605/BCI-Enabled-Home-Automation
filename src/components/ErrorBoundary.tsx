import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return <main className="app-error" role="alert">
        <div className="app-error-mark">!</div>
        <h1>Something interrupted the simulation.</h1>
        <p>The prototype did not load correctly. Refresh the page to restart the local simulation.</p>
        <button onClick={() => window.location.reload()}>Refresh application</button>
      </main>
    }

    return this.props.children
  }
}
