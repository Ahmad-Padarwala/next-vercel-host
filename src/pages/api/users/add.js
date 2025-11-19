// src/pages/api/users/add.js
import { memoryDB } from '@/lib/db';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const { name, email } = req.body;
        if (!name || !email) return res.status(400).json({ message: 'name and email required' });

        const result = memoryDB.addUser(name, email);

        return res.status(201).json({ message: 'User added', insertId: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email already exists' });
        }
        console.error(err);
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}
