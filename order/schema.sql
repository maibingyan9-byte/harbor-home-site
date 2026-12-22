-- AOFANDISI 私密订单中心初始化脚本。
-- VERSION 4 — 2026-12-22：补充表级 GRANT，并增加客户记录→已有账号的反向绑定触发器。
-- 本脚本可重复执行：不删除表、不清空数据，仅补齐结构并重建本脚本管理的函数、触发器和策略。

begin;

-- gen_random_uuid() 用于生成各表主键。
create extension if not exists pgcrypto with schema extensions;

-- 用户资料：角色默认客户，管理员角色只能由管理员或后台 SQL 调整。
create table if not exists public.profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    role text not null default 'customer'
        constraint profiles_role_check check (role in ('admin', 'customer')),
    display_name text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 客户公司资料；同一联系邮箱不区分大小写，只能对应一个客户。
create table if not exists public.customers (
    id uuid primary key default gen_random_uuid(),
    code text not null unique,
    company_name text not null,
    contact_email text,
    country text,
    active boolean not null default true,
    logo_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create unique index if not exists customers_contact_email_lower_uidx
    on public.customers (lower(contact_email));

-- 登录用户与客户公司的多对多关联。
create table if not exists public.customer_users (
    user_id uuid not null references public.profiles(user_id) on delete cascade,
    customer_id uuid not null references public.customers(id) on delete cascade,
    primary key (user_id, customer_id)
);

-- 订单主表；order_number 在全部订单中唯一。
create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    customer_id uuid not null references public.customers(id),
    order_number text not null unique,
    client_order_number text,
    pi_number text,
    status text not null default 'production'
        constraint orders_status_check check (
            status in (
                'production',
                'inspection_pending',
                'inspected',
                'loaded',
                'shipping',
                'completed'
            )
        ),
    confirmed_on date,
    currency text not null default 'CNY',
    incoterm text,
    total_amount numeric,
    planned_inspection_on date,
    planned_loading_on date,
    notes_en text,
    notes_ar text,
    created_by uuid references auth.users(id) default auth.uid(),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- 订单完成日期与文件清理时间；用于到期自动归档、释放 Storage 空间。
alter table public.orders add column if not exists completed_on date;
alter table public.orders add column if not exists files_purged_at timestamptz;

-- 付款比例：定金百分比，尾款为 100 减去该值。
alter table public.orders add column if not exists deposit_percent numeric not null default 30;

-- 状态改为 completed 时自动记录完成日期，之后改回其他状态则清空。
create or replace function public.stamp_completed_on()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if new.status = 'completed' then
        new.completed_on := coalesce(new.completed_on, current_date);
    else
        new.completed_on := null;
    end if;
    return new;
end;
$$;

drop trigger if exists orders_stamp_completed_on on public.orders;
create trigger orders_stamp_completed_on
    before insert or update of status on public.orders
    for each row execute function public.stamp_completed_on();

-- 同一订单内，每个工厂代码只能有一个批次。
create table if not exists public.factory_batches (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    factory_code text not null,
    created_at timestamptz not null default now(),
    constraint factory_batches_order_factory_key unique (order_id, factory_code)
);

-- 订单产品明细；型号在同一工厂批次内唯一，完成数量不得超过订单数量。
create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    factory_batch_id uuid not null references public.factory_batches(id),
    model text not null,
    description_en text,
    description_ar text,
    color text,
    wattage text,
    size_info text,
    quantity integer not null
        constraint order_items_quantity_check check (quantity > 0),
    completed_quantity integer not null default 0
        constraint order_items_completed_quantity_check check (
            completed_quantity >= 0 and completed_quantity <= quantity
        ),
    unit text not null default 'pcs',
    status text not null default 'pending'
        constraint order_items_status_check check (
            status in (
                'pending',
                'materials_ready',
                'assembly',
                'testing',
                'packing',
                'ready',
                'delayed'
            )
        ),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint order_items_batch_model_key unique (factory_batch_id, model)
);

