# BCI-Enabled Home Automation Using DIY EEG

**Think. Detect. Control. Automate.**

An interactive portfolio prototype that demonstrates a proposed brain-computer interface (BCI) workflow for hands-free home automation. The browser generates EEG-like sample signals, displays illustrative frequency bands, simulates intent classification, and maps sample commands to virtual appliances.

> **Simulation only:** no EEG hardware, trained machine-learning model, Arduino/ESP32, or physical appliance is connected. Signal samples, classifier confidence, and device states are generated for demonstration. This is not a medical device and does not report experimental results.

**Developer:** Muhammed Aslam · **Role:** Developer / Project Designer · **Project type:** Final-year engineering project · **Category:** IoT / AI / Machine Learning / BCI

## Features

- Responsive dark dashboard with a simulated, continuously updating EEG waveform.
- Illustrative Delta, Theta, Alpha, Beta, and Gamma band-power display.
- Start, pause, and reset controls for the local simulation.
- Simulated intent predictions, confidence estimates, timestamps, and recent command history.
- Manual appliance switches and simulated BCI control for a light, fan, television, and door lock.
- Command examples: Focus → light on; Relax → light off; Attention → fan on; Blink → television toggle; Double Blink → door-lock toggle.
- Proposed 10-stage system architecture, ML workflow, component showcase, project scope, and limitations.
- Loading state for signal initialization and an application error boundary.
- Browser-based SPA routes at `/` and `/dashboard`, with a Vercel rewrite for direct route access.
- Reduced-motion support and keyboard-focus styling.

## Technology

React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React, and Recharts.

## Architecture

```text
src/
  components/       Shared UI and application error boundary
  hooks/            Simulation state and lifecycle
  lib/              Command recipes and appliance defaults
  services/         Replaceable signal, classifier, and appliance adapters
  styles.css        Responsive design system
  types.ts          Shared TypeScript domain types
  App.tsx           Portfolio dashboard and project sections
  main.tsx          React Router and application bootstrap
```

The simulation is isolated behind `EegSignalSource`, `IntentClassifier`, and `ApplianceController` interfaces in `src/services/simulationService.ts`. A future hardware integration can provide implementations of these interfaces; this project currently ships only browser-local simulation adapters.

## Run locally

Prerequisites: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open the local URL printed by Vite. The `.env.local` file is optional; the example values document the selected demo adapters. No API keys or backend services are needed.

## Use the simulation

1. Select **Stop simulation** or **Start simulation** in the monitor to stop or restart waveform updates.
2. Select **Simulate command** to generate a sample intent, or select a specific command under **Try a command**.
3. Use appliance switches to change simulated states manually.
4. Select **Reset** to restart signal generation and clear the command history.

All classifications and confidence values are mock outputs. The automatic demo may also add a random sample command while the simulation is running.

## Screenshots

Add portfolio screenshots in this section after capturing the running application:

```text
![Dashboard screenshot](./screenshots/dashboard.png)
![Architecture screenshot](./screenshots/architecture.png)
```

No screenshots are included yet.

## Build and verification

```bash
npm run build
npm run preview
```

The production bundle is generated in `dist/`. There is currently no separate lint or automated test script configured.

## Publish to GitHub

Create an empty repository on GitHub, then run these commands from the project directory (replace the URL with your repository):

```bash
git init
git add .
git commit -m "Build BCI home automation simulation"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Do not commit `.env.local`, secrets, or real participant EEG data.

## Deploy to Vercel

1. Push the project to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected Vite settings, or set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Add `VITE_EEG_ADAPTER=simulation` and `VITE_CONTROLLER_ADAPTER=mock` as environment variables if desired. They are documentation/configuration placeholders; the current simulation is local and does not require them.
5. Deploy. `vercel.json` rewrites SPA paths to the Vite entry point so `/dashboard` can be loaded directly.

## Safety and future work

EEG acquisition, signal filtering, feature engineering, model training, participant evaluation, and microcontroller communication are not implemented or validated here. Future integration should use consent-based and appropriately secured data, documented evaluation, fail-safe command handling, and a supervised low-voltage prototype. Mains-voltage switching requires qualified supervision and compliant isolation and enclosures.
