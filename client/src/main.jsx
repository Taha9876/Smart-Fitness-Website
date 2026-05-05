import { createRoot } from 'react-dom/client'
import App from './App.jsx'

// Render app immediately - don't wait for native plugins
createRoot(document.getElementById('root')).render(<App />)

// Initialize native plugins asynchronously (non-blocking)
;(async () => {
  try {
    const { Capacitor } = await import('@capacitor/core')
    if (Capacitor.isNativePlatform()) {
      const [{ StatusBar, Style }, { SplashScreen }, { App: CapApp }] = await Promise.all([
        import('@capacitor/status-bar'),
        import('@capacitor/splash-screen'),
        import('@capacitor/app'),
      ])

      // Style the status bar
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {})
      StatusBar.setBackgroundColor({ color: '#0a0a1a' }).catch(() => {})

      // Hide splash screen
      SplashScreen.hide().catch(() => {})

      // Handle Android hardware back button
      CapApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack) {
          window.history.back()
        } else {
          CapApp.exitApp()
        }
      })
    }
  } catch (e) {
    // Not running on native - ignore
  }
})()
