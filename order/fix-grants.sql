-- 修复「登录成功但订单加载失败」：表级授权缺失导致 42501 permission denied。
-- 在 Supabase Dashboard → SQL Editor 整段粘贴执行即可，可重复执行。

begin;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;
grant execute on all functions in schema public to anon, authenticated;
alter default privileges in schema public
    grant select, insert, update, delete on tables to authenticated;

commit;

-- 可选：把你自己设为管理员（把邮箱换成你的登录邮箱）。
-- update public.profiles as p
-- set role = 'admin'
-- from auth.users as u
-- where u.id = p.user_id
--   and lower(u.email) = lower('1170315241@qq.com');

-- 执行后自检：下面三条应返回 false（未登录时不报权限错误）。
-- select has_table_privilege('authenticated', 'public.orders', 'select');
