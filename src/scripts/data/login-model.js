// src/scripts/data/login-model.js
import { loginUser } from './api.js'; // ✅ gunakan nama fungsi yang benar

export default {
  async getLogin({ email, password }) {
    try {
      const response = await loginUser({ email, password }); // ✅ ubah juga di sini
      return response;
    } catch (error) {
      console.error('getLogin: error:', error);
      return { ok: false, message: error.message };
    }
  },
};
