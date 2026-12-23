-- 客户访问记录：谁在什么时候登录、打开哪张订单、看了哪个文件。
-- 只有管理员能读取；客户只能写入自己的记录。
begin;

create table if not exists public.access_logs (
    id bigint generated always as identity primary key,
    user_id uuid references auth.users(id) on delete set null,
    customer_id uuid references public.customers(id) on delete set null,
    order_id uuid references public.orders(id) on delete set null,
    action text not null
        constraint access_logs_action_check check (
            action in ('sign_in', 'order_view', 'file_open')
        ),
    detail text,
    created_at timestamptz not null default now()
);

create index if not exists access_logs_created_at_idx
    on public.access_logs (created_at desc);

alter table public.access_logs enable row level security;

drop policy if exists access_logs_insert_self on public.access_logs;
create policy access_logs_insert_self on public.access_logs
    for insert to authenticated
    with check (user_id = auth.uid());

drop policy if exists access_logs_admin_select on public.access_logs;
create policy access_logs_admin_select on public.access_logs
    for select to authenticated
    using (public.is_admin());

drop policy if exists access_logs_admin_delete on public.access_logs;
create policy access_logs_admin_delete on public.access_logs
    for delete to authenticated
    using (public.is_admin());

commit;