-- 颜色、瓦数、尺寸等规格单独成列，便于客户按 PI 上的标注阅读。
alter table public.order_items add column if not exists color text;
alter table public.order_items add column if not exists wattage text;
alter table public.order_items add column if not exists size_info text;

-- 订单进度；published_at 为空时为管理员草稿，客户不可见。
create table if not exists public.progress_updates (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    factory_batch_id uuid references public.factory_batches(id),
    stage text not null
        constraint progress_updates_stage_check check (
            stage in (
                'pi_confirmed',
                'day15',
                'day25',
                'inspection',
                'loading',
                'shipment',
                'other'
            )
        ),
    title_en text,
    title_ar text,
    note_en text,
    note_ar text,
    occurred_on date,
    published_at timestamptz,
    created_by uuid references auth.users(id) default auth.uid(),
    created_at timestamptz not null default now()
);

-- 进度与订单明细的关联表。
create table if not exists public.progress_update_items (
    progress_update_id uuid not null references public.progress_updates(id) on delete cascade,
    order_item_id uuid not null references public.order_items(id) on delete cascade,
    primary key (progress_update_id, order_item_id)
);

-- 订单文件元数据；文件本体存放在私有 Storage 桶中。
create table if not exists public.order_files (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    progress_update_id uuid references public.progress_updates(id),
    kind text not null
        constraint order_files_kind_check check (
            kind in ('pi', 'production', 'inspection', 'loading', 'other')
        ),
    storage_path text not null unique,
    original_name text,
    mime_type text,
    size_bytes bigint,
    created_by uuid references auth.users(id) default auth.uid(),
    created_at timestamptz not null default now()
);

-- 订舱及物流信息。
create table if not exists public.shipments (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    vessel_name text,
    voyage text,
    container_no text,
    bl_no text,
    etd date,
    eta date,
    current_location text,
    carrier_tracking_url text,
    status text not null default 'booked',
    last_updated timestamptz not null default now(),
    created_at timestamptz not null default now()
);

-- 每个订单当前占用的文件数量与字节数，供后台判断哪些订单可以清理。
-- security_invoker 让视图沿用调用者的 RLS：客户只能看到自己的订单。
create or replace view public.order_storage_usage
with (security_invoker = true) as
select
    o.id as order_id,
    o.order_number,
    o.status,
    o.completed_on,
    o.files_purged_at,
    count(f.id) as file_count,
    coalesce(sum(f.size_bytes), 0)::bigint as total_bytes
from public.orders as o
left join public.order_files as f on f.order_id = o.id
group by o.id;

-- 以安全定义者身份读取当前用户角色，固定搜索路径并关闭函数内 RLS，避免递归。
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    select exists (
        select 1
        from public.profiles as p
        where p.user_id = auth.uid()
          and p.role = 'admin'
    );
$$;

