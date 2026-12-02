const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const SESSION_KEY = 'makanyuk_auth_session';
const LOCAL_USERS_KEY = 'makanyuk_local_users_v2';

function buildHeaders(accessToken) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveStoredSession(session) {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('token_makanyuk');
    localStorage.removeItem('user_makanyuk');
    localStorage.removeItem('userEmail');
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function registerAccount({ name, email, password }) {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({
        email: cleanEmail,
        password,
        data: { full_name: cleanName },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const rawMsg = data?.msg || data?.error_description || data?.message || '';
      if (rawMsg.toLowerCase().includes('already registered')) {
        throw new Error('Alamat email ini sudah terdaftar. Silakan masuk ke akun Anda.');
      }
      throw new Error(rawMsg || 'Pendaftaran gagal diproses. Periksa kembali data Anda.');
    }

    const userObj = data.user || data;
    const requiresConfirmation = !data.access_token && Boolean(userObj?.id);

    const normalizedUser = {
      id: userObj.id,
      name: userObj.user_metadata?.full_name || cleanName,
      email: userObj.email || cleanEmail,
      createdAt: userObj.created_at || new Date().toISOString(),
      provider: 'supabase',
    };

    const session = data.access_token
      ? {
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          expiresAt: data.expires_at ? data.expires_at * 1000 : Date.now() + 3600 * 1000,
          user: normalizedUser,
        }
      : null;

    if (session) saveStoredSession(session);
    return { user: normalizedUser, session, requiresConfirmation };
  }

  // Mode penyimpanan lokal terenkripsi (SHA-256 + random salt) saat variabel Supabase belum diisi
  const existingUsers = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
  if (existingUsers.some((u) => u.email === cleanEmail)) {
    throw new Error('Alamat email ini sudah terdaftar. Silakan masuk ke akun Anda.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const newUser = {
    id: `local-${crypto.randomUUID()}`,
    name: cleanName,
    email: cleanEmail,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  existingUsers.push(newUser);
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(existingUsers));

  return {
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      createdAt: newUser.createdAt,
      provider: 'local',
    },
    session: null,
    requiresConfirmation: false,
  };
}

export async function loginAccount({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ email: cleanEmail, password }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const rawMsg = (data?.error_description || data?.msg || '').toLowerCase();
      if (rawMsg.includes('email not confirmed')) {
        throw new Error('Email belum dikonfirmasi. Silakan cek kotak masuk email Anda.');
      }
      throw new Error('Email atau kata sandi salah.');
    }

    const normalizedUser = {
      id: data.user?.id,
      name: data.user?.user_metadata?.full_name || cleanEmail.split('@')[0],
      email: data.user?.email || cleanEmail,
      createdAt: data.user?.created_at || new Date().toISOString(),
      provider: 'supabase',
    };

    const session = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: data.expires_at ? data.expires_at * 1000 : Date.now() + 3600 * 1000,
      user: normalizedUser,
    };

    saveStoredSession(session);
    return session;
  }

  const existingUsers = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
  const found = existingUsers.find((u) => u.email === cleanEmail);
  if (!found) {
    throw new Error('Email atau kata sandi salah.');
  }

  const candidateHash = await hashPassword(password, found.salt);
  if (candidateHash !== found.passwordHash) {
    throw new Error('Email atau kata sandi salah.');
  }

  const normalizedUser = {
    id: found.id,
    name: found.name,
    email: found.email,
    createdAt: found.createdAt,
    provider: 'local',
  };

  const session = {
    accessToken: `local-session-${crypto.randomUUID()}`,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
    user: normalizedUser,
  };

  saveStoredSession(session);
  return session;
}

export async function logoutAccount() {
  const session = getStoredSession();
  if (isSupabaseConfigured && session?.accessToken && session.user?.provider === 'supabase') {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: buildHeaders(session.accessToken),
      });
    } catch {
      // Abaikan kegagalan jaringan saat logout, tetap bersihkan sesi lokal
    }
  }
  saveStoredSession(null);
}

export async function updateAccountName(newName) {
  const cleanName = newName.trim();
  const session = getStoredSession();
  if (!session?.user) throw new Error('Sesi pengguna tidak ditemukan.');

  if (isSupabaseConfigured && session.user.provider === 'supabase') {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'PUT',
      headers: buildHeaders(session.accessToken),
      body: JSON.stringify({ data: { full_name: cleanName } }),
    });
    if (!res.ok) {
      throw new Error('Gagal memperbarui nama profil.');
    }
  } else {
    const existingUsers = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    const updated = existingUsers.map((u) =>
      u.id === session.user.id ? { ...u, name: cleanName } : u
    );
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(updated));
  }

  const updatedSession = {
    ...session,
    user: { ...session.user, name: cleanName },
  };
  saveStoredSession(updatedSession);
  return updatedSession.user;
}

export async function fetchUserCloudState(session) {
  if (!isSupabaseConfigured || !session?.accessToken || session.user?.provider !== 'supabase') {
    return null;
  }

  try {
    const url = `${SUPABASE_URL}/rest/v1/user_data?user_id=eq.${encodeURIComponent(
      session.user.id
    )}&select=bookmarks,planner,achievements`;
    const res = await fetch(url, {
      method: 'GET',
      headers: buildHeaders(session.accessToken),
    });
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  } catch {
    return null;
  }
}

export async function upsertUserCloudState(session, { bookmarks, planner, achievements }) {
  if (!isSupabaseConfigured || !session?.accessToken || session.user?.provider !== 'supabase') {
    return;
  }

  try {
    await fetch(`${SUPABASE_URL}/rest/v1/user_data?on_conflict=user_id`, {
      method: 'POST',
      headers: {
        ...buildHeaders(session.accessToken),
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        user_id: session.user.id,
        bookmarks,
        planner,
        achievements,
        updated_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Tetap aman karena cache lokal sudah tersimpan lebih dulu
  }
}
