// src/pages/api/users/delete.js
import { memoryDB } from '@/lib/db';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const id = req.body?.id ?? req.query?.id;
    if (!id) return res.status(400).json({ message: 'id is required' });

    const result = memoryDB.deleteUser(id);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'User not found' });

    return res.status(200).json({ message: 'Deleted', affectedRows: result.affectedRows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
}
