(function () {
  // Register Service Worker for offline caching & Android/iOS PWA install
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandalone) return; // Already installed as an app!

  let deferredPrompt = null;
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);

  // Inject floating Install Modal once
  const modal = document.createElement("div");
  modal.id = "pwa-install-modal";
  modal.className = "modal-backdrop";
  modal.innerHTML = `
    <div class="modal-box space-y-4 text-center anim-pop" style="max-width:440px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h2 style="margin:0; font-size:18px; font-weight:800;">📲 تثبيت تطبيق YayTalk Kids</h2>
        <button id="pwa-close-btn" type="button" class="gbtn gbtn-white gbtn-sm">✕</button>
      </div>
      <div style="display:flex; justify-content:center;">
        <img src="./icons/icon-180.png" alt="أيقونة التطبيق" style="width:88px; height:88px; border-radius:22px; box-shadow:0 8px 20px rgba(37,99,235,0.25);" />
      </div>
      <p style="margin:0; font-size:14px; color:#475569; line-height:1.6;">
        ثبّت <strong>ياي تالك للأطفال</strong> على شاشة الجوال ليفتح بملء الشاشة بأيقونة يايّا ويعمل بسرعة فائقة كأي تطبيق رسمي!
      </p>
      <div id="pwa-steps-box" style="text-align:right; background:#f8fafc; border:2px solid #e2e8f0; border-radius:18px; padding:14px; font-size:13.5px; line-height:1.8;"></div>
      <button id="pwa-native-install-btn" type="button" class="gbtn gbtn-green gbtn-lg w-full hidden">
        📲 تثبيت التطبيق الآن بضغطة واحدة!
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  const stepsBox = modal.querySelector("#pwa-steps-box");
  const nativeBtn = modal.querySelector("#pwa-native-install-btn");

  function renderSteps() {
    if (deferredPrompt) {
      nativeBtn.classList.remove("hidden");
      stepsBox.innerHTML = `
        <div><strong>✅ جهازك يدعم التثبيت الفوري!</strong></div>
        <div>اضغط الزر الأخضر بالأسفل وسيُثبّت التطبيق فوراً على شاشة جهازك مع أيقونة يايّا الجميلة.</div>
      `;
    } else if (isIOS) {
      nativeBtn.classList.add("hidden");
      stepsBox.innerHTML = `
        <div style="font-weight:800; color:#1d4ed8; margin-bottom:4px;">📱 خطوات التثبيت على آيفون وآيباد (Safari):</div>
        <div>1️⃣ تأكد أنك فتحت الرابط في متصفح <strong>Safari</strong>.</div>
        <div>2️⃣ اضغط على زر <strong>المشاركة ⬆️</strong> (المربع الذي يخرج منه سهم بالأسفل).</div>
        <div>3️⃣ انزل للأسفل واختر <strong>«إضافة إلى الشاشة الرئيسية» ➕</strong> ثم اضغط <strong>«إضافة»</strong>!</div>
      `;
    } else if (isAndroid) {
      nativeBtn.classList.add("hidden");
      stepsBox.innerHTML = `
        <div style="font-weight:800; color:#15803d; margin-bottom:4px;">🤖 خطوات التثبيت على أندرويد (Chrome):</div>
        <div>1️⃣ افتح الرابط في متصفح <strong>Google Chrome</strong>.</div>
        <div>2️⃣ اضغط على <strong>النقاط الثلاث ⋮</strong> في أعلى الزاوية.</div>
        <div>3️⃣ اختر <strong>«تثبيت التطبيق»</strong> أو <strong>«الإضافة إلى الشاشة الرئيسية»</strong>!</div>
      `;
    } else {
      nativeBtn.classList.add("hidden");
      stepsBox.innerHTML = `
        <div style="font-weight:800; color:#1d4ed8; margin-bottom:4px;">💻 التثبيت على الجوال أو الكمبيوتر:</div>
        <div>• على <strong>آيفون (Safari)</strong>: زر المشاركة ⬆️ ← <strong>إضافة إلى الشاشة الرئيسية ➕</strong>.</div>
        <div>• على <strong>أندرويد (Chrome)</strong>: القائمة ⋮ ← <strong>تثبيت التطبيق 📲</strong>.</div>
        <div>• على <strong>الكمبيوتر (Chrome/Edge)</strong>: أيقونة التثبيت في شريط العنوان بالأعلى.</div>
      `;
    }
  }

  window.openPwaInstallModal = function () {
    renderSteps();
    modal.classList.add("open");
  };

  modal.querySelector("#pwa-close-btn").addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });

  nativeBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) {}
    deferredPrompt = null;
    modal.classList.remove("open");
  });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.getElementById("btn-install-app");
    if (btn) btn.classList.remove("hidden");
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    const btn = document.getElementById("btn-install-app");
    if (btn) btn.classList.add("hidden");
    modal.classList.remove("open");
  });

  // Show the install button in header if present
  const btn = document.getElementById("btn-install-app");
  if (btn) {
    btn.classList.remove("hidden");
    btn.addEventListener("click", window.openPwaInstallModal);
  }
})();
