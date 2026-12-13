import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity, ArrowDown, ArrowRight, ArrowUpRight, BrainCircuit, Cable, Check, ChevronDown,
  CircleAlert, Code2, Cpu, DoorClosed, Github, Lightbulb, Menu, Pause, Play, Radio,
  RotateCcw, ShieldCheck, Sparkles, Tv, Waves, X, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { useBciSimulation } from './hooks/useBciSimulation'
import { commandNames, commandRecipes } from './lib/simulation'
import type { Appliance } from './types'

const navigation = [
  { label: 'Overview', id: 'overview', icon: Activity },
  { label: 'Live monitor', id: 'monitor', icon: Waves },
  { label: 'Appliances', id: 'appliances', icon: Lightbulb },
  { label: 'Architecture', id: 'architecture', icon: Cable },
  { label: 'About project', id: 'about', icon: BrainCircuit },
]

const bands = [
  { name: 'Delta', range: '0.5–4 Hz', value: 16, color: '#818cf8' },
  { name: 'Theta', range: '4–8 Hz', value: 34, color: '#b58aff' },
  { name: 'Alpha', range: '8–13 Hz', value: 68, color: '#55d6c2' },
  { name: 'Beta', range: '13–30 Hz', value: 48, color: '#64a9ff' },
  { name: 'Gamma', range: '30+ Hz', value: 23, color: '#f5ae69' },
]

const architectureSteps = [
  { title: 'EEG headset', detail: 'Electrode signal capture', icon: BrainCircuit, color: 'violet' },
  { title: 'Signal acquisition', detail: 'Sampling & digitization', icon: Radio, color: 'blue' },
  { title: 'Noise filtering', detail: 'Artifact reduction', icon: Waves, color: 'cyan' },
  { title: 'Preprocessing', detail: 'Window & normalize', icon: SlidersIcon, color: 'mint' },
  { title: 'Feature extraction', detail: 'Band power features', icon: Activity, color: 'violet' },
  { title: 'ML classification', detail: 'Intent prediction', icon: Sparkles, color: 'blue' },
  { title: 'Command processing', detail: 'Map intent to action', icon: Code2, color: 'cyan' },
  { title: 'ESP32 / Arduino', detail: 'Controller interface', icon: Cpu, color: 'mint' },
  { title: 'Relay module', detail: 'Isolated switching', icon: Zap, color: 'amber' },
  { title: 'Home appliances', detail: 'Lights, fan & more', icon: Lightbulb, color: 'rose' },
]

function ApplianceIcon({ id, size = 21 }: { id: Appliance['id']; size?: number }) {
  if (id === 'fan') return <span className="fan-symbol" aria-hidden="true">✣</span>
  if (id === 'television') return <Tv size={size} />
  if (id === 'door') return <DoorClosed size={size} />
  return <Lightbulb size={size} />
}

function Brand() {
  return <a className="brand" href="#overview" aria-label="NeuroHome home">
    <span className="brand-mark"><BrainCircuit size={20} strokeWidth={1.8} /></span>
    <span>neuro<span className="brand-light">home</span><small>BCI · SMART LIVING</small></span>
  </a>
}

