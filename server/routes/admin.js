const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');

// Admin Supabase client uses service_role key for full admin operations
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// POST /api/admin/create-user - Create user via admin API (no session switch)
router.post('/create-user', async (req, res) => {
  try {
    const { email, password, name, role, specialty } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' });
    }

    // Create user via admin API - does NOT affect the current admin session
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role: role || 'user' },
    });

    if (error) throw error;

    // Update specialty for doctors
    if (data.user && role === 'doctor' && specialty) {
      // Wait for trigger to create profile
      await new Promise(resolve => setTimeout(resolve, 1500));
      await supabaseAdmin.from('profiles').update({ specialty }).eq('id', data.user.id);
    }

    res.json({ message: 'User created successfully', user: data.user });
  } catch (err) {
    console.error('Create user error:', err);
    res.status(500).json({ error: err.message || 'Failed to create user' });
  }
});

// PUT /api/admin/users/:id - Update user profile
router.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, specialty, email } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (role !== undefined) updates.role = role;
    if (specialty !== undefined) updates.specialty = specialty;
    if (email !== undefined) updates.email = email;
    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Also update auth user metadata if name or role changed
    if (name || role) {
      const metaUpdate = {};
      if (name) metaUpdate.name = name;
      if (role) metaUpdate.role = role;
      await supabaseAdmin.auth.admin.updateUserById(id, { user_metadata: metaUpdate });
    }

    res.json({ message: 'User updated', data });
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: err.message || 'Failed to update user' });
  }
});

// DELETE /api/admin/users/:id - Delete user from auth and profiles
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Delete from auth (cascade will handle profiles due to FK)
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (error) throw error;

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ error: err.message || 'Failed to delete user' });
  }
});

module.exports = router;
