// src/lib/db.js
// In-memory data store
if (!global.__inMemoryStore) {
  global.__inMemoryStore = {
    users: [],
    nextId: 1
  };
}

const store = global.__inMemoryStore;

// Helper functions to mimic database operations
export const memoryDB = {
  // Get all users
  getAllUsers() {
    return [...store.users].sort((a, b) => b.id - a.id);
  },

  // Get user by ID
  getUserById(id) {
    return store.users.find(user => user.id === parseInt(id));
  },

  // Add new user
  addUser(name, email) {
    // Check for duplicate email
    if (store.users.some(user => user.email === email)) {
      throw { code: 'ER_DUP_ENTRY', message: 'Email already exists' };
    }

    const newUser = {
      id: store.nextId++,
      name,
      email,
      created_at: new Date().toISOString()
    };

    store.users.push(newUser);
    return { insertId: newUser.id };
  },

  // Update user
  updateUser(id, updates) {
    const userIndex = store.users.findIndex(user => user.id === parseInt(id));
    
    if (userIndex === -1) {
      return { affectedRows: 0 };
    }

    // Check for duplicate email if email is being updated
    if (updates.email) {
      const emailExists = store.users.some(
        user => user.email === updates.email && user.id !== parseInt(id)
      );
      if (emailExists) {
        throw { code: 'ER_DUP_ENTRY', message: 'Email already exists' };
      }
    }

    store.users[userIndex] = {
      ...store.users[userIndex],
      ...updates
    };

    return { affectedRows: 1 };
  },

  // Delete user
  deleteUser(id) {
    const initialLength = store.users.length;
    store.users = store.users.filter(user => user.id !== parseInt(id));
    const affectedRows = initialLength - store.users.length;
    return { affectedRows };
  }
};

export default memoryDB;