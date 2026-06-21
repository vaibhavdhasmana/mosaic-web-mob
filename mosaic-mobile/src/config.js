import Constants from 'expo-constants';

const extra =
  Constants?.expoConfig?.extra ??
  Constants?.manifest?.extra ??
  {};

export const API_URL = extra.apiUrl || 'http://192.168.1.10:5000';
export const EVENT_ID = extra.eventId || 'wedding-2026';
