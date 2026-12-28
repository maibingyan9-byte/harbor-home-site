/* 极简水单上传页：安卓一加等机型在后台大页面里点“上传水单”会因内存过大被系统杀掉，
   这里用独立小页面完成选图/压缩/上传，成功后把结果写回 localStorage，交回后台读取。
   用法：slip-upload.html?order=<orders.id>&slot=lg-slip */
(function () {
  'use strict';

  const BUCKET = 'order-files';
  const MAX_EDGE = 1600;
  const JPEG_QUALITY = 0.82;
  // 与后台一致：后台只把很短的 refresh_token 存进 Cookie，页面被系统杀掉重启后可用它换回会话。
  const AUTH_COOKIE = 'aof_admin_rt';
  const SLOT_PREFIX = 'aof_slip_slot_';
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const params = new URLSearchParams(window.location.search);
  const orderId = String(params.get('order') || '').trim();
  const slot = String(params.get('slot') || '').trim() || 'lg-slip';

  const ui = {
    file: document.getElementById('file'),
    upload: document.getElementById('upload'),
    status: document.getElementById('status'),
    close: document.getElementById('close'),
    login: document.getElementById('login')
  };

  let client = null;
  let busy = false;
  let canUpload = false;

  function setStatus(text, tone) {
    ui.status.textContent = text || '';
    ui.status.className = tone ? 'is-' + tone : '';
  }

  // 尽量把 PostgREST / Storage 返回的错误对象拼成可读详情，方便用户截图反馈。
  function describe(error) {
    if (!error) return '未知错误（没有返回错误信息）。';
    const parts = [];
    const message = error.message || error.error_description || error.error || String(error);
    if (message) parts.push(String(message));
    if (error.statusCode) parts.push('HTTP ' + error.statusCode);
    if (error.code) parts.push('code: ' + error.code);
    if (error.hint) parts.push('hint: ' + error.hint);
    return parts.join('｜') || '未知错误。';
  }

  function isPdf(file) {
    return Boolean(file) && /\.pdf$/i.test(file.name) && (!file.type || file.type === 'application/pdf');
  }

  function isImage(file) {
    return Boolean(file) && Boolean(file.type) && file.type.indexOf('image/') === 0;
  }

  // 与后台同一规则：只保留字母数字、下划线与短横线，避免中文或空格造成路径异常。
  function safeFileName(name) {
    const original = String(name || 'file');
    const match = original.match(/\.[a-zA-Z0-9]{1,10}$/);
    const extension = match ? match[0].toLowerCase() : '';
    const withoutExtension = extension ? original.slice(0, -extension.length) : original;
    let base = withoutExtension.normalize('NFKD')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^[-_]+|[-_]+$/g, '')
      .slice(0, 100);
    if (!base) base = 'file';
    return base + extension;
  }

  // 部分手机内置浏览器没有 crypto.randomUUID，回退到手写 UUID。
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
      const random = Math.random() * 16 | 0;
      const value = char === 'x' ? random : (random & 0x3 | 0x8);
      return value.toString(16);
    });
  }

  // 图片压到长边 1600px、JPEG 0.82；PDF 与无法解码的文件原样返回。
  async function compressImage(file) {
    if (!file || !file.type || !file.type.startsWith('image/') || file.type === 'image/gif') return file;
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
      if (scale === 1 && file.size < 600 * 1024) {
        bitmap.close?.();
        return file;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
    } catch (error) {
      return file;
    }
  }

  function readAuthCookie() {
    const match = document.cookie.match(new RegExp('(?:^|; )' + AUTH_COOKIE + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }

  // 后台用 Cookie + localStorage 备份保管 refresh_token；本页刷新过令牌时同步写回，
  // 避免后台拿着旧令牌恢复会话失败而跳回登录页。
  function syncRefreshCookie(session) {
    const token = session && session.refresh_token;
    if (!token) return;
    try {
      const secure = window.location.protocol === 'https:' ? '; secure' : '';
      document.cookie = AUTH_COOKIE + '=' + encodeURIComponent(token)
        + '; path=/order; max-age=2592000; samesite=lax' + secure;
      window.localStorage.setItem('aof_admin_rt_backup', JSON.stringify({ refresh_token: token }));
    } catch (error) {
      /* 隐私模式等场景忽略 */
    }
  }

  // localStorage 里的会话丢失时（手机杀进程后常见），用后台写入的 refresh_token Cookie 换回会话。
  async function restoreFromCookie() {
    const token = readAuthCookie();
    if (!token) return null;
    try {
      const result = await client.auth.refreshSession({ refresh_token: token });
      if (result.error) return null;
      return (result.data && result.data.session) || null;
    } catch (error) {
      return null;
    }
  }

  async function currentSession() {
    const result = await client.auth.getSession();
    if (result.data && result.data.session) {
      syncRefreshCookie(result.data.session);
      return result.data.session;
    }
    const restored = await restoreFromCookie();
    syncRefreshCookie(restored);
    return restored;
  }

  function showLoginRequired() {
    canUpload = false;
    ui.upload.disabled = true;
    ui.login.hidden = false;
    setStatus('当前页面未检测到登录状态。', 'error');
  }

  function remember(meta) {
    try {
      // 按订单分开存：后台换订单后仍能找回本单刚上传的水单。
      window.localStorage.setItem(SLOT_PREFIX + slot + '-' + orderId, JSON.stringify(Object.assign({
        order: orderId
      }, meta)));
      return true;
    } catch (error) {
      return false;
    }
  }

  async function handleUpload() {
    if (busy || !canUpload || !client) return;
    const file = ui.file.files && ui.file.files[0];
    if (!file) {
      setStatus('请先选择水单文件。', 'error');
      return;
    }
    if (!isPdf(file) && !isImage(file)) {
      setStatus('只支持 PDF 或图片文件，请重新选择。', 'error');
      return;
    }

    busy = true;
    ui.upload.disabled = true;
    ui.file.disabled = true;
    try {
      setStatus('正在检查登录状态…');
      const session = await currentSession();
      if (!session) {
        showLoginRequired();
        return;
      }

      setStatus('正在压缩图片…');
      const uploadFile = await compressImage(file);
      const path = orderId + '/' + uuid() + '-' + safeFileName(uploadFile.name);

      setStatus('正在上传 ' + uploadFile.name + ' …');
      const uploaded = await client.storage.from(BUCKET).upload(path, uploadFile, {
        contentType: uploadFile.type || undefined,
        upsert: false
      });
      if (uploaded.error) throw uploaded.error;

      setStatus('正在写入文件记录…');
      const record = await client.from('order_files').insert({
        order_id: orderId,
        progress_update_id: null,
        kind: 'other',
        visibility: 'internal',
        original_name: file.name,
        mime_type: uploadFile.type || null,
        size_bytes: uploadFile.size,
        storage_path: path
      }).select('id').single();
      if (record.error) {
        // 记录写入失败时清掉已上传对象，避免桶里留下没有记录的孤儿文件。
        await client.storage.from(BUCKET).remove([path]);
        throw record.error;
      }

      const saved = remember({ id: record.data.id, name: file.name, path: path });
      ui.close.hidden = false;
      if (window.opener) {
        // 旧链接可能仍在新标签打开：上传完关闭本页即可。
        setStatus(saved
          ? '上传成功，正在返回后台…'
          : '上传成功（浏览器禁止写入本地存储，请回到后台重新选择该文件）。', 'ok');
        try {
          window.opener.focus();
          window.close();
        } catch (error) {
          /* 非脚本打开的页面无法关闭，保留“关闭页面”按钮 */
        }
        return;
      }
      // 同标签进入：上传完直接回后台，后台会按草稿恢复表单并带上这张水单。
      setStatus(saved ? '上传成功，正在返回后台…' : '上传成功，可返回后台继续。', 'ok');
      window.setTimeout(() => {
        window.location.replace('admin.html#ledger');
      }, 600);
    } catch (error) {
      setStatus('上传失败：' + describe(error) + '\n请检查网络后点击「上传」重试。', 'error');
    } finally {
      busy = false;
      ui.file.disabled = false;
      ui.upload.disabled = !canUpload;
    }
  }

  async function init() {
    ui.upload.disabled = true;
    ui.upload.addEventListener('click', handleUpload);
    ui.close.addEventListener('click', () => {
      try {
        window.close();
      } catch (error) {
        /* 忽略：部分浏览器不允许脚本关闭标签页 */
      }
    });

    if (!UUID_PATTERN.test(orderId)) {
      setStatus('链接无效：缺少或错误的 order 参数，请回到后台重新打开。', 'error');
      ui.file.disabled = true;
      return;
    }

    const config = window.AOFANDISI_ORDER_CONFIG || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      setStatus('Supabase 配置缺失，无法上传。', 'error');
      return;
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      setStatus('Supabase 浏览器库未能加载，请检查网络后刷新页面。', 'error');
      return;
    }

    try {
      client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      });
    } catch (error) {
      setStatus('Supabase 初始化失败：' + describe(error), 'error');
      return;
    }

    client.auth.onAuthStateChange((event, session) => {
      if (session) syncRefreshCookie(session);
    });

    setStatus('正在检查登录状态…');
    try {
      const session = await currentSession();
      if (!session) {
        showLoginRequired();
        return;
      }
      canUpload = true;
      ui.upload.disabled = false;
      setStatus('请选择水单文件（图片或 PDF），然后点击「上传」。');
    } catch (error) {
      // 认证检查本身出错（网络抖动等）时仍允许点击「上传」，由上传流程再次检查登录状态。
      canUpload = true;
      ui.upload.disabled = false;
      setStatus('无法验证登录状态：' + describe(error) + '，可点击「上传」重试。', 'error');
    }
  }

  init();
})();
