// fileUrl: /mnt/data/3ab9f10d-5ca4-44be-bcf7-300c41a6a650.png
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [items, setItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '' }); // table has name + email only
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Fetch users from API (uses axios)
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('/api/users/get');
      setItems(res.data.users || []);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openModal = (item = null) => {
    if (item) {
      setCurrentItem(item);
      setFormData({ name: item.name, email: item.email });
    } else {
      setCurrentItem(null);
      setFormData({ name: '', email: '' });
    }
    setIsModalOpen(true);
    setError(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentItem(null);
    setFormData({ name: '', email: '' });
    setError(null);
  };

  // Create or Update via API (axios)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (currentItem) {
        // Update existing
        await axios.put('/api/users/update', {
          id: currentItem.id,
          name: formData.name,
          email: formData.email,
        });
      } else {
        // Create new
        await axios.post('/api/users/add', {
          name: formData.name,
          email: formData.email,
        });
      }

      // refresh list after success
      await fetchUsers();
      closeModal();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  // Delete via API (axios)
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    setSaving(true);
    setError(null);
    try {
      // axios.delete with body requires `data` option
      await axios.delete('/api/users/delete', { data: { id } });
      await fetchUsers();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || err.message || 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold text-secondary-900 mb-2">
            User Management
          </h1>
          <p className="text-secondary-600">Manage your team members and their roles</p>
        </div>

        {/* Add Button */}
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => openModal()}
            disabled={saving}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-6 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            + Add New User
          </button>

          {/* quick status */}
          {loading ? (
            <div className="text-sm text-secondary-600">Loading users…</div>
          ) : error ? (
            <div className="text-sm text-red-600">Error: {error}</div>
          ) : (
            <div className="text-sm text-secondary-600">{items.length} users</div>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-secondary-200">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Created At
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-black uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-secondary-200">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-secondary-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-black">
                      {item.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-black">{item.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-black">{item.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-black">{item.created_at}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => openModal(item)}
                        className="text-black mr-4 transition-colors"
                        disabled={saving}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-black transition-colors"
                        disabled={saving}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && items.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-sm text-secondary-600">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform transition-all">
              <h2 className="text-2xl font-display font-bold text-black mb-6">
                {currentItem ? 'Edit User' : 'Add New User'}
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-black mb-2">Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-black rounded-lg focus:ring-2 focus:ring-black focus:border-transparent text-black outline-none transition-all"
                      placeholder="Enter name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-black mb-2">Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-black rounded-lg focus:ring-2 focus:ring-black focus:border-transparent text-black outline-none transition-all"
                      placeholder="Enter email"
                    />
                  </div>
                </div>

                {error && <div className="text-sm text-red-600 mt-4">{error}</div>}

                <div className="flex gap-3 mt-8">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-2 border border-black text-black rounded-lg hover:bg-secondary-50 transition-colors font-semibold"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-black text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold shadow-lg disabled:opacity-50"
                    disabled={saving}
                  >
                    {saving ? (currentItem ? 'Updating…' : 'Creating…') : currentItem ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
