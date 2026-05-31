-- مخطط قاعدة بيانات Supabase للوحة إدارة عملاء الإعلانات
-- نفّذ هذا الملف في: Supabase Dashboard > SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.clients (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid references auth.users(id) on delete cascade,
  company         text not null,
  contact_name    text,
  phone           text,
  whatsapp        text,
  email           text,
  platform        text check (platform in ('TikTok','Meta','Google','Snapchat')),
  start_date      date,
  end_date        date,
  contract_months int default 1,
  package_value   numeric default 0,
  status          text check (status in ('نشط','متوقف','يحتاج متابعة','بانتظار الدفع','ملغي')) default 'نشط',
  payment_status  text check (payment_status in ('تم الدفع','لم يتم الدفع','متأخر','دفعة جزئية')) default 'لم يتم الدفع',
  last_follow_up  date,
  next_follow_up  date,
  notes           text default '',
  attachments     jsonb default '[]'::jsonb,
  ads_account_url text default '',
  landing_url     text default '',
  whatsapp_url    text default '',
  created_at      timestamptz default now()
);

create index if not exists clients_owner_idx on public.clients(owner_id);
create index if not exists clients_next_follow_idx on public.clients(next_follow_up);
create index if not exists clients_end_date_idx on public.clients(end_date);

-- إعدادات المستخدم
create table if not exists public.settings (
  owner_id      uuid primary key references auth.users(id) on delete cascade,
  brand_color   text default '#16a34a',
  logo_text     text default 'Mohamed Tharwat',
  logo_data_url text,
  auto_backup   boolean default true,
  notify_follow boolean default true,
  notify_pkg    boolean default true,
  notify_pay    boolean default true,
  updated_at    timestamptz default now()
);

-- تأمين الصفوف: كل مستخدم يرى بياناته فقط
alter table public.clients enable row level security;
alter table public.settings enable row level security;

create policy "clients_owner_all" on public.clients
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "settings_owner_all" on public.settings
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
