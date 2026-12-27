/* 最小 Service Worker：只为满足“安装到桌面”的可安装条件。
   不做缓存，所有请求照常走网络，避免后台数据或脚本被旧缓存覆盖。 */
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {
  /* 保留空的 fetch 监听，让浏览器认为应用可安装。 */
});
