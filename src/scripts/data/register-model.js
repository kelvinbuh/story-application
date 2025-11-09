import { BASE_URL } from '../config.js';

const RegisterModel = {
  async getRegistered({ name, email, password }) {
    const response = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();
    return { ...data, ok: response.ok };
  },
};

export default RegisterModel;
