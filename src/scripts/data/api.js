import { getAccessToken } from '../utils/auth';
import { BASE_URL } from '../config';

const ENDPOINTS = {
  // Auth
  REGISTER: `${BASE_URL}/register`,
  LOGIN: `${BASE_URL}/login`,

  // Stories
  STORIES: `${BASE_URL}/stories`,
  STORY_DETAIL: (id) => `${BASE_URL}/stories/${id}`,
  STORIES_GUEST: `${BASE_URL}/stories/guest`,

  // Notifications
  SUBSCRIBE: `${BASE_URL}/notifications/subscribe`,
  UNSUBSCRIBE: `${BASE_URL}/notifications/subscribe`,
};

/* ======================
   AUTHENTICATION
====================== */
export async function registerUser({ name, email, password }) {
  const data = JSON.stringify({ name, email, password });

  const response = await fetch(ENDPOINTS.REGISTER, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: data,
  });

  const json = await response.json();
  return { ...json, ok: response.ok };
}

export async function loginUser({ email, password }) {
  const data = JSON.stringify({ email, password });

  const response = await fetch(ENDPOINTS.LOGIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: data,
  });

  const json = await response.json();
  return { ...json, ok: response.ok };
}

/* ======================
   STORIES
====================== */
export async function getAllStories({ token, page = 1, size = 10, location = 0 } = {}) {
  const accessToken = token || getAccessToken();

  const response = await fetch(
    `${ENDPOINTS.STORIES}?page=${page}&size=${size}&location=${location}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  const json = await response.json();
  return { ...json, ok: response.ok };
}

export async function getStoryById({ id, token }) {
  const accessToken = token || getAccessToken();

  const response = await fetch(ENDPOINTS.STORY_DETAIL(id), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  const json = await response.json();
  return { ...json, ok: response.ok };
}

export async function addNewStory({ description, photo, lat, lon }) {
  const accessToken = getAccessToken();
  const formData = new FormData();

  formData.append('description', description);
  formData.append('photo', photo);
  if (lat) formData.append('lat', lat);
  if (lon) formData.append('lon', lon);

  const response = await fetch(ENDPOINTS.STORIES, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: formData,
  });

  const json = await response.json();
  return { ...json, ok: response.ok };
}

export async function addNewStoryGuest({ description, photo, lat, lon }) {
  const formData = new FormData();

  formData.append('description', description);
  formData.append('photo', photo);
  if (lat) formData.append('lat', lat);
  if (lon) formData.append('lon', lon);

  const response = await fetch(ENDPOINTS.STORIES_GUEST, {
    method: 'POST',
    body: formData,
  });

  const json = await response.json();
  return { ...json, ok: response.ok };
}

/* ======================
   PUSH NOTIFICATIONS
====================== */
export async function subscribePushNotification({ endpoint, keys: { p256dh, auth } }) {
  const accessToken = getAccessToken();
  const data = JSON.stringify({ endpoint, keys: { p256dh, auth } });

  const response = await fetch(ENDPOINTS.SUBSCRIBE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: data,
  });

  const json = await response.json();
  return { ...json, ok: response.ok };
}

export async function unsubscribePushNotification({ endpoint }) {
  const accessToken = getAccessToken();
  const data = JSON.stringify({ endpoint });

  const response = await fetch(ENDPOINTS.UNSUBSCRIBE, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: data,
  });

  const json = await response.json();
  return { ...json, ok: response.ok };
}

