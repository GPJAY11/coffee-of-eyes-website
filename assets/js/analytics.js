/* COE-WEBSITE-ANALYTICS-001 V1.1 全站追蹤
   隱私：不收集姓名/Email/IP/精確位置；只送匿名隨機 visitor_id、頁面路徑、
   referrer 網域、UTM、裝置類型。尊重 DNT；localStorage coe_analytics_optout=1 停用。
   上線前：將 ENDPOINT 換成 Lin 授權部署的 GAS Web App /exec，並在官網加隱私告知。 */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbynFmtMp9o_9lZTDH_3Wjqy9OaI-OrgVKUfgfv523qSrR3eQUEHawH8orwq3Q0uByFL/exec'; // 待 Lin 授權部署後填入
  if (!ENDPOINT || ENDPOINT.indexOf('REPLACE') === 0) return; // 未設定不送出
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  try { if (localStorage.getItem('coe_analytics_optout') === '1') return; } catch (e) {}

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function store(k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
  function save(k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }

  var visitorId = store('coe_visitor_id');
  var isNewVisitor = !visitorId;
  if (!visitorId) { visitorId = uuid(); save('coe_visitor_id', visitorId); save('coe_first_seen', new Date().toISOString()); }
  var sessionId = store('coe_session_id', true);
  if (!sessionId) { sessionId = uuid(); save('coe_session_id', sessionId, true); }

  var ua = navigator.userAgent || '';
  if (navigator.webdriver || /bot|crawler|spider|headless|lighthouse|preview/i.test(ua)) return; // 機器人/爬蟲不計
  var device = /iPad|Tablet/i.test(ua) ? 'tablet' : (/Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop');
  var refHost = '';
  try { if (document.referrer) refHost = new URL(document.referrer).hostname; } catch (e) {}
  if (refHost === location.hostname) refHost = ''; // 站內跳轉不算外部來源
  var q = new URLSearchParams(location.search);

  var payload = {
    event_id: uuid(),               // 後端去重鍵：同一事件重送不重複寫入
    event_type: 'pageview',
    visitor_id: visitorId,          // 後端加鹽雜湊後才存，不存原值
    session_id: sessionId,
    is_new_visitor: isNewVisitor,
    page_path: location.pathname,   // 不送 query 全文，避免個資外洩
    page_title: (document.title || '').slice(0, 120),
    referrer_host: refHost,
    utm_source: (q.get('utm_source') || '').slice(0, 60),
    utm_medium: (q.get('utm_medium') || '').slice(0, 60),
    utm_campaign: (q.get('utm_campaign') || '').slice(0, 60),
    device: device,
    language: (navigator.language || '').slice(0, 20),
    screen_bucket: window.innerWidth < 768 ? 'mobile' : (window.innerWidth < 1200 ? 'tablet' : 'desktop'),
    client_ts: new Date().toISOString()
  };
  var body = JSON.stringify(payload);
  // text/plain 避免 CORS preflight；sendBeacon 失敗才用 fetch keepalive
  var ok = false;
  try { ok = navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain;charset=utf-8' })); } catch (e) {}
  if (!ok && window.fetch) {
    fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }).catch(function () {});
  }
})();