function SignalChart({ data }: { data: { time: string; value: number }[] }) {
  return <div className="signal-chart" aria-label="Simulated EEG signal waveform">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 4, left: -28, bottom: 0 }}>
        <defs>
          <linearGradient id="signalFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#61c9f3" stopOpacity={0.22} />
            <stop offset="95%" stopColor="#61c9f3" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#202832" strokeDasharray="3 7" vertical={false} />
        <XAxis dataKey="time" tick={false} axisLine={false} tickLine={false} />
        <YAxis domain={[-1, 1]} ticks={[-1, 0, 1]} tick={{ fill: '#596671', fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#121922', border: '1px solid #293541', borderRadius: 10, fontSize: 11 }}
          labelStyle={{ color: '#82919f' }}
          formatter={(value) => [`${Number(value).toFixed(3)} μV`, 'Amplitude']}
          labelFormatter={() => 'Latest sample'}
        />
        <Area type="monotone" dataKey="value" stroke="#61c9f3" strokeWidth={1.8} fill="url(#signalFill)" isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
}

function ApplianceCard({ appliance, onToggle, index }: {
  appliance: Appliance
  onToggle: () => void
  index: number
}) {
  const controlAction = appliance.id === 'door'
    ? appliance.isOn ? 'Unlock' : 'Lock'
    : appliance.isOn ? 'Turn off' : 'Turn on'

  return <motion.article className={`appliance-card ${appliance.isOn ? 'appliance-on' : ''}`} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}>
    <div className="appliance-top">
      <span className={`appliance-icon ${appliance.isOn ? 'icon-active' : ''}`}><ApplianceIcon id={appliance.id} /></span>
      <button className={`toggle ${appliance.isOn ? 'toggle-on' : ''}`} onClick={onToggle} role="switch" aria-checked={appliance.isOn} aria-label={`${controlAction} ${appliance.name}`}>
        <span />
      </button>
    </div>
    <div className="appliance-name">{appliance.name}</div>
    <div className="appliance-room">{appliance.room}</div>
    <div className="appliance-bottom">
      <span className={`state-dot ${appliance.isOn ? 'is-on' : ''}`} /> {appliance.id === 'door' ? (appliance.isOn ? 'LOCKED' : 'UNLOCKED') : appliance.isOn ? 'ON' : 'OFF'}
      <span className="power-value">{appliance.power}</span>
    </div>
    <div className="appliance-control-tag"><BrainCircuit size={11} /> BCI mapping active <span>SIM</span></div>
  </motion.article>
}

