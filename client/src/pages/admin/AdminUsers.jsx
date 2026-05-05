import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../components/ToastNotification';
import { apiPost, apiPut, apiDelete } from '../../lib/api';
import Header from '../../components/Header';
import StatCard from '../../components/StatCard';
import { useConfirm } from '../../components/ConfirmDialog';
import { Users, Trash2, UserPlus, X, Stethoscope, Search, Pencil } from 'lucide-react';

export default function AdminUsers() {
  const { user } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [allUsers, setAllUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [createForm, setCreateForm] = useState({ email: '', password: '', name: '', role: 'user', specialty: '' });
  const [editForm, setEditForm] = useState({ name: '', role: '', specialty: '', email: '' });
  const [createError, setCreateError] = useState('');
  const [editError, setEditError] = useState('');
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
    const ch = supabase.channel('admin_users_rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchUsers())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const fetchUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setAllUsers(data || []);
  };

  const handleDelete = async (id, name) => {
    const yes = await confirm(`Delete "${name || 'this user'}" and all their data? This cannot be undone.`, 'Delete User');
    if (!yes) return;
    try {
      const result = await apiDelete(`/admin/users/${id}`);
      if (result.error) throw new Error(result.error);
      toast?.addToast({ type: 'success', title: 'User Deleted', message: `${name || 'User'} has been removed` });
      fetchUsers();
    } catch (err) {
      toast?.addToast({ type: 'error', title: 'Delete Failed', message: err.message });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    try {
      const result = await apiPost('/admin/create-user', createForm);
      if (result.error) throw new Error(result.error);
      setShowCreateModal(false);
      setCreateForm({ email: '', password: '', name: '', role: 'user', specialty: '' });
      toast?.addToast({ type: 'success', title: 'User Created', message: `${createForm.name} has been created as ${createForm.role}` });
      setTimeout(() => fetchUsers(), 2000);
    } catch (err) { setCreateError(err.message); }
    finally { setCreating(false); }
  };

  const openEditModal = (u) => {
    setEditUser(u);
    setEditForm({ name: u.name || '', role: u.role || 'user', specialty: u.specialty || '', email: u.email || '' });
    setEditError('');
    setShowEditModal(true);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setEditError('');
    setSaving(true);
    try {
      const result = await apiPut(`/admin/users/${editUser.id}`, editForm);
      if (result.error) throw new Error(result.error);
      setShowEditModal(false);
      setEditUser(null);
      toast?.addToast({ type: 'success', title: 'User Updated', message: `${editForm.name} has been updated` });
      fetchUsers();
    } catch (err) { setEditError(err.message); }
    finally { setSaving(false); }
  };

  const totals = {
    total: allUsers.length,
    users: allUsers.filter(u => u.role === 'user').length,
    doctors: allUsers.filter(u => u.role === 'doctor').length,
    admins: allUsers.filter(u => u.role === 'admin').length,
  };

  const filtered = allUsers
    .filter(u => activeTab === 'all' || u.role === activeTab)
    .filter(u => !search || (u.name || '').toLowerCase().includes(search.toLowerCase()) || (u.email || '').toLowerCase().includes(search.toLowerCase()));

  const getInitials = (n) => (n || 'U').split(' ').map(w => w[0]).join('').toUpperCase();

  return (
    <>
      <Header title="User Management" subtitle="Create, edit, and manage all users" />
      <div className="page-content">
        <div className="stats-grid">
          <StatCard icon={Users} label="Total Users" value={totals.total.toString()} color="purple" />
          <StatCard icon={Users} label="Regular" value={totals.users.toString()} color="green" />
          <StatCard icon={Stethoscope} label="Doctors" value={totals.doctors.toString()} color="blue" />
          <StatCard icon={Users} label="Admins" value={totals.admins.toString()} color="orange" />
        </div>

        <div className="content-card">
          <div className="content-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: 280 }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input type="text" className="form-input" placeholder="Search users..." value={search}
                  onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36, width: '100%' }} />
              </div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
              <UserPlus size={16} /> Create User
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
            {['all', 'user', 'doctor', 'admin'].map(tab => (
              <button key={tab} className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab(tab)} style={{ textTransform: 'capitalize' }}>
                {tab === 'all' ? `All (${totals.total})` : `${tab}s (${totals[tab === 'user' ? 'users' : tab === 'doctor' ? 'doctors' : 'admins']})`}
              </button>
            ))}
          </div>

          {filtered.length > 0 ? (
            <table className="data-table">
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td>
                      <span className="table-avatar" style={{ background: u.role === 'doctor' ? 'var(--gradient-secondary)' : u.role === 'admin' ? 'var(--gradient-warm)' : 'var(--gradient-primary)' }}>
                        {getInitials(u.name)}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.name || 'Unnamed'}</div>
                        {u.specialty && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.specialty}</div>}
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td><span className={`badge-status ${u.role === 'doctor' ? 'badge-completed' : u.role === 'admin' ? 'badge-pending' : 'badge-active'}`}>{u.role}</span></td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '6px 8px' }} onClick={() => openEditModal(u)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        {u.id !== user?.id && (
                          <button className="btn btn-danger btn-sm" style={{ padding: '6px 8px' }} onClick={() => handleDelete(u.id, u.name)} title="Delete">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state"><Users size={48} className="empty-icon" /><h3>No users found</h3></div>
          )}
        </div>

        {/* Create User Modal */}
        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2>Create New User</h2><button className="modal-close" onClick={() => setShowCreateModal(false)}><X size={18} /></button></div>
              {createError && <div className="auth-error" style={{ margin: '0 0 12px' }}>{createError}</div>}
              <form className="modal-form" onSubmit={handleCreate}>
                <div className="form-group"><label>Full Name</label><input type="text" className="form-input" value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})} required /></div>
                <div className="form-group"><label>Email</label><input type="email" className="form-input" value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})} required /></div>
                <div className="form-group"><label>Password</label><input type="password" className="form-input" value={createForm.password} onChange={e => setCreateForm({...createForm, password: e.target.value})} required /></div>
                <div className="form-group"><label>Role</label>
                  <select className="form-select" value={createForm.role} onChange={e => setCreateForm({...createForm, role: e.target.value})}>
                    <option value="user">User</option><option value="doctor">Doctor</option><option value="admin">Admin</option>
                  </select>
                </div>
                {createForm.role === 'doctor' && <div className="form-group"><label>Specialty</label><input type="text" className="form-input" value={createForm.specialty} onChange={e => setCreateForm({...createForm, specialty: e.target.value})} /></div>}
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)} style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={creating}>{creating ? 'Creating...' : 'Create'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit User Modal */}
        {showEditModal && editUser && (
          <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header"><h2>Edit User</h2><button className="modal-close" onClick={() => setShowEditModal(false)}><X size={18} /></button></div>
              {editError && <div className="auth-error" style={{ margin: '0 0 12px' }}>{editError}</div>}
              <form className="modal-form" onSubmit={handleEdit}>
                <div className="form-group"><label>Full Name</label><input type="text" className="form-input" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} required /></div>
                <div className="form-group"><label>Email</label><input type="email" className="form-input" value={editForm.email} disabled style={{ opacity: 0.5 }} /></div>
                <div className="form-group"><label>Role</label>
                  <select className="form-select" value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})}>
                    <option value="user">User</option><option value="doctor">Doctor</option><option value="admin">Admin</option>
                  </select>
                </div>
                {editForm.role === 'doctor' && <div className="form-group"><label>Specialty</label><input type="text" className="form-input" value={editForm.specialty} onChange={e => setEditForm({...editForm, specialty: e.target.value})} /></div>}
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)} style={{ flex: 1 }}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
