// src/pages/api/users/get.js
import { memoryDB } from '@/lib/db';

export default async function handler(req, res) {
  try {
    const { id } = req.query;
    if (id) {
      const user = memoryDB.getUserById(id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.status(200).json({ user });
    } else {
      const users = memoryDB.getAllUsers();
      return res.status(200).json({ users });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
}
