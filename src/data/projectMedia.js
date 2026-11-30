import bantaiPersonal from '../assets/projects/bantai-personal.webp'
import bantaiOrganization from '../assets/projects/bantai-organization.webp'
import bantaiShieldOverview from '../assets/projects/bantai-shield-overview.webp'
import bantaiAndroidWelcome from '../assets/projects/bantai-android-welcome.webp'
import bantaiAndroidScamWarning from '../assets/projects/bantai-android-scam-warning.webp'
import bantaiAndroidScamWave from '../assets/projects/bantai-android-scam-wave.webp'
import irisDashboard from '../assets/projects/iris-dashboard.webp'
import irisDevices from '../assets/projects/iris-devices.webp'
import irisSignIn from '../assets/projects/iris-sign-in.webp'
import irisMobileHome from '../assets/projects/iris-mobile-home.webp'
import irisMobileJoin from '../assets/projects/iris-mobile-join.webp'
import deckdLanding from '../assets/projects/deckd-landing.webp'
import deckdDashboard from '../assets/projects/deckd-dashboard.webp'
import deckdLibrary from '../assets/projects/deckd-library.webp'
import deconstructLanding from '../assets/projects/deconstruct-landing.webp'
import deconstructResults from '../assets/projects/deconstruct-results.webp'
import deconstructUpload from '../assets/projects/deconstruct-upload.webp'

function screenshot(src, caption, alt, width, height) {
  return { src, caption, alt, width, height }
}

export const projectMedia = {
  bantai: {
    cover: screenshot(bantaiPersonal, 'Personal landing page', 'BantAI landing page showing a scam message and the Android app’s AI summary', 1440, 732),
    gallery: [
      screenshot(bantaiOrganization, 'Organizations landing page', 'BantAI website for researchers and organizations that review smishing campaigns', 1440, 656),
      screenshot(bantaiShieldOverview, 'BantAI Shield overview', 'BantAI Shield dashboard showing published campaign counts and recent threat updates', 1440, 681),
    ],
    mobileGallery: {
      title: 'Android app',
      id: 'android-screens',
      images: [
        screenshot(bantaiAndroidWelcome, 'Welcome screen', 'BantAI Android welcome screen with options to create an account or sign in', 638, 1440),
        screenshot(bantaiAndroidScamWarning, 'Likely scam warning', 'BantAI Android conversation showing a likely scam warning and a Block sender action', 638, 1440),
        screenshot(bantaiAndroidScamWave, 'Scam wave details', 'BantAI Android campaign details with a summary of observed activity and safety guidance', 638, 1440),
      ],
    },
  },
  iris: {
    cover: screenshot(irisDashboard, 'Fleet supervision · demo data', 'IRIS web dashboard with online camera nodes, detection activity, and hardware status', 1425, 900),
    gallery: [
      screenshot(irisDevices, 'Device registry · demo data', 'IRIS device registry showing camera node status and hardware metrics', 1425, 900),
      screenshot(irisSignIn, 'Web console sign-in', 'IRIS web console sign-in screen', 1440, 900),
    ],
    mobileGallery: {
      title: 'Mobile app',
      id: 'mobile-screens',
      images: [
        screenshot(irisMobileHome, 'System status and camera', 'IRIS mobile home screen showing camera status, hardware metrics, alerts, and a live preview', 650, 1409),
        screenshot(irisMobileJoin, 'Join a shared device', 'IRIS mobile screen for entering a code to join a shared camera', 650, 1409),
      ],
    },
  },
  deckd: {
    cover: screenshot(deckdLanding, 'DECK’D landing page', 'DECK’D landing page with the headline Every game. One history. beside the 3D game card track', 1425, 900),
    gallery: [
      screenshot(deckdDashboard, 'Activity dashboard · demo data', 'DECK’D dashboard highlighting a recently played game, weekly activity, and games to continue', 1425, 900),
      screenshot(deckdLibrary, 'Cross-launcher library · demo data', 'DECK’D game library with search, sorting, and playtime per game', 1425, 900),
    ],
  },
  deconstruct: {
    cover: screenshot(deconstructLanding, 'The DeConstruct landing page', 'Editorial landing page with a rotating book and the headline Read less. Understand more.', 1440, 900),
    gallery: [
      screenshot(deconstructUpload, 'PDF upload', 'Paper upload screen with a drag-and-drop area and an option to open the sample paper', 1440, 900),
      screenshot(deconstructResults, 'Sample analysis', 'Analysis of Attention Is All You Need with a plain-language summary, subject, and keywords', 1440, 900),
    ],
  },
}
