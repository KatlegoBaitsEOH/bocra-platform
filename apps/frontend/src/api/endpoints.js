import { supabase } from '../lib/supabase';

function ok(data) {
  return { data };
}

function fail(message) {
  throw new Error(message);
}

// ─────────────────────────────────────────────
// AUTH API
// ─────────────────────────────────────────────
export const authApi = {
  register: async ({ name, email, password, role = 'CITIZEN' }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Passed to handle_new_user() trigger as raw_user_meta_data
        data: { name, role },
      },
    });
    if (error) fail(error.message);
    const user = { id: data.user.id, name, email, role };
    return ok({ user, token: data.session?.access_token ?? null });
  },

  login: async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) fail(error.message);
    const { data: profile, error: pErr } = await supabase
      .from('users')
      .select('id, name, email, role')
      .eq('id', data.user.id)
      .single();
    if (pErr) fail(pErr.message);
    return ok({ user: profile, token: data.session.access_token });
  },

  me: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) fail('Not authenticated');
    const { data: profile, error: pErr } = await supabase
      .from('users')
      .select('id, name, email, role')
      .eq('id', user.id)
      .single();
    if (pErr) fail(pErr.message);
    return ok(profile);
  },

  logout: async () => {
    await supabase.auth.signOut();
  },
};

// ─────────────────────────────────────────────
// LICENSING API
// ─────────────────────────────────────────────
export const licensingApi = {
  verify: async ({ licenseNo, clientName }) => {
    let query = supabase.from('licenses').select('*');
    if (licenseNo) {
      query = query.ilike('license_no', `%${licenseNo}%`);
    } else if (clientName) {
      query = query.ilike('client_name', `%${clientName}%`);
    }
    const { data, error } = await query.limit(10);
    if (error) fail(error.message);
    return ok(data);
  },

  apply: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) fail('You must be signed in to apply for a license.');
    const year = new Date().getFullYear();
    const suffix = String(Date.now()).slice(-5);
    const reference_number = `LA-${year}-${suffix}`;
    const { data, error } = await supabase
      .from('license_applications')
      .insert({
        user_id: user.id,
        license_type: payload.licenseType,
        business_name: payload.businessName,
        reference_number,
      })
      .select()
      .single();
    if (error) fail(error.message);
    return ok(data);
  },
};

// ─────────────────────────────────────────────
// COMPLAINTS API
// ─────────────────────────────────────────────
export const complaintsApi = {
  create: async ({ title, category, description }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) fail('You must be signed in to submit a complaint.');
    const { data: complaint, error } = await supabase
      .from('complaints')
      .insert({
        title,
        category,
        description,
        user_id: user.id,
        reference_number: '', // DB trigger fills this in
      })
      .select()
      .single();
    if (error) fail(error.message);
    const { data: timeline } = await supabase
      .from('complaint_timeline')
      .select('label, event_date')
      .eq('complaint_id', complaint.id)
      .order('event_date');
    return ok({
      ...complaint,
      timeline: (timeline ?? []).map((t) => ({ label: t.label, date: t.event_date })),
    });
  },

  list: async () => {
    const { data: complaints, error } = await supabase
      .from('complaints')
      .select('*, complaint_timeline(label, event_date)')
      .order('created_at', { ascending: false });
    if (error) fail(error.message);
    return ok(
      (complaints ?? []).map((c) => ({
        ...c,
        timeline: (c.complaint_timeline ?? []).map((t) => ({ label: t.label, date: t.event_date })),
      }))
    );
  },

  // Accepts either a UUID or a reference number (CMP-YYYY-XXXX)
  getById: async (idOrRef) => {
    const isRef = String(idOrRef).toUpperCase().startsWith('CMP-');
    let query = supabase
      .from('complaints')
      .select('*, complaint_timeline(label, event_date)');
    query = isRef
      ? query.ilike('reference_number', idOrRef.trim())
      : query.eq('id', idOrRef);
    const { data: complaint, error } = await query.single();
    if (error || !complaint) fail('No complaint found for that reference number.');
    return ok({
      ...complaint,
      timeline: (complaint.complaint_timeline ?? []).map((t) => ({ label: t.label, date: t.event_date })),
    });
  },

  updateStatus: async (id, { status, timelineLabel }) => {
    const { data, error } = await supabase
      .from('complaints')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) fail(error.message);
    if (timelineLabel) {
      await supabase
        .from('complaint_timeline')
        .insert({ complaint_id: id, label: timelineLabel });
    }
    return ok(data);
  },
};

// ─────────────────────────────────────────────
// DASHBOARD API
// ─────────────────────────────────────────────
export const dashboardApi = {
  stats: async () => {
    const [
      { count: totalComplaints },
      { count: pendingComplaints },
      { count: totalLicenses },
      { count: totalUsers },
    ] = await Promise.all([
      supabase.from('complaints').select('*', { count: 'exact', head: true }),
      supabase.from('complaints').select('*', { count: 'exact', head: true }).eq('status', 'PENDING'),
      supabase.from('licenses').select('*', { count: 'exact', head: true }),
      supabase.from('users').select('*', { count: 'exact', head: true }),
    ]);
    return ok({ totalComplaints, pendingComplaints, totalLicenses, totalUsers });
  },
};

// ─────────────────────────────────────────────
// CONTENT API (queries Supabase tables)
// ─────────────────────────────────────────────
export const contentApi = {
  notices: async () => {
    const { data, error } = await supabase
      .from('notices')
      .select('id, title, body, type, published_at')
      .eq('is_active', true)
      .order('published_at', { ascending: false });
    if (error) fail(error.message);
    return ok(data);
  },

  services: async () => {
    const { data, error } = await supabase
      .from('services')
      .select('id, title, description, icon')
      .order('sort_order');
    if (error) fail(error.message);
    return ok(data);
  },

  about: async () => {
    const { data, error } = await supabase
      .from('about_slides')
      .select('id, heading, body, image_url')
      .order('sort_order');
    if (error) fail(error.message);
    return ok(data);
  },
};

// ─────────────────────────────────────────────
// ADMIN API
// ─────────────────────────────────────────────
export const adminApi = {
  listComplaints: async () => {
    const { data, error } = await supabase
      .from('complaints')
      .select('*, users(name, email)')
      .order('created_at', { ascending: false });
    if (error) fail(error.message);
    return ok((data ?? []).map((c) => ({ ...c, timeline: [] })));
  },

  getComplaintTimeline: async (complaintId) => {
    const { data, error } = await supabase
      .from('complaint_timeline')
      .select('label, event_date')
      .eq('complaint_id', complaintId)
      .order('event_date');
    if (error) fail(error.message);
    return ok((data ?? []).map((t) => ({ label: t.label, date: t.event_date })));
  },

  listLicenseApplications: async () => {
    const { data, error } = await supabase
      .from('license_applications')
      .select('*, users(name, email)')
      .order('created_at', { ascending: false });
    if (error) fail(error.message);
    return ok(data ?? []);
  },

  updateLicenseApp: async (id, status) => {
    const { data, error } = await supabase
      .from('license_applications')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) fail(error.message);
    return ok(data);
  },
};

// ─────────────────────────────────────────────
// CONTACT API
// ─────────────────────────────────────────────
export const contactApi = {
  submitEnquiry: async ({ name, email, enquiryType, message }) => {
    const { data, error } = await supabase
      .from('contact_enquiries')
      .insert({ name, email, enquiry_type: enquiryType, message })
      .select()
      .single();
    if (error) fail(error.message);
    return ok(data);
  },
};
