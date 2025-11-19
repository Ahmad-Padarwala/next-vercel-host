// src/pages/api/users/update.js
import { memoryDB } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { id, name, email } = req.body;
    if (!id) return res.status(400).json({ message: 'id is required' });

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'no fields to update' });
    }

    const result = memoryDB.updateUser(id, updates);

    return res.status(200).json({ message: 'Updated', affectedRows: result.affectedRows });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    console.error(err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
}
