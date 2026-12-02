# Panduan Hosting Gratis MakanYuk! (Vercel + Supabase)

Dokumen ini berisi langkah super praktis (sekitar 5 menit, **100% gratis / Rp 0**) untuk men-*deploy* **MakanYuk!** ke publik menggunakan **Vercel** dan **Supabase**.

---

## Langkah 1 — Buat Project Supabase Gratis (Untuk Akun & Sinkronisasi Cloud)

1. Buka [https://supabase.com](https://supabase.com) dan masuk menggunakan akun GitHub kamu.
2. Klik **New Project**, beri nama `makanyuk`, buat *Database Password* bebas, lalu pilih region terdekat (**Singapore**) dan klik **Create new project**.
3. *(Opsional namun disarankan untuk kemudahan demo)*: Buka menu **Authentication -> Providers -> Email**, lalu matikan toggle **Confirm email** dan klik **Save** agar pengguna baru bisa langsung masuk tanpa harus verifikasi inbox email.
4. Buka menu **SQL Editor** di sidebar kiri, klik **New Query**, tempelkan SQL berikut, lalu klik **Run**:

```sql
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  bookmarks jsonb not null default '[]'::jsonb,
  planner jsonb not null default '{}'::jsonb,
  achievements jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

create policy "Pengguna hanya dapat mengakses data miliknya sendiri"
  on public.user_data
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

5. Buka menu **Project Settings (ikon roda gigi) -> API**, lalu salin dua nilai berikut:
   - **Project URL** -> untuk `VITE_SUPABASE_URL`
   - **anon public key** -> untuk `VITE_SUPABASE_ANON_KEY`

> **Catatan**: Sebelum kedua variabel tersebut diisi, aplikasi tetap berjalan normal menggunakan penyimpanan lokal terenkripsi (`SHA-256`) di browser tanpa error.

---

## Langkah 2 — Deploy Frontend ke Vercel (Gratis)

1. *Push* perubahan terbaru repositori ini ke GitHub kamu.
2. Buka [https://vercel.com](https://vercel.com) -> klik **Add New... -> Project** -> pilih repositori **MAKANYUK**.
3. Pada bagian konfigurasi project:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Klik **Edit**, pilih folder **`frontend`** *(Penting!)*.
4. Buka bagian **Environment Variables**, lalu tambahkan:
   - `VITE_SUPABASE_URL` = *(tempelkan Project URL dari Supabase)*
   - `VITE_SUPABASE_ANON_KEY` = *(tempelkan anon public key dari Supabase)*
   - `VITE_RECIPE_API_URL` = `https://makan-yuk.vercel.app/api/recipe`
5. Klik **Deploy**. Dalam ~1 menit website **MakanYuk!** siap diakses publik lengkap dengan HTTPS, dukungan *refresh* semua halaman (`vercel.json`), dan autentikasi aman!
