-- AOFANDISI 2026-12-27 功能升级：邮箱+客户编号登录、订单分享、单据中心、售后状态。
-- 在 Supabase 控制台 → SQL Editor 新建查询，完整粘贴并执行一次。
-- 本脚本可重复执行，不删除订单、客户、文件或售后数据。

begin;

-- 删除早期升级方案中的匿名编号校验接口（如曾执行过该草案）。
drop function if exists public.customer_access_is_valid(text, text);

-- 每张订单拥有不可猜测的公开分享标识。现有订单也会自动获得标识。
alter table public.orders
    add column if not exists share_token uuid not null default gen_random_uuid();
create unique index if not exists orders_share_token_uidx
    on public.orders (share_token);

-- 单据中心在原有 PI、生产和装柜文件之外，增加 PL、B/L 与 QC 类型。
alter table public.order_files
    drop constraint if exists order_files_kind_check;
alter table public.order_files
    add constraint order_files_kind_check check (
        kind in ('pi', 'production', 'inspection', 'loading', 'packing_list', 'bl', 'qc', 'payment', 'factory_payment', 'other')
    );

-- 文件可见范围：customer 表示客户与分享链接可见；internal 仅管理员可见
-- （例如工厂付款水单、工厂对账资料）。旧文件默认 customer，保持原行为。
alter table public.order_files
    add column if not exists visibility text not null default 'customer';
alter table public.order_files
    drop constraint if exists order_files_visibility_check;
alter table public.order_files
    add constraint order_files_visibility_check check (visibility in ('customer', 'internal'));