function App() {
  const { isRunning, setIsRunning, isReady, signal, appliances, history, latestCommand, recognizeCommand, toggleAppliance, reset } = useBciSimulation()
  const [activeNav, setActiveNav] = useState('overview')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const jumpTo = (id: string) => {
    setActiveNav(id)
    setMobileNavOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-head"><Brand /><button className="icon-button mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation"><X size={18} /></button></div>
      <div className="workspace-label">PROJECT WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ label, id, icon: Icon }) => <button key={id} onClick={() => jumpTo(id)} className={`nav-item ${activeNav === id ? 'nav-active' : ''}`}>
          <Icon size={17} strokeWidth={1.7} /><span>{label}</span>{id === 'monitor' && <span className="nav-live-dot" />}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="prototype-note"><span className="tiny-orbit"><Sparkles size={14} /></span><div><strong>Prototype mode</strong><small>No hardware connected</small></div></div>
        <div className="profile"><div className="avatar">MA</div><div><strong>Muhammed Aslam</strong><small>Developer / Project Designer</small></div></div>
      </div>
    </aside>

    {mobileNavOpen && <button className="mobile-backdrop" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation overlay" />}

    <main className="main-content">
      <header className="topbar">
        <button className="icon-button mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
        <div className="breadcrumb">Workspace <span>/</span> <strong>BCI Home Automation</strong></div>
        <div className="topbar-right">
          <span className="simulation-pill"><span /> SIMULATION</span>
          <span className="topbar-separator" />
          <div className="system-live"><i className={isReady && isRunning ? 'status-dot online' : 'status-dot'} />{isReady && isRunning ? 'System online' : isReady ? 'System paused' : 'Initializing'}</div>
        </div>
      </header>

      <div className="page-wrap">
        <section id="overview" className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> FINAL-YEAR ENGINEERING PROJECT</div>
            <h1>Think. Detect.<br /><span>Control. Automate.</span></h1>
            <p className="hero-description">A brain-computer interface concept for hands-free home control. Explore how EEG signals could become meaningful actions — from brainwave to light switch.</p>
            <div className="hero-actions">
              <button className="button button-primary" onClick={() => jumpTo('monitor')}>Explore dashboard <ArrowRight size={16} /></button>
              <button className="button button-quiet" onClick={() => jumpTo('architecture')}><Cable size={16} /> View architecture</button>
            </div>
            <div className="hero-footnote"><ShieldCheck size={14} /><span>Interactive simulation · No EEG hardware connected</span></div>
            <div className="project-tags"><span>IoT</span><span>AI / ML</span><span>BCI</span><span>FINAL YEAR PROJECT</span></div>
          </div>
          <div className="brain-visual" aria-label="Decorative neural network illustration">
            <div className="brain-orbit orbit-one" /><div className="brain-orbit orbit-two" /><div className="brain-orbit orbit-three" />
            <div className="brain-core"><BrainCircuit size={94} strokeWidth={0.8} /></div>
            <span className="neural-node node-a" /><span className="neural-node node-b" /><span className="neural-node node-c" /><span className="neural-node node-d" /><span className="neural-node node-e" />
            <div className="visual-tag tag-signal"><Activity size={13} /> NEURAL SIGNAL <i /></div>
            <div className="visual-tag tag-frequency"><span>α</span> 10.2 Hz</div>
            <div className="visual-caption">NEURAL INTERFACE <span>01 — 09</span></div>
          </div>
        </section>

        <section className="metrics-row" aria-label="System summary">
          <div className="metric-card"><span className="metric-icon blue"><Radio size={17} /></span><div><span className="metric-label">EEG connection</span><strong>{isRunning ? 'Simulated' : 'Paused'}</strong></div><span className="metric-tag">LOCAL</span></div>
          <div className="metric-card"><span className="metric-icon mint"><Activity size={17} /></span><div><span className="metric-label">Signal quality</span><strong>{isRunning ? 'Good' : 'Standby'}</strong></div><span className="quality-bars"><i /><i /><i /><i /><i /></span></div>
          <div className="metric-card"><span className="metric-icon violet"><BrainCircuit size={17} /></span><div><span className="metric-label">Classifier</span><strong>Demo model</strong></div><span className="metric-tag tag-ready">READY</span></div>
          <div className="metric-card"><span className="metric-icon amber"><Cpu size={17} /></span><div><span className="metric-label">Controller</span><strong>Not connected</strong></div><span className="metric-tag">MOCK</span></div>
        </section>

        <section id="monitor" className="section-block">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> LIVE BCI DASHBOARD</div><h2>Signal & intent monitor</h2><p>Illustrative EEG data generated in your browser. Not a medical or diagnostic measurement.</p></div>
            <div className="monitor-actions">
              <button className="button button-outline" onClick={() => setIsRunning(!isRunning)}>{isRunning ? <Pause size={15} /> : <Play size={15} />}{isRunning ? 'Stop simulation' : 'Start simulation'}</button>
              <button className="button button-outline reset-button" onClick={reset}><RotateCcw size={15} /><span>Reset</span></button>
            </div>
          </div>
          <div className="monitor-grid">
            <article className="panel signal-panel">
              <div className="panel-heading"><div><div className="panel-title">EEG waveform <span className="sim-mini">SIMULATED</span></div><div className="panel-subtitle">Channel Fp1 · Sample signal · Arbitrary amplitude</div></div><div className="signal-legend"><span /> EEG</div></div>
              {!isReady ? <div className="chart-state"><span className="spinner" />Preparing signal stream…</div> : !isRunning ? <div className="chart-state paused-state"><Pause size={17} /> Signal paused — resume to continue</div> : <SignalChart data={signal} />}
              <div className="chart-axis"><span>−63 samples</span><span>TIME DOMAIN <i>·</i> LIVE</span><span>NOW</span></div>
            </article>
            <article className="panel bands-panel">
              <div className="panel-heading"><div><div className="panel-title">Frequency bands</div><div className="panel-subtitle">Illustrative relative power</div></div><span className="band-unit">%</span></div>
              <div className="bands-list">{bands.map((band) => <div className="band-row" key={band.name}>
                <div className="band-info"><strong>{band.name}</strong><span>{band.range}</span></div><div className="band-track"><span style={{ width: `${band.value}%`, background: band.color }} /></div><span className="band-value">{band.value}</span>
              </div>)}</div>
              <div className="band-note"><CircleAlert size={13} /> Illustrative values only</div>
            </article>
          </div>
        </section>

        <section className="command-section">
          <div className="section-heading compact-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> INTENT CLASSIFICATION</div><h2>Brain command recognition</h2></div>
            <button className="button button-primary button-small" onClick={() => recognizeCommand()}><Sparkles size={15} /> Simulate command</button>
          </div>
          <div className="command-grid">
            <article className="panel recognition-panel">
              <div className="recognition-top"><div className="recognition-orb"><BrainCircuit size={26} /></div><span className={`classification-status ${isRunning ? 'class-active' : ''}`}><i />{isRunning ? 'LISTENING' : 'PAUSED'}</span></div>
              <span className="metric-label">LATEST PREDICTION</span>
              {latestCommand ? <><div className="detected-command">{latestCommand.command}<span> detected</span></div><div className="command-action"><ArrowRight size={14} />{latestCommand.action}</div></> : <><div className="detected-command muted-command">Awaiting signal<span>…</span></div><div className="command-action">Run a sample to see a prediction</div></>}
              <div className="confidence-row"><span>Confidence estimate</span><strong>{latestCommand ? `${latestCommand.confidence}%` : '—'}</strong></div>
              <div className="confidence-track"><span style={{ width: `${latestCommand?.confidence ?? 0}%` }} /></div>
              <div className="confidence-disclaimer">Demo value for UI illustration only</div>
            </article>
            <article className="panel history-panel">
              <div className="panel-heading"><div><div className="panel-title">Command history</div><div className="panel-subtitle">Recent simulated classifications</div></div><span className="history-count">{history.length.toString().padStart(2, '0')} events</span></div>
              <div className="history-list">{history.length === 0 ? <div className="history-empty"><Waves size={19} /><span>No commands yet. Start the signal or run a sample.</span></div> : history.slice(0, 4).map((record) => <div className="history-row" key={record.id}>
                <span className="history-command-icon"><BrainCircuit size={14} /></span><div className="history-main"><strong>{record.command}</strong><span>{record.action}</span></div><span className="history-confidence">{record.confidence}%</span><time>{record.time}</time>
              </div>)}</div>
            </article>
          </div>
        </section>

        <section id="appliances" className="section-block appliance-section">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> CONNECTED HOME <span className="sim-mini">SIMULATED</span></div><h2>Appliance control</h2><p>Tap a switch for manual control, or try a simulated brain command.</p></div>
            <div className="appliance-summary"><span className="state-dot is-on" /> {appliances.filter((item) => item.isOn).length} of {appliances.length} active</div>
          </div>
          <div className="appliance-grid">{appliances.map((appliance, index) => <ApplianceCard key={appliance.id} appliance={appliance} onToggle={() => toggleAppliance(appliance.id)} index={index} />)}</div>
          <div className="mapping-panel panel">
            <div className="mapping-heading"><span className="mapping-spark"><Sparkles size={15} /></span><div><strong>Try a command</strong><span>Each sample applies its mapped action to the simulated room.</span></div></div>
            <div className="mapping-actions">{commandNames.map((command) => <button className="mapping-chip" key={command} onClick={() => recognizeCommand(command)}><span>{command}</span><ArrowRight size={12} /><small>{commandRecipes[command].action}</small></button>)}</div>
          </div>
        </section>

        <section className="section-block status-section">
          <div className="section-heading compact-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PIPELINE HEALTH</div><h2>System status</h2></div><span className="status-explainer"><CircleAlert size={14} /> All hardware indicators are simulated</span></div>
          <div className="status-grid">
            {[
              { icon: Radio, name: 'EEG acquisition', state: isRunning ? 'Streaming demo data' : 'Paused', good: isRunning },
              { icon: Waves, name: 'Signal processing', state: isRunning ? 'Filter pipeline ready' : 'On standby', good: isRunning },
              { icon: BrainCircuit, name: 'ML classifier', state: 'Demo inference ready', good: true },
              { icon: Cpu, name: 'Microcontroller', state: 'Not connected', good: false },
            ].map(({ icon: Icon, name, state, good }) => <div className="status-row" key={name}><span className={`status-icon ${good ? 'status-ok' : ''}`}><Icon size={16} /></span><span className="status-name">{name}</span><span className={`status-value ${good ? 'value-good' : ''}`}><i />{state}</span></div>)}
          </div>
        </section>

        <section id="architecture" className="section-block architecture-section">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> FROM SIGNAL TO ACTION</div><h2>System architecture</h2><p>A proposed end-to-end pipeline. Hardware links are conceptual and are not currently connected.</p></div>
            <span className="architecture-badge"><Cable size={14} /> 10-stage pipeline</span>
          </div>
          <div className="architecture-grid">{architectureSteps.map(({ title, detail, icon: Icon, color }, index) => <div className="architecture-step" key={title}>
            <div className={`architecture-icon ${color}`}><Icon size={18} /></div><span className="step-number">{String(index + 1).padStart(2, '0')}</span><strong>{title}</strong><small>{detail}</small>
            {index < architectureSteps.length - 1 && <span className="step-connector"><ArrowRight size={13} /></span>}
          </div>)}</div>
          <div className="architecture-note"><span className="note-line" /><p><strong>Physical implementation:</strong> EEG sensor → microcontroller → isolated relay board → low-voltage demonstration loads. Mains wiring requires qualified supervision and appropriate electrical safety measures.</p></div>
        </section>

        <section className="section-block ml-section">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE INTELLIGENCE LAYER</div><h2>From brainwave to prediction</h2><p>A conceptual signal-processing pipeline — with no claimed experimental accuracy or real-world performance.</p></div></div>
          <div className="ml-layout">
            <div className="ml-pipeline panel">{[
              { number: '01', title: 'Preprocess', text: 'Segment signal windows and normalize the incoming samples.', icon: Waves },
              { number: '02', title: 'Remove noise', text: 'Apply suitable filters to reduce line noise and motion artifacts.', icon: Activity },
              { number: '03', title: 'Extract features', text: 'Compute candidate band-power or time-domain features.', icon: SlidersIcon },
              { number: '04', title: 'Classify intent', text: 'A trained model could map features to a discrete command.', icon: BrainCircuit },
            ].map(({ number, title, text, icon: Icon }) => <div className="ml-step" key={number}><span className="ml-number">{number}</span><span className="ml-icon"><Icon size={17} /></span><div><strong>{title}</strong><p>{text}</p></div><ArrowDown className="ml-down" size={14} /></div>)}
              <div className="ml-output"><Check size={15} /><span>Command output</span><code>{latestCommand ? latestCommand.command.toUpperCase() : 'AWAITING INPUT'}</code></div>
            </div>
            <div className="ml-aside"><div className="ml-aside-graphic"><div className="ml-aside-ring" /><BrainCircuit size={47} /><span>FEATURE<br />SPACE</span></div><div className="ml-aside-copy"><span className="eyebrow">MODEL NOTE</span><h3>Illustrative, not validated.</h3><p>This dashboard uses randomized sample signals and mock command selection. A real classifier would require ethically collected, labeled data and participant-specific evaluation.</p><div className="no-accuracy"><ShieldCheck size={15} /> No accuracy claim is made</div></div></div>
          </div>
        </section>

        <section className="section-block hardware-section">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PROPOSED BILL OF MATERIALS</div><h2>Hardware & components</h2><p>Representative building blocks for a supervised, low-voltage prototype.</p></div></div>
          <div className="hardware-grid">{[
            { name: 'DIY EEG sensor', type: 'SIGNAL INPUT', detail: 'Captures electrical potential at selected scalp locations.', icon: BrainCircuit, tint: 'violet' },
            { name: 'Arduino / ESP32', type: 'CONTROLLER', detail: 'Receives processed commands and manages GPIO outputs.', icon: Cpu, tint: 'blue' },
            { name: 'Relay module', type: 'SWITCHING', detail: 'Provides an isolated interface for appropriately rated loads.', icon: Zap, tint: 'amber' },
            { name: 'Light bulb', type: 'OUTPUT', detail: 'Low-voltage indicator bulb for an appliance-control demonstration.', icon: Lightbulb, tint: 'mint' },
            { name: 'Fan', type: 'OUTPUT', detail: 'Low-voltage demonstration fan controlled by a simulated command.', icon: Activity, tint: 'rose' },
            { name: 'Connecting wires', type: 'INTERCONNECT', detail: 'Links sensor, controller, relay, and demonstration circuit.', icon: Cable, tint: 'cyan' },
            { name: 'Power supply', type: 'POWER', detail: 'Regulated supply matched to the specific prototype components.', icon: Activity, tint: 'rose' },
          ].map(({ name, type, detail, icon: Icon, tint }) => <article className="hardware-card" key={name}><div className={`hardware-icon ${tint}`}><Icon size={20} /></div><span className="hardware-type">{type}</span><h3>{name}</h3><p>{detail}</p></article>)}</div>
        </section>

        <section id="about" className="section-block about-section">
          <div className="about-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> ABOUT THE PROJECT</div><h2>Technology with a human focus.</h2><p>Exploring a hands-free interface between EEG-based intent recognition and home automation.</p></div><div className="role-card"><span className="role-avatar">MA</span><div><span>DEVELOPER · FINAL-YEAR ENGINEERING</span><strong>Muhammed Aslam</strong><small>Developer / Project Designer</small></div></div></div>
          <div className="about-grid">
            <article className="about-card"><span className="about-index">01 / THE CHALLENGE</span><h3>Problem statement</h3><p>Conventional home controls can be inaccessible to people with limited mobility. This project explores whether EEG-based interaction could offer an additional hands-free control pathway.</p></article>
            <article className="about-card"><span className="about-index">02 / THE APPROACH</span><h3>Proposed solution</h3><p>A concept pipeline that transforms EEG signal features into discrete intents, then maps those intents to home-appliance control commands.</p></article>
            <article className="about-card"><span className="about-index">03 / PROJECT OBJECTIVES</span><h3>What this prototype explores</h3><ul><li>Visualize a simulated EEG workflow</li><li>Demonstrate intent-to-action mapping</li><li>Communicate the proposed system architecture</li></ul></article>
            <article className="about-card"><span className="about-index">04 / METHODOLOGY</span><h3>Working methodology</h3><p>Acquire a signal → clean and segment it → extract candidate features → classify an intent → map a command → control a demonstration output. This interface simulates the flow.</p></article>
            <article className="about-card"><span className="about-index">05 / SCOPE & LIMITATIONS</span><h3>Know what it is — and isn't</h3><p>This web app is a frontend simulation, not a medical device. No real EEG sensor, trained model, microcontroller, or physical appliance is connected.</p></article>
            <article className="about-card"><span className="about-index">06 / NEXT STEPS</span><h3>Future enhancements</h3><p>Modular hardware adapters, validated signal acquisition, ethically collected participant data, and supervised low-voltage device integration.</p></article>
          </div>
          <div className="applications-strip"><span>EXPLORATION AREAS</span><div><span>Assistive technology</span><span>Smart homes</span><span>Accessibility</span><span>Hands-free interaction</span><span>Future: real EEG integration</span></div></div>
        </section>

        <section className="portfolio-section">
          <div className="portfolio-copy"><span className="eyebrow"><span className="eyebrow-line" /> PROJECT PORTFOLIO</span><h2>Built to explore a different interface.</h2><p>A standalone interactive project by the Developer / Project Designer.</p></div>
          <div className="portfolio-cards">
            <div className="portfolio-card"><div className="portfolio-card-icon"><Code2 size={19} /></div><span>BUILT WITH</span><strong>React · TypeScript · Vite</strong><small>Tailwind CSS · Router · Framer Motion · Recharts</small></div>
            <div className="portfolio-card"><div className="portfolio-card-icon"><Github size={19} /></div><span>SOURCE CODE</span><strong>GitHub repository</strong><small>Replace with your repository URL</small></div>
            <div className="portfolio-card"><div className="portfolio-card-icon"><ArrowUpRight size={19} /></div><span>LIVE DEMO</span><strong>This interactive prototype</strong><small>Runs entirely in your browser</small></div>
          </div>
          <div className="screenshots-placeholder"><div className="screenshot-icon"><Activity size={20} /></div><div><strong>Screenshots</strong><span>Add project screenshots here when available.</span></div><span className="shot-tag">PORTFOLIO READY</span></div>
        </section>

        <footer className="footer"><Brand /><span>BCI-Enabled Home Automation Using DIY EEG</span><span className="footer-disclaimer">Simulation only · No hardware connected</span><button onClick={() => jumpTo('overview')} className="back-top">Back to top <ChevronDown size={14} className="up-chevron" /></button></footer>
      </div>
    </main>
  </div>
}

function SlidersIcon({ size = 17 }: { size?: number }) {
  return <span className="slider-glyph" style={{ fontSize: size }} aria-hidden="true">≋</span>
}

export default App
