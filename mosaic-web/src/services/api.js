import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({ baseURL: API_URL });

export async function getEventConfig(eventId) {
  const { data } = await api.get(`/api/events/${eventId}/config`);
  return data;
}

export async function getWallState(eventId) {
  const { data } = await api.get(`/api/events/${eventId}/wall`);
  return data;
}

export default api;
