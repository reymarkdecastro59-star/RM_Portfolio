import deckPoster from '../assets/deckd-case-study.webp'

export const caseStudies = {
  deckd: {
    headline: 'Your next adventure.',
    media: {
      src: deckPoster,
      alt: 'DECK’D landing artwork with games presented on a recommendation track',
      caption: 'Landing experience artwork',
    },
    type: 'Personal product',
    focus: 'Activity tracking and game discovery',
    stack: ['Python', 'React', 'Vite', 'AWS'],
    why: 'Play history is spread across launchers. DECK’D explores how to bring that history into one place and make it useful when deciding what to play next.',
    flow: ['Activity', 'Processing', 'Storage', 'Dashboard'],
    how: 'The project architecture connects a desktop agent, a serverless API, and a web dashboard. The agent watches for game process starts and exits and uses those events to record session timing.',
    features: [
      ['Activity Tracking', 'Records when a game starts, when it closes, and how long the session lasts.'],
      ['Game Discovery', 'Brings play history and engagement trends into the same dashboard.'],
      ['Recommendations', 'Explores how gaming activity can help surface a relevant next game.'],
    ],
    outcome: 'The landing and dashboard work show how tracked sessions can become a useful view of someone’s gaming habits. The landing artwork above is part of the DECK’D design work.',
  },
  bantai: {
    headline: 'SMS threat intelligence.',
    type: 'Academic thesis',
    focus: 'SMS scam detection',
    stack: ['Kotlin', 'NestJS', 'Python', 'XLM-RoBERTa'],
    why: 'SMS scams can be difficult to recognize at a glance. BantAI studies how an Android app can surface a classification and help Filipino mobile users make sense of suspicious messages.',
    flow: ['Incoming SMS', 'Preprocessing', 'Classification', 'App result'],
    how: 'An Android app handles the message interface, a NestJS API connects the application components, and a Python service runs text classification.',
    features: [
      ['Message Classification', 'Uses a fine-tuned XLM-RoBERTa model to classify SMS messages.'],
      ['Detection Alerts', 'Surfaces suspicious messages in the Android app.'],
      ['Campaign Research', 'Explores grouping related scam messages into campaigns.'],
    ],
    outcome: 'The thesis brings the Android client, API, and classifier into a single research project. The case study describes the project architecture and features.',
  },
  iris: {
    headline: 'Camera-based monitoring.',
    type: 'Academic project',
    focus: 'Device and app integration',
    stack: ['Raspberry Pi', 'Expo', 'React Native', 'React'],
    why: 'A camera-based monitoring system needs a way for people to connect a device and use it from an application. IRIS explores that device-to-app workflow.',
    flow: ['Camera device', 'Backend', 'Web and mobile'],
    how: 'The project includes a Raspberry Pi setup, a backend, a web frontend, and a mobile frontend built with Expo.',
    features: [
      ['Device Setup', 'Uses a Raspberry Pi as part of the monitoring setup.'],
      ['Mobile Interface', 'Supports testing the mobile experience with Expo.'],
      ['Web Interface', 'Includes a separate React frontend for browser use.'],
    ],
    outcome: 'The project includes separate device, backend, and frontend work, along with a setup guide for testing the Raspberry Pi and mobile app together.',
  },
}