-- 文件访问判断：只对客户可见文件开放，内部文件即使有订单权限也必须拒绝。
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
    path_order_id := (split_part(object_name, '/', 1))::uuid;
    return coalesce(
        public.can_access_order(path_order_id)
        and exists (
            select 1
            from public.order_files as f
            where f.storage_path = object_name
              and f.order_id = path_order_id
              and f.visibility = 'customer'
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

-- 客户只能读取客户可见文件；内部水单不进入客户会话。
drop policy if exists order_files_select_accessible on public.order_files;
create policy order_files_select_accessible
    on public.order_files for select to authenticated
    using (
        visibility = 'customer'
        and public.can_access_order(order_id)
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

-- 客户付款记录：定金、尾款及其他款项，可关联一张水单文件。
create table if not exists public.order_payments (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    kind text not null default 'deposit'
        constraint order_payments_kind_check check (kind in ('deposit', 'balance', 'other')),
    amount numeric not null
        constraint order_payments_amount_check check (amount > 0),
    currency text not null default 'USD',
    paid_on date,
    method text,
    reference text,
    note_en text,
    note_ar text,
    note_ru text,
    slip_file_id uuid references public.order_files(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists order_payments_order_idx
    on public.order_payments (order_id, paid_on);

alter table public.order_payments enable row level security;

drop trigger if exists order_payments_set_updated_at on public.order_payments;
create trigger order_payments_set_updated_at
    before update on public.order_payments
    for each row execute function public.set_updated_at();

drop policy if exists order_payments_admin_all on public.order_payments;
create policy order_payments_admin_all
    on public.order_payments for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists order_payments_select_accessible on public.order_payments;
create policy order_payments_select_accessible
    on public.order_payments for select to authenticated
    using (public.can_access_order(order_id));

-- 邮件确认后，由已登录账号重新提交客户编号完成绑定。函数只接受当前
-- Auth 用户的邮箱，匿名访客不能调用，也不会返回客户或订单资料。
create or replace function public.link_customer_with_code(p_code text)
returns boolean
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
declare
    target_customer_id uuid;
begin
    if auth.uid() is null then
        return false;
    end if;

    select c.id into target_customer_id
    from public.customers as c
    join auth.users as u on u.id = auth.uid()
    where c.active = true
      and c.contact_email is not null
      and lower(c.contact_email) = lower(u.email)
      and c.code = btrim(p_code)
    limit 1;

    if target_customer_id is null then
        return false;
    end if;

    insert into public.customer_users (user_id, customer_id)
    values (auth.uid(), target_customer_id)
    on conflict (user_id, customer_id) do nothing;
    return true;
end;
$$;

revoke all on function public.link_customer_with_code(text) from public;
grant execute on function public.link_customer_with_code(text) to authenticated;
revoke execute on function public.link_customer_with_code(text) from anon;

-- 新密码账号注册时，只有注册元数据中的编号与客户记录完全匹配才自动绑定。
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
set row_security = off
as $$
begin
    insert into public.profiles (user_id, role, display_name)
    values (new.id, 'customer', new.raw_user_meta_data ->> 'display_name')
    on conflict (user_id) do nothing;

    if new.email is not null and new.raw_user_meta_data ->> 'customer_code' is not null then
        insert into public.customer_users (user_id, customer_id)
        select new.id, c.id
        from public.customers as c
        where c.active = true
          and lower(c.contact_email) = lower(new.email)
          and c.code = new.raw_user_meta_data ->> 'customer_code'
        on conflict (user_id, customer_id) do nothing;
    end if;
    return new;
end;
$$;

-- 客户账单（对客口径）：每家工厂一条，金额由管理员手动填写。
-- 本表只保存客户可见金额，不含工厂成本、提点或内部水单。
create table if not exists public.factory_bills (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    factory_batch_id uuid not null references public.factory_batches(id) on delete cascade,
    amount numeric
        constraint factory_bills_amount_check check (amount is null or amount >= 0),
    currency text not null default 'CNY',
    note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint factory_bills_batch_key unique (factory_batch_id)
);

create index if not exists factory_bills_order_idx
    on public.factory_bills (order_id);

-- 客户侧付款记录：客户直接付给工厂的定金/尾款也记在这里，仅客户可见。
create table if not exists public.factory_bill_payments (
    id uuid primary key default gen_random_uuid(),
    bill_id uuid not null references public.factory_bills(id) on delete cascade,
    order_id uuid not null references public.orders(id) on delete cascade,
    kind text not null default 'deposit'
        constraint factory_bill_payments_kind_check check (kind in ('deposit', 'balance', 'other')),
    amount numeric not null
        constraint factory_bill_payments_amount_check check (amount > 0),
    paid_on date,
    method text,
    note text,
    created_at timestamptz not null default now()
);

create index if not exists factory_bill_payments_bill_idx
    on public.factory_bill_payments (bill_id, paid_on);
create index if not exists factory_bill_payments_order_idx
    on public.factory_bill_payments (order_id);

alter table public.factory_bills enable row level security;
alter table public.factory_bill_payments enable row level security;

drop trigger if exists factory_bills_set_updated_at on public.factory_bills;
create trigger factory_bills_set_updated_at
    before update on public.factory_bills
    for each row execute function public.set_updated_at();

drop policy if exists factory_bills_admin_all on public.factory_bills;
create policy factory_bills_admin_all
    on public.factory_bills for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists factory_bills_select_accessible on public.factory_bills;
create policy factory_bills_select_accessible
    on public.factory_bills for select to authenticated
    using (public.can_access_order(order_id));

drop policy if exists factory_bill_payments_admin_all on public.factory_bill_payments;
create policy factory_bill_payments_admin_all
    on public.factory_bill_payments for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists factory_bill_payments_select_accessible on public.factory_bill_payments;
create policy factory_bill_payments_select_accessible
    on public.factory_bill_payments for select to authenticated
    using (public.can_access_order(order_id));

grant select, insert, update, delete on public.factory_bills to authenticated;
grant select, insert, update, delete on public.factory_bill_payments to authenticated;
revoke all on public.factory_bills from anon;
revoke all on public.factory_bill_payments from anon;

-- 分享链接读取客户可见工厂账单的独立接口，保持 get_shared_order 体积不变。
create or replace function public.get_shared_factory_bills(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', fb.id,
        'factory_batch_id', fb.factory_batch_id,
        'factory_code', b.factory_code,
        'amount', fb.amount,
        'currency', fb.currency,
        'note', fb.note,
        'payments', coalesce((
            select jsonb_agg(jsonb_build_object(
                'kind', bp.kind,
                'amount', bp.amount,
                'paid_on', bp.paid_on,
                'method', bp.method,
                'note', bp.note
            ) order by bp.paid_on nulls last, bp.created_at)
            from public.factory_bill_payments as bp
            where bp.bill_id = fb.id
        ), '[]'::jsonb)
    ) order by b.factory_code), '[]'::jsonb)
    from public.factory_bills as fb
    join public.factory_batches as b on b.id = fb.factory_batch_id
    join public.orders as o on o.id = fb.order_id
    join public.customers as c on c.id = o.customer_id and c.active = true
    where o.share_token = p_token;
$$;

revoke all on function public.get_shared_factory_bills(uuid) from public;
grant execute on function public.get_shared_factory_bills(uuid) to anon, authenticated;

-- 客户账单新增：已付定金、手工订单状态；对客尾款只登记金额与日期。
alter table public.factory_bills
    add column if not exists customer_deposit numeric
        constraint factory_bills_deposit_check check (customer_deposit is null or customer_deposit >= 0);
alter table public.factory_bills
    add column if not exists order_status text;
alter table public.factory_bills
    add column if not exists deposit_slip_file_id uuid references public.order_files(id) on delete set null;
alter table public.factory_bill_payments
    add column if not exists slip_file_id uuid references public.order_files(id) on delete set null;
alter table public.factory_bills
    drop constraint if exists factory_bills_status_check;
alter table public.factory_bills
    add constraint factory_bills_status_check
    check (order_status is null or order_status in ('production_pending', 'production_done', 'shipped_all', 'shipped_partial', 'completed'));

-- 客户对账链接：每个订单一个独立令牌，与进度分享令牌分开。
alter table public.orders
    add column if not exists bill_token uuid not null default gen_random_uuid();
create unique index if not exists orders_bill_token_key
    on public.orders (bill_token);

-- 免登录客户对账页的数据入口：按订单返回各工厂对客金额、定金、尾款记录与状态。
create or replace function public.get_shared_order_bills(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    select jsonb_build_object(
        'order_number', o.order_number,
        'bills', coalesce((
            select jsonb_agg(jsonb_build_object(
                'factory_code', b.factory_code,
                'amount', fb.amount,
                'deposit', coalesce(fb.customer_deposit, 0),
                'deposit_slip_path', df.storage_path,
                'deposit_slip_name', df.original_name,
                'deposit_slip_mime', df.mime_type,
                'currency', fb.currency,
                'order_status', fb.order_status,
                'balance_paid', coalesce((
                    select sum(bp.amount)
                    from public.factory_bill_payments as bp
                    where bp.bill_id = fb.id
                ), 0),
                'payments', coalesce((
                    select jsonb_agg(jsonb_build_object(
                        'amount', bp.amount,
                        'paid_on', bp.paid_on,
                        'slip_path', pf.storage_path,
                        'slip_name', pf.original_name,
                        'slip_mime', pf.mime_type
                    ) order by bp.paid_on nulls last, bp.created_at)
                    from public.factory_bill_payments as bp
                    left join public.order_files as pf on pf.id = bp.slip_file_id
                    where bp.bill_id = fb.id
                ), '[]'::jsonb)
            ) order by b.factory_code)
            from public.factory_bills as fb
            join public.factory_batches as b on b.id = fb.factory_batch_id
            left join public.order_files as df on df.id = fb.deposit_slip_file_id
            where fb.order_id = o.id
        ), '[]'::jsonb)
    )
    from public.orders as o
    join public.customers as c on c.id = o.customer_id and c.active = true
    where o.bill_token = p_token;
$$;

revoke all on function public.get_shared_order_bills(uuid) from public;
grant execute on function public.get_shared_order_bills(uuid) to anon, authenticated;

-- 客户总账链接：每个客户一个独立令牌，覆盖该客户全部订单。
alter table public.customers
    add column if not exists bill_token uuid not null default gen_random_uuid();
create unique index if not exists customers_bill_token_key
    on public.customers (bill_token);

-- 免登录客户总账：返回该客户全部订单及其工厂账单、定金、尾款记录。
create or replace function public.get_shared_customer_bills(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    select jsonb_build_object(
        'customer_name', c.company_name,
        'orders', coalesce((
            select jsonb_agg(jsonb_build_object(
                'order_number', o.order_number,
                'currency', o.currency,
                'order_total', o.total_amount,
                'bills', coalesce((
                    select jsonb_agg(jsonb_build_object(
                        'factory_code', b.factory_code,
                        'amount', fb.amount,
                        'deposit', coalesce(fb.customer_deposit, 0),
                        'deposit_slip_path', df.storage_path,
                        'deposit_slip_name', df.original_name,
                        'deposit_slip_mime', df.mime_type,
                        'currency', fb.currency,
                        'order_status', fb.order_status,
                        'balance_paid', coalesce((
                            select sum(bp.amount)
                            from public.factory_bill_payments as bp
                            where bp.bill_id = fb.id
                        ), 0),
                        'payments', coalesce((
                            select jsonb_agg(jsonb_build_object(
                                'amount', bp.amount,
                                'paid_on', bp.paid_on,
                                'slip_path', pf.storage_path,
                                'slip_name', pf.original_name,
                                'slip_mime', pf.mime_type
                            ) order by bp.paid_on nulls last, bp.created_at)
                            from public.factory_bill_payments as bp
                            left join public.order_files as pf on pf.id = bp.slip_file_id
                            where bp.bill_id = fb.id
                        ), '[]'::jsonb)
                    ) order by b.factory_code)
                    from public.factory_bills as fb
                    join public.factory_batches as b on b.id = fb.factory_batch_id
                    left join public.order_files as df on df.id = fb.deposit_slip_file_id
                    where fb.order_id = o.id
                ), '[]'::jsonb)
            ) order by o.order_number)
            from public.orders as o
            where o.customer_id = c.id
        ), '[]'::jsonb)
    )
    from public.customers as c
    where c.bill_token = p_token and c.active = true;
$$;

revoke all on function public.get_shared_customer_bills(uuid) from public;
grant execute on function public.get_shared_customer_bills(uuid) to anon, authenticated;

-- ============================================================
-- 统一账目（工厂 + 客户一起录）：结算单补字段、流水支持让利抵扣
-- ============================================================
alter table public.factory_settlements
    add column if not exists factory_name text;
alter table public.factory_settlements
    add column if not exists customer_amount numeric
        constraint factory_settlements_customer_check check (customer_amount is null or customer_amount >= 0);
alter table public.factory_settlements
    add column if not exists order_status text;

alter table public.factory_settlements
    drop constraint if exists factory_settlements_mode_check;
alter table public.factory_settlements
    add constraint factory_settlements_mode_check
    check (commission_mode in ('rebate', 'charge', 'rate', 'fixed'));

alter table public.factory_settlements
    drop constraint if exists factory_settlements_status_check;
alter table public.factory_settlements
    add constraint factory_settlements_status_check
    check (order_status is null or order_status in ('production_pending', 'production_done', 'shipped_all', 'shipped_partial', 'completed'));

alter table public.factory_payments
    drop constraint if exists factory_payments_kind_check;
alter table public.factory_payments
    add constraint factory_payments_kind_check
    check (kind in ('deposit', 'balance', 'other', 'discount'));

-- 客户流水可以挂到结算单，不再强制依赖旧的客户账单表。
alter table public.factory_bill_payments
    alter column bill_id drop not null;
alter table public.factory_bill_payments
    add column if not exists settlement_id uuid references public.factory_settlements(id) on delete cascade;
create index if not exists factory_bill_payments_settlement_idx
    on public.factory_bill_payments (settlement_id);

-- 工厂对账（统一账目版）：只返回应付、定金、让利、尾款与剩余，不暴露提点和客户价。
create or replace function public.get_shared_ledger_factory(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    with base as (
        select s.id,
               s.factory_name,
               b.factory_code,
               s.currency,
               s.contract_amount,
               coalesce(s.commission_amount, s.contract_amount * s.commission_rate / 100) as commission
        from public.factory_settlements as s
        join public.factory_batches as b on b.id = s.factory_batch_id
        where s.share_token = p_token
    ),
    sums as (
        select p.settlement_id,
               coalesce(sum(case when p.kind = 'deposit' then p.amount else 0 end), 0) as deposit,
               coalesce(sum(case when p.kind = 'discount' then p.amount else 0 end), 0) as discount,
               coalesce(sum(case when p.kind in ('balance', 'other') then p.amount else 0 end), 0) as balance,
               coalesce(sum(p.amount), 0) as paid
        from public.factory_payments as p
        join base as x on x.id = p.settlement_id
        group by p.settlement_id
    )
    select jsonb_build_object(
        'factory_name', base.factory_name,
        'factory_code', base.factory_code,
        'currency', base.currency,
        'contract', base.contract_amount,
        'payable', case
            when base.contract_amount is null then null
            else base.contract_amount - coalesce(base.commission, 0)
        end,
        'deposit', coalesce(sums.deposit, 0),
        'discount', coalesce(sums.discount, 0),
        'balance', coalesce(sums.balance, 0),
        'paid', coalesce(sums.paid, 0),
        'outstanding', case
            when base.contract_amount is null then null
            else base.contract_amount - coalesce(base.commission, 0) - coalesce(sums.paid, 0)
        end,
        'payments', coalesce((
            select jsonb_agg(jsonb_build_object(
                'kind', p.kind,
                'amount', p.amount,
                'paid_on', p.paid_on,
                'method', p.method,
                'slip_path', f.storage_path,
                'slip_name', f.original_name,
                'slip_mime', f.mime_type
            ) order by p.paid_on nulls last, p.created_at)
            from public.factory_payments as p
            left join public.order_files as f on f.id = p.slip_file_id
            where p.settlement_id = base.id
        ), '[]'::jsonb)
    )
    from base
    left join sums on sums.settlement_id = base.id;
$$;

revoke all on function public.get_shared_ledger_factory(uuid) from public;
grant execute on function public.get_shared_ledger_factory(uuid) to anon, authenticated;

-- 客户对账（统一账目版）：客户 ↔ 我，只含对客金额与客户打款，不含工厂信息。
create or replace function public.get_shared_ledger_customer(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    select jsonb_build_object(
        'customer_name', c.company_name,
        'orders', coalesce((
            select jsonb_agg(jsonb_build_object(
                'order_number', o.order_number,
                'currency', o.currency,
                'customer_amount', coalesce((
                    select sum(s.customer_amount)
                    from public.factory_settlements as s
                    where s.order_id = o.id
                ), 0),
                'order_status', (
                    select s.order_status
                    from public.factory_settlements as s
                    where s.order_id = o.id and s.order_status is not null
                    order by s.created_at
                    limit 1
                ),
                'payments', coalesce((
                    select jsonb_agg(jsonb_build_object(
                        'amount', bp.amount,
                        'paid_on', bp.paid_on,
                        'slip_path', f.storage_path,
                        'slip_name', f.original_name,
                        'slip_mime', f.mime_type
                    ) order by bp.paid_on nulls last, bp.created_at)
                    from public.factory_bill_payments as bp
                    left join public.order_files as f on f.id = bp.slip_file_id
                    where bp.order_id = o.id and bp.kind <> 'discount'
                ), '[]'::jsonb)
            ) order by o.order_number)
            from public.orders as o
            where o.customer_id = c.id
        ), '[]'::jsonb)
    )
    from public.customers as c
    where c.bill_token = p_token and c.active = true;
$$;

revoke all on function public.get_shared_ledger_customer(uuid) from public;
grant execute on function public.get_shared_ledger_customer(uuid) to anon, authenticated;

-- 免登录分享页的唯一数据入口。只返回分享标识对应订单的客户可见内容；
-- 草稿进度及其文件不会返回，其他客户订单也无法通过此函数查询。
create or replace function public.get_shared_order(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    with shared as (
        select o.*
        from public.orders as o
        join public.customers as c on c.id = o.customer_id and c.active = true
        where o.share_token = p_token
        limit 1
    )
    select jsonb_build_object(
        'order', (
            select jsonb_build_object(
                'id', s.id,
                'customer_id', s.customer_id,
                'order_number', s.order_number,
                'client_order_number', s.client_order_number,
                'pi_number', s.pi_number,
                'status', s.status,
                'confirmed_on', s.confirmed_on,
                'currency', s.currency,
                'incoterm', s.incoterm,
                'deposit_percent', s.deposit_percent,
                'total_amount', s.total_amount,
                'planned_inspection_on', s.planned_inspection_on,
                'planned_loading_on', s.planned_loading_on,
                'notes_en', s.notes_en,
                'notes_ar', s.notes_ar,
                'company_name', c.company_name,
                'logo_url', c.logo_url
            )
            from shared as s
            join public.customers as c on c.id = s.customer_id
        ),
        'batches', coalesce((
            select jsonb_agg(jsonb_build_object(
                'id', b.id, 'order_id', b.order_id, 'factory_code', b.factory_code
            ) order by b.factory_code)
            from public.factory_batches as b
            where exists (select 1 from shared as s where s.id = b.order_id)
        ), '[]'::jsonb),
        'items', coalesce((
            select jsonb_agg(jsonb_build_object(
                'id', i.id,
                'order_id', i.order_id,
                'factory_batch_id', i.factory_batch_id,
                'model', i.model,
                'description_en', i.description_en,
                'description_ar', i.description_ar,
                'color', i.color,
                'wattage', i.wattage,
                'size_info', i.size_info,
                'quantity', i.quantity,
                'completed_quantity', i.completed_quantity,
                'unit', i.unit,
                'status', i.status
            ) order by i.model)
            from public.order_items as i
            where exists (select 1 from shared as s where s.id = i.order_id)
        ), '[]'::jsonb),
        'updates', coalesce((
            select jsonb_agg(jsonb_build_object(
                'id', u.id,
                'order_id', u.order_id,
                'factory_batch_id', u.factory_batch_id,
                'stage', u.stage,
                'title_en', u.title_en,
                'title_ar', u.title_ar,
                'note_en', u.note_en,
                'note_ar', u.note_ar,
                'occurred_on', u.occurred_on,
                'published_at', u.published_at,
                'created_at', u.created_at
            ) order by u.occurred_on nulls first, u.created_at)
            from public.progress_updates as u
            where u.published_at is not null
              and exists (select 1 from shared as s where s.id = u.order_id)
        ), '[]'::jsonb),
        'links', coalesce((
            select jsonb_agg(jsonb_build_object(
                'progress_update_id', l.progress_update_id,
                'order_item_id', l.order_item_id
            ))
            from public.progress_update_items as l
            join public.progress_updates as u
              on u.id = l.progress_update_id and u.published_at is not null
            where exists (select 1 from shared as s where s.id = u.order_id)
        ), '[]'::jsonb),
        'files', coalesce((
            select jsonb_agg(jsonb_build_object(
                'id', f.id,
                'order_id', f.order_id,
                'progress_update_id', f.progress_update_id,
                'kind', f.kind,
                'storage_path', f.storage_path,
                'original_name', f.original_name,
                'mime_type', f.mime_type,
                'size_bytes', f.size_bytes,
                'created_at', f.created_at
            ) order by f.created_at)
            from public.order_files as f
            where exists (select 1 from shared as s where s.id = f.order_id)
              and f.visibility = 'customer'
              and (
                  f.progress_update_id is null
                  or exists (
                      select 1 from public.progress_updates as u
                      where u.id = f.progress_update_id and u.published_at is not null
                  )
              )
        ), '[]'::jsonb),
        'shipments', coalesce((
            select jsonb_agg(jsonb_build_object(
                'id', sh.id,
                'order_id', sh.order_id,
                'vessel_name', sh.vessel_name,
                'voyage', sh.voyage,
                'container_no', sh.container_no,
                'bl_no', sh.bl_no,
                'etd', sh.etd,
                'eta', sh.eta,
                'current_location', sh.current_location,
                'carrier_tracking_url', sh.carrier_tracking_url,
                'status', sh.status,
                'last_updated', sh.last_updated
            ) order by sh.last_updated desc)
            from public.shipments as sh
            where exists (select 1 from shared as s where s.id = sh.order_id)
        ), '[]'::jsonb),
        'payments', coalesce((
            select jsonb_agg(jsonb_build_object(
                'id', p.id,
                'order_id', p.order_id,
                'kind', p.kind,
                'amount', p.amount,
                'currency', p.currency,
                'paid_on', p.paid_on,
                'method', p.method,
                'reference', p.reference,
                'note_en', p.note_en,
                'note_ar', p.note_ar,
                'note_ru', p.note_ru,
                'slip_path', f.storage_path,
                'slip_name', f.original_name,
                'slip_mime', f.mime_type
            ) order by p.paid_on nulls last, p.created_at)
            from public.order_payments as p
            left join public.order_files as f on f.id = p.slip_file_id
            where exists (select 1 from shared as s where s.id = p.order_id)
        ), '[]'::jsonb)
    );
$$;

revoke all on function public.get_shared_order(uuid) from public;
grant execute on function public.get_shared_order(uuid) to anon, authenticated;

-- 售后表单创建工单；客户页面只通过工单号读取处理状态，不开放工单列表。
create table if not exists public.after_sales_claims (
    id uuid primary key default gen_random_uuid(),
    claim_id text not null unique,
    submitted_on date not null default current_date,
    customer_name text not null,
    company_name text not null,
    country text not null,
    order_reference text not null,
    product_reference text not null,
    quantity_affected text not null,
    issue_type text not null,
    description text,
    status text not null default 'received'
        constraint after_sales_claims_status_check check (
            status in ('received', 'assessing', 'parts_replacement', 'replacement_shipped', 'resolved')
        ),
    note_en text,
    note_ar text,
    note_ru text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists after_sales_claims_created_at_idx
    on public.after_sales_claims (created_at desc);

alter table public.after_sales_claims enable row level security;

drop trigger if exists after_sales_claims_set_updated_at on public.after_sales_claims;
create trigger after_sales_claims_set_updated_at
    before update on public.after_sales_claims
    for each row execute function public.set_updated_at();

drop policy if exists after_sales_claims_admin_all on public.after_sales_claims;
create policy after_sales_claims_admin_all
    on public.after_sales_claims for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

-- 网站访客只能新建“已收到”状态的工单，不能读取或修改其他工单。
drop policy if exists after_sales_claims_anon_insert on public.after_sales_claims;
create policy after_sales_claims_anon_insert
    on public.after_sales_claims for insert to anon
    with check (
        status = 'received'
        and note_en is null and note_ar is null and note_ru is null
        and char_length(claim_id) <= 40
        and char_length(customer_name) <= 80
        and char_length(company_name) <= 120
        and char_length(country) <= 120
        and char_length(order_reference) <= 60
        and char_length(product_reference) <= 120
        and char_length(quantity_affected) <= 20
        and char_length(issue_type) <= 160
        and (description is null or char_length(description) <= 600)
    );

create or replace function public.get_after_sales_claim(p_claim_id text)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    select jsonb_build_object(
        'claim_id', c.claim_id,
        'submitted_on', c.submitted_on,
        'status', c.status,
        'note_en', c.note_en,
        'note_ar', c.note_ar,
        'note_ru', c.note_ru,
        'updated_at', c.updated_at
    )
    from public.after_sales_claims as c
    where c.claim_id = p_claim_id
    limit 1;
$$;

revoke all on function public.get_after_sales_claim(text) from public;
grant execute on function public.get_after_sales_claim(text) to anon, authenticated;

grant select, insert, update, delete on public.after_sales_claims to authenticated;
grant insert on public.after_sales_claims to anon;
revoke select, update, delete on public.after_sales_claims from anon;

-- 付款记录只允许登录客户读取、管理员维护；匿名分享页通过 get_shared_order 读取。
grant select, insert, update, delete on public.order_payments to authenticated;
revoke all on public.order_payments from anon;

-- 工厂账目（内部）：每个工厂批次一条结算单，记录工厂总款、提点与币种。
create table if not exists public.factory_settlements (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.orders(id) on delete cascade,
    factory_batch_id uuid not null references public.factory_batches(id) on delete cascade,
    contract_amount numeric
        constraint factory_settlements_contract_check check (contract_amount is null or contract_amount >= 0),
    deposit_amount numeric
        constraint factory_settlements_deposit_check check (deposit_amount is null or deposit_amount >= 0),
    commission_rate numeric not null default 0
        constraint factory_settlements_rate_check check (commission_rate >= 0 and commission_rate <= 100),
    commission_mode text not null default 'rebate'
        constraint factory_settlements_mode_check check (commission_mode in ('rebate', 'charge')),
    commission_amount numeric
        constraint factory_settlements_commission_check check (commission_amount is null or commission_amount >= 0),
    currency text not null default 'CNY',
    note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint factory_settlements_batch_key unique (factory_batch_id)
);

create index if not exists factory_settlements_order_idx
    on public.factory_settlements (order_id);

-- 工厂付款批次：时间、金额、方式、参考号与内部水单。
create table if not exists public.factory_payments (
    id uuid primary key default gen_random_uuid(),
    settlement_id uuid not null references public.factory_settlements(id) on delete cascade,
    amount numeric not null
        constraint factory_payments_amount_check check (amount > 0),
    paid_on date,
    method text,
    reference text,
    note text,
    slip_file_id uuid references public.order_files(id) on delete set null,
    created_at timestamptz not null default now()
);

create index if not exists factory_payments_settlement_idx
    on public.factory_payments (settlement_id, paid_on);

alter table public.factory_settlements enable row level security;
alter table public.factory_payments enable row level security;

drop trigger if exists factory_settlements_set_updated_at on public.factory_settlements;
create trigger factory_settlements_set_updated_at
    before update on public.factory_settlements
    for each row execute function public.set_updated_at();

-- 工厂账目仅管理员可读写；客户与匿名访问一律不可见。
drop policy if exists factory_settlements_admin_all on public.factory_settlements;
create policy factory_settlements_admin_all
    on public.factory_settlements for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

drop policy if exists factory_payments_admin_all on public.factory_payments;
create policy factory_payments_admin_all
    on public.factory_payments for all to authenticated
    using (public.is_admin())
    with check (public.is_admin());

grant select, insert, update, delete on public.factory_settlements to authenticated;
grant select, insert, update, delete on public.factory_payments to authenticated;
revoke all on public.factory_settlements from anon;
revoke all on public.factory_payments from anon;

-- 工厂对账分享：每份结算单一个不可猜测的令牌，可发给工厂核对装柜前付款。
alter table public.factory_settlements
    add column if not exists share_token uuid not null default gen_random_uuid();
create unique index if not exists factory_settlements_share_token_key
    on public.factory_settlements (share_token);

-- 工厂付款区分定金、尾款与其他，便于对账页分类汇总。
alter table public.factory_payments
    add column if not exists kind text not null default 'deposit';
alter table public.factory_payments
    drop constraint if exists factory_payments_kind_check;
alter table public.factory_payments
    add constraint factory_payments_kind_check
    check (kind in ('deposit', 'balance', 'other', 'discount'));

-- 工厂结算新增“定金”手填金额；应付 = 总额 − 提点金额。
alter table public.factory_settlements
    add column if not exists deposit_amount numeric
        constraint factory_settlements_deposit_check check (deposit_amount is null or deposit_amount >= 0);
alter table public.factory_settlements
    add column if not exists deposit_slip_file_id uuid references public.order_files(id) on delete set null;

-- 免登录工厂对账：返回工厂名称、总款、定金、提点、尾款记录与剩余尾款。
-- 不返回内部备注、客户订单号或客户金额；令牌不对则返回空。
create or replace function public.get_shared_factory_settlement(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
set row_security = off
as $$
    with base as (
        select s.id,
               s.contract_amount,
               s.deposit_amount,
               s.currency,
               b.factory_code,
               df.storage_path as deposit_slip_path,
               df.original_name as deposit_slip_name,
               df.mime_type as deposit_slip_mime,
               coalesce(s.commission_amount, s.contract_amount * s.commission_rate / 100) as commission
        from public.factory_settlements as s
        join public.factory_batches as b on b.id = s.factory_batch_id
        left join public.order_files as df on df.id = s.deposit_slip_file_id
        where s.share_token = p_token
    ),
    pays as (
        select p.settlement_id, sum(p.amount) as balance_paid
        from public.factory_payments as p
        join base as x on x.id = p.settlement_id
        group by p.settlement_id
    )
    select jsonb_build_object(
        'factory_code', base.factory_code,
        'currency', base.currency,
        'contract', base.contract_amount,
        'deposit', coalesce(base.deposit_amount, 0),
        'deposit_slip_path', base.deposit_slip_path,
        'deposit_slip_name', base.deposit_slip_name,
        'deposit_slip_mime', base.deposit_slip_mime,
        'commission', base.commission,
        'payable', case
            when base.contract_amount is null then null
            else base.contract_amount - coalesce(base.commission, 0)
        end,
        'balance_paid', coalesce(pays.balance_paid, 0),
        'paid', coalesce(base.deposit_amount, 0) + coalesce(pays.balance_paid, 0),
        'outstanding', case
            when base.contract_amount is null then null
            else base.contract_amount - coalesce(base.commission, 0)
                 - coalesce(base.deposit_amount, 0) - coalesce(pays.balance_paid, 0)
        end,
        'payments', coalesce((
            select jsonb_agg(jsonb_build_object(
                'paid_on', p.paid_on,
                'amount', p.amount,
                'kind', p.kind,
                'method', p.method,
                'reference', p.reference,
                'slip_path', f.storage_path,
                'slip_name', f.original_name,
                'slip_mime', f.mime_type
            ) order by p.paid_on nulls last, p.created_at)
            from public.factory_payments as p
            left join public.order_files as f on f.id = p.slip_file_id
            where p.settlement_id = base.id
        ), '[]'::jsonb)
    )
    from base
    left join pays on pays.settlement_id = base.id;
$$;

revoke all on function public.get_shared_factory_settlement(uuid) from public;
grant execute on function public.get_shared_factory_settlement(uuid) to anon, authenticated;



commit;

-- 分享链接内的照片和单据需要可直接打开。对象路径含订单 UUID 和随机 UUID，
-- 不公开展示文件列表；只有取得订单分享链接的人能取得这些文件地址。
-- 若此行提示权限不足，请在 Storage → order-files → Settings 开启 Public bucket。
update storage.buckets set public = true where id = 'order-files';
