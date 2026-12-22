/* 只保存 Supabase 项目的公开地址和 publishable key。
   这两项本来就是给浏览器用的公开标识，真正权限由数据库 RLS 控制。
   service role / secret key 绝不能写入这里。 */
window.AOFANDISI_ORDER_CONFIG = {
  supabaseUrl: 'https://lkdbssbcitcsimhnaleg.supabase.co',
  supabaseAnonKey: 'sb_publishable_aOtvlwbR1ufqXDJb3Z5Vow_JNFY7vU6'
};
