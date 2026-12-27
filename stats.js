// إحصاء زوار PITA TV: نبضة واحدة عند فتح الصفحة.
// لا كوكيز، لا تتبع عبر المواقع، ولا تعطيل للصفحة إن فشلت النبضة.
(function () {
  if (window.__pitaStatsSent) return;
  window.__pitaStatsSent = true;
  var url = "https://pita-proxy.khaled26101992.workers.dev/stats/hit";
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob(["1"], { type: "text/plain" }));
    } else if (window.fetch) {
      fetch(url, { method: "POST", body: "1", keepalive: true, credentials: "omit" }).catch(function () {});
    }
  } catch (e) { /* الإحصاء لا يعطّل المشاهدة أبدًا */ }
})();
