const { supabaseAdmin } = require('../config/supabase');

// ── GET /api/profile ──────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error) throw error;

    res.json({ success: true, data: { ...profile, email: req.user.email } });
  } catch (error) {
    console.error('getProfile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

// ── PUT /api/profile ──────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { full_name, phone, address, avatar_url } = req.body;

    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .update({ full_name, phone, address, avatar_url })
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, message: 'Profile updated', data });
  } catch (error) {
    console.error('updateProfile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
};

module.exports = { getProfile, updateProfile };
