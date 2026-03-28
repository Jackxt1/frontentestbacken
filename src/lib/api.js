const BASE_URL = 'http://localhost:3000/api';

const getToken = () => localStorage.getItem('accessToken');

export const api = {
  // Auth
  register: (data) =>
    fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  login: (data) =>
    fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  logout: () =>
    fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getToken()}` },
    }).then((r) => r.json()),

  me: () =>
    fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }).then((r) => r.json()),

  // Users
  getUsers: (params = '') =>
    fetch(`${BASE_URL}/users?${params}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }).then((r) => r.json()),

  getUserById: (id) =>
    fetch(`${BASE_URL}/users/${id}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    }).then((r) => r.json()),

  updateUser: (id, data) =>
    fetch(`${BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  deleteUser: (id) =>
    fetch(`${BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    }).then((r) => r.json()),

  setStatus: (id, is_active) =>
    fetch(`${BASE_URL}/users/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ is_active }),
    }).then((r) => r.json()),
};