// LAN IP for physical Android device testing — update this to your PC's Wi-Fi IP
const LAN_API_URL = 'http://10.36.63.67:5000/api';
const EMULATOR_API_URL = 'http://10.0.2.2:5000/api';
const WEB_API_URL = 'http://localhost:5000/api';

// Detect platform and set correct API base URL
function getApiBase() {
  // If explicitly set via env, always use that
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;

  try {
    const isNative = window.Capacitor?.isNativePlatform?.();
    if (isNative) {
      return import.meta.env.VITE_API_URL_MOBILE || EMULATOR_API_URL;
    }
  } catch (e) {}

  return WEB_API_URL;
}

const API_BASE = getApiBase();

// On Android, if the primary URL fails, try the LAN URL automatically (for physical devices)
async function fetchWithFallback(path, options) {
  try {
    const res = await fetch(`${API_BASE}${path}`, options);
    return await res.json();
  } catch (err) {
    // Try LAN URL as fallback (for physical Android devices)
    const isNative = typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.();
    if (isNative && API_BASE !== LAN_API_URL) {
      try {
        console.warn('Primary API failed, trying LAN fallback:', LAN_API_URL);
        const res = await fetch(`${LAN_API_URL}${path}`, options);
        return await res.json();
      } catch (e2) {
        console.error('LAN fallback also failed:', e2);
      }
    }
    console.error('API request failed:', err);
    return { error: 'Network error. Make sure the server is running.' };
  }
}

async function safeFetch(url, options) {
  // Extract path for fallback support
  const path = url.replace(API_BASE, '');
  return fetchWithFallback(path, options);
}

export async function apiGet(path) {
  return fetchWithFallback(path);
}

export async function apiPost(path, body) {
  return safeFetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function apiPut(path, body) {
  return safeFetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function apiDelete(path) {
  return safeFetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  });
}

export default API_BASE;
