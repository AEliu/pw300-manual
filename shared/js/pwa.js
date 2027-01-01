/* Shared ManualKit PWA Registration, Install Prompt & Offline Notices */
window.ManualKit = window.ManualKit || {};

(() => {
  const MK = window.ManualKit;

  MK.initPwa = (swPath = "./sw.js") => {
    const installBtn = document.getElementById("installBtn");
    let deferredPrompt = null;

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });

    if (installBtn) {
      installBtn.addEventListener("click", async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        try { await deferredPrompt.userChoice; } catch (err) {}
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    }

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      if (installBtn) installBtn.hidden = true;
      MK.showToast("已安装到主屏幕，可离线查阅。");
    });

    window.addEventListener("offline", () => MK.showToast("当前处于离线模式，已使用本地缓存。"));
    window.addEventListener("online", () => MK.showToast("网络已恢复连接。"));

    const canRegisterSw = "serviceWorker" in navigator &&
      (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1");

    if (canRegisterSw) {
      const hadController = !!navigator.serviceWorker.controller;
      window.addEventListener("load", () => {
        navigator.serviceWorker.register(swPath).catch(() => {});
      });
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (hadController) {
          MK.showToast("说明书内容已更新", "刷新", () => location.reload());
        }
      });
    }
  };
})();
