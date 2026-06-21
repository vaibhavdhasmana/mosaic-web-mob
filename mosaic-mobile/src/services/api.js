import axios from 'axios';
import { API_URL, EVENT_ID } from '../config';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

/**
 * Uploads a guest's form + photo to the backend.
 *
 * @param {object} params
 * @param {string} params.name
 * @param {string} params.mobile
 * @param {string} params.email
 * @param {string} params.imageUri - local file URI of the (compressed) image
 * @param {(progress: number) => void} [params.onProgress] - 0..1 upload progress
 * @returns {Promise<object>} { success, guestId, cellId, row, col, imageUrl }
 */
export async function submitGuest({ name, mobile, email, imageUri, onProgress }) {
  const formData = new FormData();
  formData.append('name', name.trim());
  formData.append('mobile', mobile.trim());
  if (email) formData.append('email', email.trim());
  formData.append('eventId', EVENT_ID);

  // React Native's FormData expects this shape for file fields
  formData.append('image', {
    uri: imageUri,
    name: 'photo.jpg',
    type: 'image/jpeg',
  });

  const { data } = await api.post('/api/guests', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(evt.loaded / evt.total);
      }
    },
  });

  return data;
}

export default api;