-- 管理员可访问全部订单；客户只能访问 customer_users 中与其关联客户的订单。
create or replace function public.can_access_order(target_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    select public.is_admin() or exists (
        select 1
        from public.orders as o
        join public.customers as c
          on c.id = o.customer_id
         and c.active = true
        join public.customer_users as cu
          on cu.customer_id = o.customer_id
        where o.id = target_order_id
          and cu.user_id = auth.uid()
    );
$$;

-- Storage 路径第一段必须是可访问订单的 UUID；任何解析或查询异常均按拒绝访问处理。
create or replace function public.can_access_order_file(object_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
set row_security = off
as $$
declare
    path_order_id uuid;
begin
    -- 对象路径固定为 order_id/... 第一段即订单主键；用 split_part 取代 storage.foldername，
    -- 避免函数体解析依赖 storage schema 的权限。
    path_order_id := (split_part(object_name, '/', 1))::uuid;
    return coalesce(
        public.can_access_order(path_order_id)
        and exists (
            select 1
            from public.order_files as f
            where f.storage_path = object_name
              and f.order_id = path_order_id
              and (
                  f.progress_update_id is null
                  or exists (
                      select 1
                      from public.progress_updates as pu
                      where pu.id = f.progress_update_id
                        and pu.published_at is not null
                  )
              )
        ),
        false
    );
exception
    when others then
        return false;
end;
$$;

-- 所有带 updated_at 的表共用此触发器函数。
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
    before update on public.profiles
    for each row execute function public.set_updated_at();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
    before update on public.customers
    for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
    before update on public.orders
    for each row execute function public.set_updated_at();

drop trigger if exists order_items_set_updated_at on public.order_items;
create trigger order_items_set_updated_at
    before update on public.order_items
    for each row execute function public.set_updated_at();

-- 新注册用户默认创建客户资料，并按邮箱不区分大小写自动关联已有客户。
-- 冲突时不覆盖既有资料或角色，便于安全重复执行和重试。
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
begin
    insert into public.profiles (user_id, role, display_name)
    values (
        new.id,
        'customer',
        new.raw_user_meta_data ->> 'display_name'
    )
    on conflict (user_id) do nothing;

    if new.email is not null then
        insert into public.customer_users (user_id, customer_id)
        select new.id, c.id
        from public.customers as c
        where c.contact_email is not null
          and lower(c.contact_email) = lower(new.email)
        on conflict (user_id, customer_id) do nothing;
    end if;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- 反向绑定：管理员新建客户、或修改登录邮箱时，把已存在的同邮箱账号直接关联上去。
-- 否则先登录过的客户再补建客户记录会绑不上，永远看不到订单。
create or replace function public.link_customer_users()
returns trigger
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
begin
    if new.contact_email is not null then
        insert into public.customer_users (user_id, customer_id)
        select u.id, new.id
        from auth.users as u
        join public.profiles as p on p.user_id = u.id
        where lower(u.email) = lower(new.contact_email)
        on conflict (user_id, customer_id) do nothing;
    end if;

    return new;
end;
$$;

drop trigger if exists on_customer_linked on public.customers;
create trigger on_customer_linked
    after insert or update of contact_email on public.customers
    for each row execute function public.link_customer_users();

-- 所有业务表启用 RLS；客户写入策略默认不开放，管理员拥有完整 CRUD。
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.customer_users enable row level security;
alter table public.orders enable row level security;
alter table public.factory_batches enable row level security;
alter table public.order_items enable row level security;
alter table public.progress_updates enable row level security;
alter table public.progress_update_items enable row level security;
alter table public.order_files enable row level security;
alter table public.shipments enable row level security;

-- profiles：管理员全部操作；客户只能读取本人资料，不能通过客户端修改 role。
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all
    on public.profiles for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
    on public.profiles for select to authenticated
    using (user_id = auth.uid());

-- customers：客户只能读取通过 customer_users 与本人关联的客户公司。
drop policy if exists customers_admin_all on public.customers;
create policy customers_admin_all
    on public.customers for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists customers_select_linked on public.customers;
create policy customers_select_linked
    on public.customers for select to authenticated
    using (
        exists (
            select 1
            from public.customer_users as cu
            where cu.customer_id = customers.id
              and cu.user_id = auth.uid()
        )
    );

-- customer_users：客户只能读取本人的关联记录。
drop policy if exists customer_users_admin_all on public.customer_users;
create policy customer_users_admin_all
    on public.customer_users for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists customer_users_select_own on public.customer_users;
create policy customer_users_select_own
    on public.customer_users for select to authenticated
    using (user_id = auth.uid());

-- orders：访问判断统一由 can_access_order 完成。
drop policy if exists orders_admin_all on public.orders;
create policy orders_admin_all
    on public.orders for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists orders_select_accessible on public.orders;
create policy orders_select_accessible
    on public.orders for select to authenticated
    using (public.can_access_order(id));

-- factory_batches：客户只能读取自己订单的工厂批次。
drop policy if exists factory_batches_admin_all on public.factory_batches;
create policy factory_batches_admin_all
    on public.factory_batches for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists factory_batches_select_accessible on public.factory_batches;
create policy factory_batches_select_accessible
    on public.factory_batches for select to authenticated
    using (public.can_access_order(order_id));

-- order_items：客户只能读取自己订单的产品明细。
drop policy if exists order_items_admin_all on public.order_items;
create policy order_items_admin_all
    on public.order_items for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists order_items_select_accessible on public.order_items;
create policy order_items_select_accessible
    on public.order_items for select to authenticated
    using (public.can_access_order(order_id));

-- progress_updates：客户只能读取自己订单中已发布的进度。
drop policy if exists progress_updates_admin_all on public.progress_updates;
create policy progress_updates_admin_all
    on public.progress_updates for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists progress_updates_select_published on public.progress_updates;
create policy progress_updates_select_published
    on public.progress_updates for select to authenticated
    using (
        published_at is not null
        and public.can_access_order(order_id)
    );

-- progress_update_items：父进度必须已发布，且关联进度和明细均属于本人可访问订单。
drop policy if exists progress_update_items_admin_all on public.progress_update_items;
create policy progress_update_items_admin_all
    on public.progress_update_items for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists progress_update_items_select_accessible on public.progress_update_items;
create policy progress_update_items_select_accessible
    on public.progress_update_items for select to authenticated
    using (
        exists (
            select 1
            from public.progress_updates as pu
            join public.order_items as oi
              on oi.id = progress_update_items.order_item_id
            where pu.id = progress_update_items.progress_update_id
              and pu.published_at is not null
              and public.can_access_order(pu.order_id)
              and public.can_access_order(oi.order_id)
        )
    );

-- order_files：客户只能读取自己订单的文件元数据。
drop policy if exists order_files_admin_all on public.order_files;
create policy order_files_admin_all
    on public.order_files for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists order_files_select_accessible on public.order_files;
create policy order_files_select_accessible
    on public.order_files for select to authenticated
    using (
        public.can_access_order(order_id)
        and (
            progress_update_id is null
            or exists (
                select 1
                from public.progress_updates as pu
                where pu.id = order_files.progress_update_id
                  and pu.published_at is not null
            )
        )
    );

-- shipments：客户只能读取自己订单的物流信息。
drop policy if exists shipments_admin_all on public.shipments;
create policy shipments_admin_all
    on public.shipments for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists shipments_select_accessible on public.shipments;
create policy shipments_select_accessible
    on public.shipments for select to authenticated
    using (public.can_access_order(order_id));

-- 表级授权：RLS 只负责「哪一行可见」，能否访问表由 GRANT 决定。
-- 缺少这一段时，登录用户查询会直接得到 42501 permission denied for table。
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;
grant execute on all functions in schema public to anon, authenticated;
alter default privileges in schema public
    grant select, insert, update, delete on tables to authenticated;

-- 私有文件桶 order-files、以及 storage.objects 的访问策略不在此脚本内创建。
-- 原因：Supabase 新版把 storage.objects 的所有者交给 supabase_storage_admin，
-- 外部 SQL 会话对其执行 DDL 会报 42501 并回滚整个事务。
-- 请改在控制台执行：Storage → New bucket 建私有桶 order-files，
-- 再在 Storage → Policies 为其添加访问策略（步骤见 order/README 说明）。

commit;

-- 首次登录后，触发器会为该用户创建 customer 角色的 profile。
-- 如需指定管理员，请由 Supabase 后台管理员将下方占位邮箱替换后单独执行注释中的 SQL：
-- update public.profiles as p
-- set role = 'admin'
-- from auth.users as u
-- where u.id = p.user_id
--   and lower(u.email) = lower('admin@example.com');
