
-- جدول القوالب
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  video_url text not null,
  created_at timestamptz default now()
);

-- تفعيل حماية الصفوف
alter table public.templates enable row level security;

-- السماح للجميع بمشاهدة القوالب المنشورة
create policy "Anyone can view templates"
on public.templates
for select
to anon, authenticated
using (true);

-- السماح للمستخدمين المسجلين بالإضافة
-- يجب أن يكونوا من المالكين المسجلين في جدول الصلاحيات
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.admins enable row level security;

create policy "Admins can view admin list"
on public.admins
for select
to authenticated
using (user_id = auth.uid());

-- الإضافة والتعديل والحذف للمالك فقط
create policy "Admins can insert templates"
on public.templates
for insert
to authenticated
with check (
  exists (
    select 1 from public.admins
    where admins.user_id = auth.uid()
  )
);

create policy "Admins can update templates"
on public.templates
for update
to authenticated
using (
  exists (
    select 1 from public.admins
    where admins.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.admins
    where admins.user_id = auth.uid()
  )
);

create policy "Admins can delete templates"
on public.templates
for delete
to authenticated
using (
  exists (
    select 1 from public.admins
    where admins.user_id = auth.uid()
  )
);

-- إنشاء مساحة تخزين للفيديوهات
insert into storage.buckets (id, name, public)
values ('template-videos', 'template-videos', true)
on conflict (id) do nothing;

-- مشاهدة الفيديوهات متاحة للزوار
create policy "Public can view template videos"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'template-videos');

-- رفع الفيديوهات للمالك فقط
create policy "Admins can upload template videos"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'template-videos'
  and exists (
    select 1 from public.admins
    where admins.user_id = auth.uid()
  )
);
