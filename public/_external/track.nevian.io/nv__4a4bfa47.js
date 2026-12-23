/*! Nevian nv.js v2 | workspace 67fb06a2 */
(function () { try { (function (cfg) {
'use strict';
var w = window, d = document, nav = navigator;
if (w.__bt_loaded) return;
w.__bt_loaded = true;
var ORIGIN = cfg.o;
var RE_BTK = /^[0-9a-f]{24}$/;
var RE_HEX64 = /^[0-9a-f]{64}$/;
var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
var SIG = ['btc', 'fbclid', 'gclid', 'ttclid', 'msclkid'].concat(UTM);
var RULES = cfg.rules || [];
var OP = cfg.op || [];
var HAS_PLACEHOLDER = /\{(?:btk|clickid)\}|%7B(?:btk|clickid)%7D/i;
var PLACEHOLDERS = /\{(?:btk|clickid)\}|%7B(?:btk|clickid)%7D/gi;
var CTA_PATH = /^\/(?:click(?:\/\d{1,2})?|preclick|e\/out)\/?$/;
var FIELDS = 'input[name="btk"],input[name="clickid"],input[data-bt-field]';
var NAMES = { ic: 'ic', initiatecheckout: 'ic', lead: 'lead', atc: 'atc', addtocart: 'atc', vc: 'vc', viewcontent: 'vc' };
var S = {
btk: null, layer: null, campaign: null, utm: {}, links: {}, sent: {}, once: {}, pending: [], waiting: [], viewSent: false, fb: '', mo: null,
pp: false, started: false, done: false, pd: null, refs: [], refWait: 0, orderSent: false, up: false,
confirmed: false, candidateBtk: null, messageId: null, clickPayload: null, source: null, expiredAckRetried: false
};
function noop() {}
function guard(fn) { return function () { try { return fn.apply(this, arguments); } catch (e) { return undefined; } }; }
function valid(v) { return typeof v === 'string' && RE_BTK.test(v) ? v : null; }
function nowSec() { return Math.floor(Date.now() / 1000); }
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function trim(s) { return String(s == null ? '' : s).replace(/^\s+|\s+$/g, ''); }
function storage(kind) {
try { var s = w[kind]; s.setItem('__bt', '1'); s.removeItem('__bt'); return s; } catch (e) { return null; }
}
var ss = storage('sessionStorage'), ls = storage('localStorage');
function sget(s, k) { try { return s ? s.getItem(k) : null; } catch (e) { return null; } }
function sset(s, k, v) { try { if (s) s.setItem(k, v); } catch (e) {} }
function cget(name) {
var parts = d.cookie ? d.cookie.split(';') : [];
for (var i = 0; i < parts.length; i++) {
var p = parts[i].replace(/^\s+/, ''), j = p.indexOf('=');
if (j > 0 && p.slice(0, j) === name) {
try { return decodeURIComponent(p.slice(j + 1)); } catch (e) { return p.slice(j + 1); }
}
}
return null;
}
function findRootDomain() {
var host = location.hostname.toLowerCase();
if (cfg.cd) {
var cd = String(cfg.cd).toLowerCase().replace(/^\./, '');
if (host === cd || host.slice(-(cd.length + 1)) === '.' + cd) return cd;
}
if (!host || host.indexOf('.') < 0 || /^[\d.]+$/.test(host) || host.indexOf(':') >= 0) return null;
var parts = host.split('.');
for (var i = parts.length - 2; i >= 0; i--) {
var cand = parts.slice(i).join('.');
d.cookie = '__bt_probe=1; path=/; domain=' + cand + '; SameSite=Lax';
if (cget('__bt_probe') === '1') {
d.cookie = '__bt_probe=; path=/; domain=' + cand + '; max-age=0; SameSite=Lax';
return cand;
}
}
return null;
}
var rootDomain = findRootDomain();
function cset(name, value, maxAge) {
var c = name + '=' + encodeURIComponent(value) + '; path=/; max-age=' + Math.max(0, Math.floor(maxAge)) + '; SameSite=Lax';
if (rootDomain) c += '; domain=' + rootDomain;
if (location.protocol === 'https:') c += '; Secure';
d.cookie = c;
}
function paramsOf(href) {
var o = {};
try { new URL(href).searchParams.forEach(function (v, k) { if (!own(o, k)) o[k] = v; }); } catch (e) {}
return o;
}
var Q = paramsOf(location.href);
function signature() {
var out = [];
for (var i = 0; i < SIG.length; i++) if (Q[SIG[i]]) out.push(SIG[i] + '=' + Q[SIG[i]]);
return out.join('&');
}
function hostOf(href) { try { return new URL(href, location.href).hostname; } catch (e) { return ''; } }
function dec(s) { return pdec(String(s).replace(/\+/g, ' ')); }
var PII = { email: 1, em: 1, he: 1, nv_em: 1, phone: 1, ph: 1, nv_ph: 1, phone_number: 1, phonenumber: 1, telephone: 1, tel: 1,
telefone: 1, celular: 1, cellphone: 1, mobile: 1, mobilephone: 1, mobile_number: 1, customer_phone: 1, billing_phone: 1, whatsapp: 1,
whatsapp_number: 1, wpp: 1, name: 1, full_name: 1, fullname: 1, first_name: 1, firstname: 1, last_name: 1, lastname: 1, fname: 1,
lname: 1, surname: 1, nome: 1, sobrenome: 1, cpf: 1, doc: 1, document: 1, zip: 1, zipcode: 1, postal_code: 1, cep: 1, address: 1,
cname: 1, cemail: 1, czip: 1, cphone: 1, phoneac: 1, contactno: 1, cel: 1, nombre: 1 };
var PII_PREFIX = ['address_', 'buyer_', 'customer_', 'billing_', 'shipping_'];
var PII_SUFFIX = ['first_name', 'last_name', 'firstname', 'lastname', '_email', '_phone'];
var PII_TOKEN = { email: 1, phone: 1, telefone: 1, fone: 1, tel: 1, telephone: 1, celular: 1, mobile: 1, whatsapp: 1, whats: 1, wpp: 1,
zap: 1, cpf: 1, cnpj: 1, cep: 1, zip: 1, zipcode: 1, surname: 1, sobrenome: 1, password: 1, senha: 1, pwd: 1, contactno: 1, telefono: 1,
movil: 1, cell: 1, apellido: 1, apellidos: 1, documento: 1, rg: 1, dni: 1, cuit: 1, cuil: 1, curp: 1, rut: 1, cardholder: 1 };
var PII_PART = ['full_name', 'fullname', 'first_name', 'firstname', 'last_name', 'lastname', 'phone_number', 'phonenumber', 'reminder_number',
'nome_completo', 'primeiro_nome', 'unique_link', 'nomecompleto', 'nombre_completo', 'nombrecompleto', 'ultimo_nome', 'ultimonome',
'given_name', 'givenname', 'family_name', 'familyname', 'middle_name', 'middlename'];
var TRACKING = { ad: 1, ads: 1, adset: 1, adgroup: 1, group: 1, campaign: 1, creative: 1, product: 1, offer: 1, event: 1, type: 1, site: 1,
source: 1, network: 1, placement: 1, page: 1, form: 1, list: 1, plan: 1, variant: 1, utm: 1, channel: 1, brand: 1, store: 1, shop: 1, app: 1,
keyword: 1, template: 1, step: 1, funnel: 1, video: 1, course: 1, item: 1 };
var NAMEW = { name: 1, nome: 1, nombre: 1 };
function bare(t) { return t.replace(/\d+$/, ''); }
function piiPart(k) {
if (own(PII, k) || own(PII, bare(k))) return true;
for (var pi = 0; pi < PII_PREFIX.length; pi++) if (k.indexOf(PII_PREFIX[pi]) === 0) return true;
for (var si = 0; si < PII_SUFFIX.length; si++) {
var at = k.length - PII_SUFFIX[si].length;
if (at >= 0 && k.indexOf(PII_SUFFIX[si], at) === at) return true;
}
var n = k.replace(/[^a-z0-9]+/g, '_'), toks = n.split('_'), named = false, other = false, loose = false;
for (var ti = 0; ti < toks.length; ti++) {
var tk = bare(toks[ti]);
if (!tk) continue;
if (own(PII_TOKEN, tk)) return true;
if (own(NAMEW, tk)) named = true;
else { other = true; if (!own(TRACKING, tk)) loose = true; }
}
for (var pj = 0; pj < PII_PART.length; pj++) if (n.indexOf(PII_PART[pj]) >= 0) return true;
return named && (!other || loose);
}
function piiName(k) {
if (piiPart(k)) return true;
var segs = k.split(/[[\].]+/), cnt = 0, hit = false;
for (var sj = 0; sj < segs.length; sj++) {
if (!segs[sj]) continue;
cnt++;
if (piiPart(segs[sj])) hit = true;
}
return cnt > 1 && hit;
}
var SECRET = { access_token: 1, refresh_token: 1, id_token: 1, code: 1, token: 1, ks: 1 };
function secretName(k) { return own(SECRET, k) || /(?:token|password|client_secret)$/.test(k.replace(/[^a-z0-9]+/g, '_')); }
var KEEP_ORDER = { transaction_id: 1, txid: 1, session_id: 1 };
var ORDER = {};
for (var oi = 0; oi < OP.length; oi++) if (!own(KEEP_ORDER, String(OP[oi]).toLowerCase())) ORDER[String(OP[oi]).toLowerCase()] = 1;
var RE_EMAIL_TOKEN = /[^\s@,;:<>()[\]{}"'\/\\|]+@[^\s@,;:<>()[\]{}"'\/\\|]+\.[^\s@,;:<>()[\]{}"'\/\\|.]+/;
function hasEmail(v) { return emailIn(v, true); }
function emailIn(v, b64) {
var d = String(v == null ? '' : v);
if (!d || d.length > 4000) return false;
for (var i = 0; ; i++) {
if (d.indexOf('@') >= 0 && RE_EMAIL_TOKEN.test(d)) return true;
if (i >= 3 || d.indexOf('%') < 0) break;
var n = decSeg(d);
if (n === d) break;
d = n;
}
return b64 && b64Email(d);
}
function b64Email(d) {
var runs = d.replace(/ /g, '+').match(/[A-Za-z0-9+\/_=-]{8,}/g);
if (!runs || typeof atob !== 'function') return false;
for (var ri = 0; ri < runs.length; ri++) {
var s = runs[ri].replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, ''), text;
if (s.indexOf('=') >= 0 || s.length % 4 === 1) continue;
while (s.length % 4) s += '=';
try { text = atob(s); } catch (e) { continue; }
if (text.length >= 6 && /^[\x20-\x7e\t\r\n]*$/.test(text) && emailIn(text, false)) return true;
}
return false;
}
function nestedPii(v) {
var d = String(v == null ? '' : v);
if (!d || d.length > 4000 || (d.indexOf('=') < 0 && d.indexOf('%') < 0)) return false;
for (var i = 0; ; i++) {
if (innerPii(d)) return true;
if (i >= 3 || d.indexOf('%') < 0) return false;
var n = decSeg(d);
if (n === d) return false;
d = n;
}
}
function innerPii(d) {
if (d.indexOf('=') < 0) return false;
var q = d.indexOf('?'), parts = (q >= 0 ? d.slice(q + 1) : d).split('&');
for (var i = 0; i < parts.length; i++) {
var j = parts[i].indexOf('=');
if (j <= 0) continue;
var k = trim(dec(parts[i].slice(0, j))).toLowerCase();
if (k && (piiName(k) || secretName(k))) return true;
}
return false;
}
function tooLong(v) { return String(v == null ? '' : v).length > 4000; }
function dropParam(name, value) {
var k = trim(name).toLowerCase();
return piiName(k) || secretName(k) || own(ORDER, k) || tooLong(value) || tooLong(name)
|| hasEmail(value) || hasEmail(name) || nestedPii(value);
}
function pdec(s) {
if (s.indexOf('%') < 0) return s;
try { return decodeURIComponent(s); } catch (e) {}
return s.replace(/(?:%[0-9a-fA-F]{2})+/g, function (run) {
try { return decodeURIComponent(run); } catch (e) {}
var out = '', i = 0, n = run.length / 3;
while (i < n) {
var ok = false;
for (var len = Math.min(4, n - i); len >= 1 && !ok; len--) {
try { out += decodeURIComponent(run.substr(i * 3, len * 3)); i += len; ok = true; } catch (e) {}
}
if (!ok) { out += run.substr(i * 3, 3); i++; }
}
return out;
});
}
function decSeg(s) { return pdec(s); }
function cleanPath(pathname) {
var segs = String(pathname || '/').split('/'), path = [];
for (var si = 0; si < segs.length; si++) if (si === 0 || !(tooLong(segs[si]) || hasEmail(decSeg(segs[si])))) path.push(segs[si]);
return path.join('/') || '/';
}
function cleanHref(href) {
if (!href) return null;
var u;
try { u = new URL(href); } catch (e) { return null; }
if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
var parts = u.search ? u.search.slice(1).split('&') : [], kept = [];
for (var i = 0; i < parts.length; i++) {
var p = parts[i], j = p.indexOf('=');
if (!p) continue;
if (!dropParam(dec(j < 0 ? p : p.slice(0, j)), dec(j < 0 ? '' : p.slice(j + 1)))) kept.push(p);
}
return u.origin + cleanPath(u.pathname) + (kept.length ? '?' + kept.join('&') : '');
}
function request(path, body, cb, keepalive) {
var done = false, data = JSON.stringify(body);
function finish(j, status, response) { if (!done) { done = true; try { cb(j, status || 0, response || null); } catch (e) {} } }
setTimeout(guard(function () { finish(null, 0); }), 8000);
if (w.fetch) {
w.fetch(ORIGIN + path, { method: 'POST', body: data, headers: { 'Content-Type': 'text/plain' }, credentials: 'omit', mode: 'cors', keepalive: !!keepalive })
.then(function (r) { return r.ok && r.status !== 204 ? r.json().then(function (j) { finish(j, r.status, r); }) : finish(null, r.status, r); })
.catch(function () { finish(null, 0); });
} else {
var x = new XMLHttpRequest();
x.open('POST', ORIGIN + path, true);
x.setRequestHeader('Content-Type', 'text/plain');
x.onreadystatechange = guard(function () {
if (x.readyState !== 4) return;
var j = null;
try { j = x.status >= 200 && x.status < 300 ? JSON.parse(x.responseText) : null; } catch (e) {}
finish(j, x.status, { headers: { get: function (name) { try { return x.getResponseHeader(name); } catch (e) { return null; } } } });
});
x.onerror = function () { finish(null, 0); };
x.send(data);
}
}
var KEEPALIVE = !!(w.fetch && w.Request && 'keepalive' in w.Request.prototype);
function beacon(path, data) {
try { return !!(nav.sendBeacon && nav.sendBeacon(ORIGIN + path, new Blob([data], { type: 'text/plain' }))); } catch (e) { return false; }
}
var OUT_KEY = 'bt_out:' + encodeURIComponent(ORIGIN) + ':' + encodeURIComponent(cfg.w), OUT_PREFIX = OUT_KEY + ':', DONE_PREFIX = 'bt_done:' + encodeURIComponent(ORIGIN) + ':' + encodeURIComponent(cfg.w) + ':', DIAG_KEY = 'bt_diag:' + encodeURIComponent(ORIGIN) + ':' + encodeURIComponent(cfg.w);
var OUT_TTL = 172800, OUT_MAX = 200, OUT_BYTES = 262144, OUT_ITEM = 32768, WAITS = [800, 1800, 5000, 12000, 30000, 60000];
var OUT_MEM = {}, OUT_TIMER = {}, OUT_ACTIVE = {}, OUT_CALLBACK = {}, OUT_QUEUED = {}, OUT_QUEUE = [], OUT_COUNT = 0, OUT_TAB = secureHex(8) || '', OUT_READY = false, OUT_IMPORTED = false, OUT_BROKEN = false, OUT_LEGACY = null, OUT_LEGACY_IDS = [], OUT_REJECTED = null, OUT_ACK = null;
function retryable(p) { return p === '/e/c' || p === '/e/t' || p === '/e/s' || p === '/e/i' || p.indexOf('/e/u/') === 0; }
function eventDurable(p) { return cfg.durable_version === 1 && (p === '/e/t' || p === '/e/s' || p === '/e/i' || p.indexOf('/e/u/') === 0); }
function outboxMode(p) { return durableMode() && (p === '/e/c' || eventDurable(p)); }
function transient(s) { return !s || s === 408 || s === 425 || s === 429 || s >= 500; }
function durableMode() { return cfg.protocol_version === 2; }
function noteDrop(r) {
try { var d0 = JSON.parse(sget(ls, DIAG_KEY) || '{}'); d0[r] = Math.min(1000000, (d0[r] || 0) + 1); sset(ls, DIAG_KEY, JSON.stringify(d0)); } catch (e) {}
}
function doneRecord(id) { try { var raw = ls && ls.getItem(DONE_PREFIX + id), rec = raw && JSON.parse(raw); if (rec && typeof rec === 'object') return rec; var at = Number(raw) || 0; return at ? { at: at, ack: null } : null; } catch (e) { return null; } }
function outbox(refresh) {
if (OUT_READY && (!refresh || OUT_BROKEN)) return OUT_MEM;
var o = {}, raw = sget(ls, OUT_KEY), x, e, key;
if (ls) try {
var doneKeys = [], doneOldest = [];
for (var i = 0; i < ls.length; i++) { key = ls.key(i); if (key && key.indexOf(DONE_PREFIX) === 0) { var done = doneRecord(key.slice(DONE_PREFIX.length)), doneAt = done ? Number(done.at) || 0 : 0; if (!doneAt || nowSec() - doneAt >= OUT_TTL) doneKeys.push(key); else doneOldest.push({ k: key, t: doneAt }); } if (key && key.indexOf(OUT_PREFIX) === 0) {
try { e = JSON.parse(ls.getItem(key) || 'null'); if (e && e.id) o[e.id] = e; else ls.removeItem(key); }
catch (z) { noteDrop('storage_corrupt'); try { ls.removeItem(key); } catch (z2) {} }
} }
for (var dk = 0; dk < doneKeys.length; dk++) ls.removeItem(doneKeys[dk]);
doneOldest.sort(function (a, b) { return a.t - b.t; });
while (doneOldest.length > 400) ls.removeItem(doneOldest.shift().k);
} catch (z) { OUT_BROKEN = true; noteDrop('storage_denied'); }
if (raw) try { var legacyBox = JSON.parse(raw); if (legacyBox && typeof legacyBox === 'object' && !Array.isArray(legacyBox)) {
for (x in legacyBox) if (own(legacyBox, x) && legacyBox[x] && legacyBox[x].id) { o[x] = legacyBox[x]; OUT_LEGACY_IDS.push(x); }
OUT_LEGACY = { key: OUT_KEY, data: {} };
for (x in legacyBox) if (own(legacyBox, x)) OUT_LEGACY.data[x] = legacyBox[x];
} } catch (z) { noteDrop('storage_corrupt'); try { ls.removeItem(OUT_KEY); } catch (z2) {} }
if (durableMode() && !OUT_IMPORTED) {
OUT_IMPORTED = true;
try {
var old = JSON.parse(sget(ls, 'bt_out') || '{}');
for (x in old) if (own(old, x)) {
e = old[x];
if (e && retryable(e.p) && e.b && e.b.w === cfg.w) {
e = JSON.parse(JSON.stringify(e)); e.b.message_id = e.b.message_id || secureHex(16);
if (e.b.message_id) { e.b.protocol_version = 2; e.b.message_at = e.b.message_at || e.t || nowSec(); o[e.b.message_id] = { id: e.b.message_id, p: e.p, b: e.b, t: e.b.message_at, a: 0 }; OUT_LEGACY_IDS.push(x); old[x] = e; }
}
}
OUT_LEGACY = { key: 'bt_out', data: old };
} catch (z) { noteDrop('storage_corrupt'); }
}
for (x in OUT_MEM) if (own(OUT_MEM, x) && !own(o, x)) {
var ackRecord = doneRecord(x), acknowledged = ackRecord ? Number(ackRecord.at) || 0 : 0;
if (acknowledged && nowSec() - acknowledged < OUT_TTL) delete OUT_MEM[x]; else o[x] = OUT_MEM[x];
}
OUT_MEM = o; OUT_READY = true;
return o;
}
function saveOut(o) { OUT_MEM = o; OUT_READY = true; try { if (ls) { for (var id in o) if (own(o, id)) { var ackRecord = doneRecord(id), doneAt = ackRecord ? Number(ackRecord.at) || 0 : 0; if (doneAt && nowSec() - doneAt < OUT_TTL) { delete o[id]; delete OUT_MEM[id]; ls.removeItem(OUT_PREFIX + id); } else ls.setItem(OUT_PREFIX + id, JSON.stringify(o[id])); }
if (OUT_LEGACY) { for (var li = 0; li < OUT_LEGACY_IDS.length; li++) delete OUT_LEGACY.data[OUT_LEGACY_IDS[li]]; if (OUT_LEGACY.key === OUT_KEY) ls.removeItem(OUT_KEY); else ls.setItem(OUT_LEGACY.key, JSON.stringify(OUT_LEGACY.data)); OUT_LEGACY = null; OUT_LEGACY_IDS = []; }
OUT_BROKEN = false; } else { OUT_BROKEN = true; noteDrop('storage_denied'); } } catch (e) { OUT_BROKEN = true; noteDrop('storage_full'); } }
function byteLen(s) { try { return unescape(encodeURIComponent(s)).length; } catch (e) { return s.length * 3; } }
function outPut(id, p, b) {
var o = outbox(true), x, n = 0, size = 0, raw = JSON.stringify({ id: id, p: p, b: b, t: b.message_at, st: 'inflight', owner: OUT_TAB, lockAt: nowSec(), a: 2147483647 }), critical = p === '/e/c' || p === '/e/s' || p === '/e/i' || /^(?:purchase|conversion|conversion_pixel)$/i.test(b.name || '');
OUT_REJECTED = null; OUT_ACK = null;
var completed = doneRecord(id);
if (completed && nowSec() - (Number(completed.at) || 0) < OUT_TTL) { OUT_REJECTED = 'already_confirmed'; OUT_ACK = completed.ack || null; return false; }
for (x in o) if (own(o, x)) {
n++;
var projected = {}, current = o[x], field;
for (field in current) if (own(current, field)) projected[field] = current[field];
projected.st = 'inflight'; projected.owner = OUT_TAB; projected.lockAt = nowSec(); projected.a = 2147483647;
size += byteLen(OUT_PREFIX + x) + byteLen(JSON.stringify(projected));
}
var itemBytes = byteLen(OUT_PREFIX + id) + byteLen(raw);
if (itemBytes > OUT_ITEM || (!own(o, id) && (n >= OUT_MAX - (critical ? 0 : 20) || size + itemBytes > OUT_BYTES - (critical ? 0 : 16384))) ) { OUT_REJECTED = itemBytes > OUT_ITEM ? 'message_too_large' : 'queue_full'; noteDrop(OUT_REJECTED); return false; }
if (!own(o, id)) o[id] = { id: id, p: p, b: b, t: b.message_at, st: 'pending', a: 0 };
saveOut(o); return true;
}
function outDel(id, confirmed, response) { var o = outbox(true); delete o[id]; delete OUT_MEM[id]; try { if (ls) { ls.removeItem(OUT_PREFIX + id); if (confirmed) { var receipt = { at: nowSec(), ack: null }, saved = {}, keys = ['btk', 'expires_at', 'layer', 'campaign', 'utm', 'pp']; if (ack(200, response, id)) { saved.ok = true; saved.protocol_version = 2; saved.message_id = id; saved.durable = true; for (var ri = 0; ri < keys.length; ri++) if (response[keys[ri]] !== undefined) saved[keys[ri]] = response[keys[ri]]; receipt.ack = saved; } ls.setItem(DONE_PREFIX + id, JSON.stringify(receipt)); } } } catch (e) { noteDrop('storage_full'); } OUT_READY = true; delete OUT_TIMER[id]; delete OUT_ACTIVE[id]; delete OUT_QUEUED[id]; }
function drainOutbox() { while (OUT_COUNT < 4 && OUT_QUEUE.length) { var q = OUT_QUEUE.shift(); delete OUT_QUEUED[q.id]; if (!OUT_ACTIVE[q.id]) send(q.p, q.b, q.n, q.cb); } }
function ack(status, j, id) { return status >= 200 && status < 300 && j && j.ok === true && j.protocol_version === 2 && j.message_id === id && j.durable === true; }
function retryAfter(r) { var h = ''; try { h = r.headers.get('Retry-After') || ''; } catch (e) {} if (!h) return null; var n = /^\d+$/.test(h) ? Number(h) * 1000 : Date.parse(h) - Date.now(); return isFinite(n) && n >= 0 ? Math.min(60000, n) : null; }
function retry(p, b, n, delay, cb) {
var serverWait = delay !== undefined && delay !== null && delay > 0, backoff = WAITS[Math.min(n, WAITS.length - 1)];
var wait = serverWait ? Math.max(backoff, delay) : backoff;
wait = Math.round(Math.min(60000, wait * (serverWait ? (1 + Math.random() * 0.2) : (0.8 + Math.random() * 0.4))));
var id = b.message_id;
if (OUT_TIMER[id]) clearTimeout(OUT_TIMER[id]);
OUT_TIMER[id] = setTimeout(guard(function () { delete OUT_TIMER[id]; if (nowSec() - (b.message_at || 0) >= OUT_TTL) { outDel(id); noteDrop('expired'); return; } send(p, b, n + 1, cb); }), wait);
}
function send(p, b, attempt, cb) {
var n = attempt || 0, id = null, o, x, entry;
if (outboxMode(p)) {
id = b.message_id || secureHex(16);
if (!id) { if (cb) { request(p, b, cb, true); return; } }
else {
b.protocol_version = 2; b.message_id = id; b.message_at = b.message_at || nowSec();
if (nowSec() - b.message_at >= OUT_TTL) { outDel(id); noteDrop('expired'); if (cb) cb(null, 0); return; }
if (!outPut(id, p, b)) { if (OUT_REJECTED === 'already_confirmed' && ack(200, OUT_ACK, id)) { if (cb) cb(OUT_ACK, 200); return; } if (OUT_BROKEN && !OUT_REJECTED) { OUT_MEM[id] = { id: id, p: p, b: b, t: b.message_at, st: 'pending', a: n }; noteDrop('memory_only'); } else { if (cb) cb(null, 0); return; } }
if (OUT_ACTIVE[id]) { if (cb) (OUT_CALLBACK[id] || (OUT_CALLBACK[id] = [])).push(cb); return; }
o = outbox(); entry = o[id] || OUT_MEM[id];
if (entry && entry.owner && entry.owner !== OUT_TAB && nowSec() - (entry.lockAt || 0) < 2) { retry(p, b, n, 500, cb); return; }
if (OUT_COUNT >= 4) {
if (!OUT_QUEUED[id]) { OUT_QUEUED[id] = true; OUT_QUEUE.push({ id: id, p: p, b: b, n: n, cb: cb }); }
entry = entry || { id: id, p: p, b: b, t: b.message_at, a: n }; entry.st = 'pending'; entry.owner = null; o[id] = entry; saveOut(o); return;
}
OUT_ACTIVE[id] = true; OUT_COUNT++; entry = entry || { id: id, p: p, b: b, t: b.message_at, a: n };
entry.st = 'inflight'; entry.owner = OUT_TAB; entry.lockAt = nowSec(); entry.a = n + 1; o[id] = entry; saveOut(o);
if (cb) (OUT_CALLBACK[id] || (OUT_CALLBACK[id] = [])).push(cb);
request(p, b, function (j, status, response) {
delete OUT_ACTIVE[id]; OUT_COUNT = Math.max(0, OUT_COUNT - 1);
var callbacks = OUT_CALLBACK[id] || []; delete OUT_CALLBACK[id];
if (ack(status, j, id)) { outDel(id, true, j); drainOutbox(); for (var ci = 0; ci < callbacks.length; ci++) callbacks[ci](j, status); return; }
if (status >= 400 && status < 500 && status !== 408 && status !== 425 && status !== 429) { outDel(id); noteDrop('rejected_' + status); drainOutbox(); for (ci = 0; ci < callbacks.length; ci++) callbacks[ci](null, status); return; }
entry.st = 'pending'; saveOut(outbox());
if (!status) try { beacon(p, JSON.stringify(b)); } catch (e) {}
retry(p, b, n + 1, response ? retryAfter(response) : undefined, callbacks.length ? function (j2, s2) { for (var cj = 0; cj < callbacks.length; cj++) callbacks[cj](j2, s2); } : null); drainOutbox();
}, true);
return;
}
}
if (cb) { request(p, b, cb, true); return; }
if (KEEPALIVE) {
try { w.fetch(ORIGIN + p, { method: 'POST', body: JSON.stringify(b), headers: { 'Content-Type': 'text/plain' }, credentials: 'omit', mode: 'cors', keepalive: true }).then(guard(function (r) { if (transient(r.status) && retryable(p)) retry(p, b, n, retryAfter(r)); }), guard(function () { if (!beacon(p, JSON.stringify(b)) && retryable(p)) retry(p, b, n); })); return; } catch (e) {}
}
if (!beacon(p, JSON.stringify(b))) request(p, b, noop, false);
}
function identity(id, cb) {
var t0 = Date.now(), n = 0;
(function ask() {
request('/e/identity', { w: cfg.w, protocol_version: 2, message_id: id }, function (j, st) {
if (j && j.ok === true && j.message_id === id && j.state === 'ready' && j.identities && j.identities.length) { cb(j.identities); return; }
if (j ? j.state === 'conflict' : !transient(st)) return;
if (Date.now() - t0 < 30000) setTimeout(guard(ask), Math.min(300 << n++, 8000));
});
})();
}
function flushOutbox(pagehide) {
var o = outbox(true), x, e, now = nowSec();
for (x in o) if (own(o, x)) {
e = o[x];
if (!e || !e.b || now - (e.t || 0) >= OUT_TTL) { delete o[x]; try { if (ls) ls.removeItem(OUT_PREFIX + x); } catch (z) {} delete OUT_MEM[x]; noteDrop('expired'); continue; }
try { var completed = doneRecord(x); if (completed && now - (Number(completed.at) || 0) < OUT_TTL) { delete o[x]; ls.removeItem(OUT_PREFIX + x); delete OUT_MEM[x]; continue; } } catch (z) {}
if (e.st === 'inflight') e.st = 'pending';
}
saveOut(o);
for (x in o) if (own(o, x) && o[x] && (o[x].p === '/e/c' || (S.confirmed && eventDurable(o[x].p))) && (!pagehide || (!OUT_ACTIVE[x] && !OUT_TIMER[x]))) send(o[x].p, o[x].b, o[x].a || 0);
}
function randHex(n) {
var a = new Uint8Array(n), s = '', i;
if (w.crypto && w.crypto.getRandomValues) w.crypto.getRandomValues(a);
else for (i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256);
for (i = 0; i < n; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16);
return s;
}
function secureHex(n) {
try {
if (!w.crypto || !w.crypto.getRandomValues) return null;
var a = new Uint8Array(n), s = '';
w.crypto.getRandomValues(a);
for (var i = 0; i < n; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16);
return s;
} catch (e) { return null; }
}
function newCandidate() {
var random = secureHex(8), stamp = Math.floor(Date.now() / 1000).toString(16);
if (!random || stamp.length > 8) return null;
return ('00000000' + stamp).slice(-8) + random;
}
function storedSource(id) {
var marker = id + '|fingerprint';
return sget(ss, 'bt_src') === marker || sget(ls, 'bt_src') === marker ? 'fingerprint' : null;
}
function storedExpiry(id) {
var a = [sget(ss, 'bt_exp'), sget(ls, 'bt_exp')], best = null;
for (var i = 0; i < a.length; i++) {
if (typeof a[i] !== 'string' || a[i].slice(0, id.length + 1) !== id + '|') continue;
var n = Number(a[i].slice(id.length + 1));
if (isFinite(n) && n > 0 && (best === null || n < best)) best = n;
}
return best;
}
function visitorId() {
var v = sget(ls, 'bt_vid') || cget('btv');
if (!v || !/^[0-9a-f]{32}$/.test(v)) v = randHex(16);
sset(ls, 'bt_vid', v);
cset('btv', v, 400 * 86400);
return v;
}
function sha(v, cb) {
var sub = w.crypto && w.crypto.subtle;
if (!sub || !w.TextEncoder) { cb(null); return; }
try {
sub.digest('SHA-256', new w.TextEncoder().encode(v)).then(guard(function (buf) {
var a = new Uint8Array(buf), hex = '';
for (var i = 0; i < a.length; i++) hex += (a[i] < 16 ? '0' : '') + a[i].toString(16);
cb(hex);
}), guard(function () { cb(null); }));
} catch (e) { cb(null); }
}
function leftOf(id) {
var left = parseInt(id.slice(0, 8), 16) + cfg.wd * 86400 - nowSec(), expiry = storedExpiry(id);
return expiry === null ? left : Math.min(left, expiry - nowSec());
}
function refBtk() {
try { var r = new URL(d.referrer); return r.host === location.host ? valid(r.searchParams.get('btk')) : null; } catch (e) { return null; }
}
function storedBtk() {
var v = valid(sget(ls, 'bt_btk'));
return v && leftOf(v) > 0 ? v : null;
}
function ppMatch(path, list) {
var p = String(path || '').toLowerCase();
for (var i = 0; i < list.length; i++) {
var x = String(list[i] || '').toLowerCase(), b = x.replace(/\/$/, '');
if (b && (p === x || p === b || p.indexOf(b + '/') === 0)) return true;
}
return false;
}
var RULE3_EXCLUDED = { transaction_id: 1, txid: 1, session_id: 1 };
var RULE3_BLOCK = /^(utm_.*|fbclid|gclid|ttclid|msclkid|wbraid|gbraid|btk|btc|nvid|sck|src|sub([1-9]|1\d|20))$/;
function rule3(localId) {
if (!cfg.p3 || !localId) return false;
var has = false, k;
for (var i = 0; i < OP.length; i++) if (!own(RULE3_EXCLUDED, String(OP[i]).toLowerCase()) && Q[OP[i]]) has = true;
if (!has) return false;
for (k in Q) if (own(Q, k) && RULE3_BLOCK.test(k.toLowerCase())) return false;
return true;
}
var C_WAITS = [1500, 4000, 10000, 30000];
function start(attempt) {
if (attempt && S.confirmed) return;
var urlBtk = valid(Q.btk), sesBtk = valid(sget(ss, 'bt_btk')), ckBtk = valid(cget('btk')), lsBtk = storedBtk(), rfBtk = refBtk();
if (urlBtk && leftOf(urlBtk) <= 0) urlBtk = null;
if (sesBtk && leftOf(sesBtk) <= 0) sesBtk = null;
if (ckBtk && leftOf(ckBtk) <= 0) ckBtk = null;
if (rfBtk && leftOf(rfBtk) <= 0) rfBtk = null;
var sig = signature();
var cand = urlBtk || sesBtk || ckBtk || lsBtk || rfBtk;
var src = urlBtk ? 'url' : sesBtk ? 'session' : ckBtk ? 'cookie' : lsBtk ? 'storage' : rfBtk ? 'session' : null;
var protocol2 = cfg.protocol_version === 2;
if (cfg.durable_version === 1 && protocol2 && !S.candidateBtk && !attempt) {
var saved = outbox(), savedId;
for (savedId in saved) if (own(saved, savedId) && saved[savedId] && saved[savedId].p === '/e/c' &&
saved[savedId].b && valid(saved[savedId].b.candidate_btk) && nowSec() - saved[savedId].t < OUT_TTL) {
S.candidateBtk = saved[savedId].b.candidate_btk; S.messageId = savedId; S.clickPayload = saved[savedId].b; break;
}
}
if (protocol2 && cand && storedSource(cand)) src = 'fingerprint';
if (!attempt && !S.pp) S.pp = ppMatch(location.pathname, cfg.pp || []) || rule3(sesBtk || ckBtk || lsBtk);
if (S.pp) {
if (cand && leftOf(cand) > 0) return ready(cand, null, null, storedSource(cand) || 'post_purchase', true);
return resolved();
}
if (sesBtk && (!urlBtk || urlBtk === sesBtk) && (!sig || sig === sget(ss, 'bt_sig'))) {
try { S.utm = JSON.parse(sget(ss, 'bt_utm') || '{}') || {}; } catch (e) { S.utm = {}; }
S.campaign = sget(ss, 'bt_cmp') || null;
S.fb = sget(ss, 'bt_fb') || '';
if (cfg.rt) request('/e/ok', { w: cfg.w }, function (j) { if (j && j.ok === true) S.up = true; });
return ready(sesBtk, null, null, storedSource(sesBtk) || 'session', true);
}
var fbp = cget('_fbp'), fbc = cget('_fbc');
if (protocol2 && !S.candidateBtk) {
S.candidateBtk = newCandidate();
S.messageId = secureHex(16);
if (!S.candidateBtk || !S.messageId) { S.candidateBtk = null; S.messageId = null; }
}
var durable = protocol2 && !!S.candidateBtk && !!S.messageId;
var clickBody = durable && S.clickPayload ? S.clickPayload : {
w: cfg.w, btk: cand, src: src, url: cleanHref(location.href), ref: cleanHref(d.referrer), btc: Q.btc || null,
vid: visitorId(), fbp: fbp, fbc: fbc, wd: nav.webdriver === true
};
if (durable) {
if (!S.clickPayload) {
clickBody.protocol_version = 2;
clickBody.candidate_btk = S.candidateBtk;
clickBody.message_id = S.messageId;
clickBody.message_at = nowSec();
if (src === 'fingerprint') clickBody.src = 'fingerprint';
S.clickPayload = clickBody;
}
decorateCandidate(S.candidateBtk);
if (cand && src !== 'fingerprint') setTimeout(guard(function () { S.done || ready(cand, null, null, src, false); }), 8000);
}
send('/e/c', clickBody, attempt, function (j) {
if (j && !durable) S.up = true;
if (durable) {
if (j && j.ok === true && j.protocol_version === 2 && j.message_id === S.messageId && j.durable === true && valid(j.btk) && typeof j.expires_at === 'number' && isFinite(j.expires_at)) {
if (j.expires_at <= nowSec()) {
if (!S.expiredAckRetried) {
S.expiredAckRetried = true;
restartExpiredCandidate(S.candidateBtk);
}
return;
}
S.up = true;
if (j.pp === true) S.pp = true;
S.campaign = j.campaign || null;
S.utm = j.utm && typeof j.utm === 'object' ? j.utm : {};
S.fb = S.candidateBtk + '|' + (fbp || '') + '|' + (fbc || '');
sset(ss, 'bt_sig', sig);
sset(ss, 'bt_cmp', S.campaign || '');
sset(ss, 'bt_utm', JSON.stringify(S.utm));
sset(ss, 'bt_fb', S.fb);
ready(S.candidateBtk, null, j.expires_at, j.layer || null, true);
} else if (j && j.ok === true && j.protocol_version === 2 && j.message_id === S.messageId && j.durable === true && j.pp === true && j.btk === null) {
S.pp = true;
S.btk = null;
resolved();
} else if ((attempt || 0) < C_WAITS.length) {
setTimeout(guard(function () { start((attempt || 0) + 1); }), C_WAITS[attempt || 0]);
} else {
S.btk = null;
resolved();
}
return;
}
if (j && valid(j.btk)) {
if (j.pp === true) S.pp = true;
S.campaign = j.campaign || null;
S.utm = j.utm && typeof j.utm === 'object' ? j.utm : {};
S.fb = j.btk + '|' + (fbp || '') + '|' + (fbc || '');
sset(ss, 'bt_sig', sig);
sset(ss, 'bt_cmp', S.campaign || '');
sset(ss, 'bt_utm', JSON.stringify(S.utm));
sset(ss, 'bt_fb', S.fb);
ready(j.btk, typeof j.ttl === 'number' ? j.ttl : null, null, j.layer || null, true);
} else if (j && j.pp === true) {
S.pp = true;
resolved();
} else if (cand) {
ready(cand, null, null, src, false);
} else if ((attempt || 0) < C_WAITS.length) {
if (attempt === 1) resolved();
setTimeout(guard(function () { start((attempt || 0) + 1); }), C_WAITS[attempt || 0]);
} else {
resolved();
}
});
}
function restartExpiredCandidate(id) {
[ss, ls].forEach(function (store) {
if (sget(store, 'bt_btk') === id) sset(store, 'bt_btk', '');
var expiry = sget(store, 'bt_exp'), source = sget(store, 'bt_src');
if (expiry && expiry.slice(0, id.length + 1) === id + '|') sset(store, 'bt_exp', '');
if (source && source.slice(0, id.length + 1) === id + '|') sset(store, 'bt_src', '');
});
if (cget('btk') === id) cset('btk', '', -1);
try {
var u = new URL(location.href);
if (u.searchParams.get('btk') === id) { u.searchParams.delete('btk'); history.replaceState(history.state, '', u.href); }
} catch (e) {}
S.btk = null; S.confirmed = false; S.candidateBtk = null; S.messageId = null; S.clickPayload = null;
start(0);
}
function ready(id, ttl, expiresAt, layer, persist) {
S.btk = id;
S.layer = layer;
S.confirmed = true;
S.source = layer === 'fingerprint' || (cfg.protocol_version === 2 && !!storedSource(id)) ? 'fingerprint' : null;
if (persist) {
var left = leftOf(id);
var maxAge = ttl && ttl > 0 ? Math.min(ttl, left) : left;
if (cfg.protocol_version === 2 && typeof expiresAt === 'number' && isFinite(expiresAt)) {
var until = Math.floor(expiresAt);
maxAge = Math.min(Math.max(0, until - nowSec()), left);
sset(ss, 'bt_exp', id + '|' + until);
sset(ls, 'bt_exp', id + '|' + until);
}
sset(ss, 'bt_btk', id);
if (maxAge > 0) { cset('btk', id, maxAge); sset(ls, 'bt_btk', id); }
if (S.source === 'fingerprint') {
sset(ss, 'bt_src', id + '|fingerprint');
sset(ls, 'bt_src', id + '|fingerprint');
} else if (sget(ss, 'bt_src') === id + '|fingerprint' || sget(ls, 'bt_src') === id + '|fingerprint') {
sset(ss, 'bt_src', '');
sset(ls, 'bt_src', '');
}
}
if (cfg.rs) putInUrl(id);
keep();
whenDom(function () { decorateAll(); fillFields(d); observe(); if (!S.pp) sendView(); run(); });
pollFb();
shopifyCart();
flushOutbox();
flush();
resolved();
if (cfg.ck && !S.pp) guard(loadLiveModes)();
}
function decorateCandidate(id) {
S.btk = id;
if (cfg.rs) putInUrl(id);
function apply() { decorateAll(); fillFields(d); observe(); players(d); }
if (d.documentElement) apply();
else d.addEventListener('DOMContentLoaded', guard(apply), { once: true });
}
function resolved() {
if (S.done) return;
S.done = true;
if (cfg.id && S.pp) whenDom(function () { pageIdentity(); setTimeout(guard(pageIdentity), 2000); });
flushId();
sendOrder();
}
function putInUrl(id) {
try {
if (!w.history || !history.replaceState) return;
var u = new URL(location.href);
if (u.searchParams.get('btk') === id) return;
u.searchParams.set('btk', id);
history.replaceState(history.state, '', u.href);
} catch (e) {}
}
function keep() {
var id = S.btk, c = cget('btk');
if (!id || c === id || valid(c) || leftOf(id) <= 0) return;
putInUrl(id);
}
function whenDom(fn) {
if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', guard(fn));
else guard(fn)();
}
function ruleFor(host) {
for (var i = 0; i < RULES.length; i++) {
var r = RULES[i];
if (r.h.indexOf(host) >= 0) return r;
for (var j = 0; j < r.s.length; j++) if (host.length > r.s[j].length && host.slice(-r.s[j].length) === r.s[j]) return r;
}
return null;
}
function mark(a, kind) {
if (a.getAttribute('data-bt') === kind) return;
a.setAttribute('data-bt', kind);
S.links[kind] = (S.links[kind] || 0) + 1;
}
function decorate(a) {
if (!S.btk || !a || !a.getAttribute) return;
var raw = a.getAttribute('href');
if (!raw || raw.charAt(0) === '#' || /^(?:mailto|tel|sms|javascript|data):/i.test(raw)) return;
if (HAS_PLACEHOLDER.test(raw)) {
raw = raw.replace(PLACEHOLDERS, S.btk);
a.setAttribute('href', raw);
mark(a, 'placeholder');
}
var u;
try { u = new URL(raw, location.href); } catch (e) { return; }
if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
var r = ruleFor(u.hostname.toLowerCase()), kind;
if (r) {
kind = r.p;
u.searchParams.set(r.k, S.btk);
if (r.u) {
for (var i = 0; i < UTM.length; i++) {
var v = S.utm[UTM[i]] || Q[UTM[i]];
if (v && !u.searchParams.has(UTM[i])) u.searchParams.set(UTM[i], v);
}
}
} else if (u.origin === ORIGIN && CTA_PATH.test(u.pathname)) {
kind = 'click';
u.searchParams.set('btk', S.btk);
} else if (a.closest && a.closest('[data-bt-checkout]')) {
kind = 'custom';
u.searchParams.set('btk', S.btk);
} else {
return;
}
if (u.href !== a.href) a.setAttribute('href', u.href);
mark(a, kind);
}
function decorateAll() {
var as = d.querySelectorAll('a[href]');
for (var i = 0; i < as.length; i++) decorate(as[i]);
}
function vpUrl(s) {
var u, r;
if (typeof s != 'string' || !S.btk) return s;
s = s.replace(PLACEHOLDERS, S.btk);
try { u = new URL(s, location.href); } catch (e) { return s; }
r = ruleFor(u.hostname.toLowerCase());
if (r) {
S.vp = { platform: r.p, host: u.hostname };
if (!/^v\d+_/.test(u.searchParams.get(r.k) || '')) u.searchParams.set(r.k, S.btk);
} else if (u.origin === ORIGIN && CTA_PATH.test(u.pathname)) u.searchParams.set('btk', S.btk);
else return s;
return u.href;
}
function players(el) {
var T = 'vturb-smartplayer', ps = el.localName === T ? [el] : el.querySelectorAll(T), i;
if (!S.vpl) { S.vpl = 1; d.addEventListener('analytics:exited-click', function () { if (S.vp) once('ic', S.vp);
if (liveMode('vsl') && CK.n < 50) { CK.q.push({ x: 'Video button', k: 'button', at: Date.now(), s: ++CK.n }); beat(false); } }); }
for (i = 0; i < ps.length; i++) (function (p) {
function on() { if (!p.__bt && p.injectUrlUpdater) { p.__bt = 1; p.injectUrlUpdater(vpUrl); } }
if (!p.__btl) { p.__btl = 1; p.addEventListener('player:ready', on); on(); }
})(ps[i]);
}
function fillFields(root) {
if (!S.btk || !root) return;
var els = root.matches && root.matches(FIELDS) ? [root] : [];
if (root.querySelectorAll) els = els.concat(Array.prototype.slice.call(root.querySelectorAll(FIELDS)));
for (var i = 0; i < els.length; i++) {
var el = els[i], current = el.value;
if (!current || /^\{(?:btk|clickid)\}$/i.test(current)) {
el.value = S.btk;
el.__btManagedValue = S.btk;
} else if (el.__btManagedValue && current === el.__btManagedValue) {
el.value = S.btk;
el.__btManagedValue = S.btk;
}
}
}
function observe() {
if (!w.MutationObserver || S.mo) return;
S.mo = new MutationObserver(guard(function (list) {
for (var i = 0; i < list.length; i++) {
var m = list[i];
if (m.type === 'attributes') { if (m.target.tagName === 'A') decorate(m.target); continue; }
for (var j = 0; j < m.addedNodes.length; j++) {
var n = m.addedNodes[j];
if (n.nodeType !== 1) continue;
if (n.tagName === 'A') decorate(n);
if (n.querySelectorAll) {
var as = n.querySelectorAll('a[href]');
for (var k = 0; k < as.length; k++) decorate(as[k]);
}
fillFields(n);
if (n.querySelectorAll) players(n);
}
}
}));
S.mo.observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
}
function isCheckout(kind) { return !!kind && kind !== 'click' && kind !== 'placeholder' && kind !== 'shopify'; }
function infoOf(a, kind) {
return { platform: kind && kind !== 'click' && kind !== 'placeholder' ? kind : 'custom', host: hostOf(a ? a.href : location.href) };
}
function checkoutTarget(ev) {
var t = ev.target;
if (t && t.nodeType === 3) t = t.parentNode;
if (!t || !t.closest) return null;
var a = t.closest('a[href]'), cb = t.closest('[data-bt-checkout]');
if (a) decorate(a);
var kind = a ? a.getAttribute('data-bt') : null;
if (!cb && !isCheckout(kind)) return null;
return { el: cb || a, cb: cb, info: infoOf(a, kind) };
}
function gestureIc(tg) {
S.pd = { el: tg.el, t: Date.now() };
if (tg.cb) once('ic', tg.info); else track('ic', tg.info);
flushId();
}
var PT = null;
function onDown(ev) {
PT = null;
if (ev.button !== 0) return;
var tg = checkoutTarget(ev);
if (!tg) return;
keep();
if (ev.pointerType === 'touch') { PT = { el: tg.el, x: ev.clientX, y: ev.clientY, t: Date.now(), id: ev.pointerId }; return; }
gestureIc(tg);
}
function onUp(ev) {
var p = PT;
PT = null;
if (!p || ev.pointerType !== 'touch' || ev.pointerId !== p.id || Date.now() - p.t > 1000) return;
var dx = ev.clientX - p.x, dy = ev.clientY - p.y;
if (dx * dx + dy * dy >= 100) return;
var tg = checkoutTarget(ev);
if (tg && tg.el === p.el) gestureIc(tg);
}
function route(a, kind) {
if (!cfg.rt || !S.up || !S.btk || !S.confirmed || S.pp || !a || !kind || kind === 'click' || kind === 'placeholder' || kind === 'custom' || kind === 'shopify') return;
var href = a.href;
if (!/^https?:/i.test(href) || href.indexOf(ORIGIN + '/e/out') === 0) return;
a.setAttribute('href', ORIGIN + '/e/out?w=' + encodeURIComponent(cfg.w) + '&btk=' + S.btk + '&to=' + encodeURIComponent(href));
setTimeout(guard(function () { a.setAttribute('href', href); }), 1500);
}
function onClick(ev) {
keep();
var t = ev.target;
if (t && t.nodeType === 3) t = t.parentNode;
if (!t || !t.closest) return;
var a = t.closest('a[href]'), cb = t.closest('[data-bt-checkout]'), en = t.closest('[data-bt-event]');
if (ev.type === 'auxclick' && (ev.button !== 1 || !a)) return;
if (a) decorate(a);
var kind = a ? a.getAttribute('data-bt') : null, ic = !!cb || isCheckout(kind), skip = false;
if (S.pd) { skip = ic && S.pd.el === (cb || a) && Date.now() - S.pd.t < 2000; S.pd = null; }
if (!skip) { if (cb) once('ic', infoOf(a, kind)); else if (ic) track('ic', infoOf(a, kind)); }
if (ic) flushId();
if (a && ic && !cb && !ev.defaultPrevented) route(a, kind);
var name = en ? en.getAttribute('data-bt-event') : '', k = name ? keyOf(name) : null;
if (k && k.name !== 'conversion_pixel' && !(ic && k.key === 'ic')) once(name);
if (liveMode('vsl')) { pageClick(ev, t, a); if (ic && CK.q.length) beat(false); return; }
if (cfg.ck && !ic && !en) pageClick(ev, t, a);
}
var CK = { q: [], n: 0, el: null, at: 0, pl: '' };
var CK_SEL = 'a[href],button,[role="button"],input[type="submit"],input[type="button"],input[type="image"],summary,[data-bt-click]';
var CK_FIELDS = 'input,textarea,select,[contenteditable]:not([contenteditable="false"])';
var CK_PRESS = 'input[type="submit"],input[type="button"],input[type="image"]';
function clickLabel(v) {
if (typeof v !== 'string') return null;
var labels = ['Read more', 'See the offer', 'Learn more', 'Buy now', 'Shop now', 'Add to cart', 'Add to bag', 'Continue', 'Next', 'Submit', 'Button', 'Link', 'Product'];
var s = trim(v.replace(/\s+/g, ' ')).toLowerCase();
for (var i = 0; i < labels.length; i++) if (labels[i].toLowerCase() === s) return labels[i];
return null;
}
function clickText(el) {
if (el.tagName === 'INPUT' || el.isContentEditable || el.querySelector(CK_FIELDS + ',[data-nv-ignore]')) return null;
return clickLabel(el.textContent);
}
function buttonText(el) {
if (el.tagName === 'INPUT' || el.isContentEditable || el.querySelector(CK_FIELDS + ',[data-nv-ignore]')) return '';
var im = el.querySelector('img[alt]'), s = trim((el.textContent || '').replace(/\s+/g, ' ')) || (im ? trim(im.getAttribute('alt')) : '');
return /@|(?:\d[\s().-]*){7}/.test(s) ? '' : s.slice(0, 80);
}
function pointerEl(t) {
for (var el = null; t && t !== d.body && !/^(?:video|vturb-)/.test(t.localName) && t.nodeType === 1 && w.getComputedStyle(t).cursor === 'pointer'; t = t.parentNode) el = t;
return el;
}
function named(c, el) {
var els = d.querySelectorAll(CK_SEL), i;
c.x = buttonText(el); c.m = 0;
for (i = 0; i < els.length; i++) if (els[i].getClientRects().length && buttonText(els[i]) === c.x) { c.m++; if (els[i] === el) c.o = c.m; }
}
function loadLiveModes() {
request('/e/live', { w: cfg.w, btk: S.btk }, function (j) {
S.liveModes = j && Array.isArray(j.modes) ? j.modes : [];
var pending = CK.pending || []; CK.pending = [];
for (var i = 0; i < pending.length; i++) cartAdded(pending[i]);
});
}
function liveMode(type) {
if (!cfg.ck || !S.btk || !S.confirmed || S.pp || !S.liveModes) return false;
for (var i = 0; i < S.liveModes.length; i++) if (S.liveModes[i] === type) return true;
return false;
}
function pageClick(ev, t, a) {
if (ev.isTrusted === false || S.pp || CK.n >= 50 || (ev.type === 'click' && ev.button)) return;
if (t.isContentEditable || (t.closest(CK_FIELDS) && !t.closest(CK_PRESS)) || t.closest('[data-nv-ignore]')) return;
var el = t.closest(CK_SEL) || (liveMode('vsl') ? t.closest('[data-bt-checkout]') || pointerEl(t) : null), now = Date.now();
if (!el || (el === CK.el && now - CK.at < 1000)) return;
var button = !el.matches(CK_SEL) || el.tagName === 'BUTTON' || el.tagName === 'INPUT' || el.getAttribute('role') === 'button' || el.hasAttribute('data-bt-click');
var store = liveMode('store'), all = liveMode('vsl');
if (!store && !all && !(button && (liveMode('landing') || liveMode('advertorial')))) return;
var kind = button ? 'button' : 'link', qty = null;
var product = el.closest('[data-bt-product-id],[data-product-id]'), pid = product && (product.getAttribute('data-bt-product-id') || product.getAttribute('data-product-id'));
var productId = /^\d{1,20}$/.test(pid || '') ? 'product:' + pid : null;
if (store && (productId || (a && /\/products?\//i.test(a.pathname || a.href || '')))) kind = 'product';
var form = el.form || el.closest('form');
if (store && !w.Shopify && button && ((form && /\/cart\/add(?:[.?/]|$)/i.test(form.getAttribute('action') || '')) || el.hasAttribute('data-bt-cart'))) {
var raw = el.getAttribute('data-bt-quantity'), qel = form && form.querySelector('input[name="quantity"]');
if (raw == null && qel && !qel.closest('[data-nv-ignore]')) raw = qel.value;
if (raw != null && /^\d{1,3}$/.test(String(raw)) && Number(raw) >= 1 && Number(raw) <= 999) { kind = 'cart'; qty = Number(raw); }
}
CK.el = el; CK.at = now;
CK.q.push({ p: kind === 'product' ? productId : null, t: kind === 'product' ? 'Product' : kind === 'cart' ? 'Add to cart' : clickText(el), h: null, k: kind, q: qty, at: now, s: ++CK.n });
if (all && (kind === 'button' || kind === 'link')) named(CK.q[CK.q.length - 1], el);
}
function cartAdded(data) {
if (!cfg.ck || CK.n >= 50 || !data || typeof data.quantity !== 'number' || !isFinite(data.quantity) || data.quantity % 1 || data.quantity < 1 || data.quantity > 999) return;
var id = typeof data.product_id === 'string' && /^\d{1,20}$/.test(data.product_id) ? 'product:' + data.product_id : null;
if (!S.liveModes) { if (!CK.pending) CK.pending = []; if (CK.pending.length < 50) CK.pending.push({ quantity: data.quantity, product_id: id ? id.slice(8) : null }); return; }
if (!liveMode('store')) return;
CK.q.push({ t: 'Add to cart', h: null, k: 'cart', q: data.quantity, p: id, src: 'confirmed', at: Date.now(), s: ++CK.n });
}
function pageScroll() {
if ((!liveMode('landing') && !liveMode('advertorial')) || CK.n >= 50) return;
var root = d.documentElement, height = Math.max(root.scrollHeight, d.body ? d.body.scrollHeight : 0);
var viewport = w.innerHeight || root.clientHeight, offset = w.pageYOffset || root.scrollTop || 0;
if (!height || !viewport) return;
var pct = height <= viewport ? 100 : Math.min(100, Math.max(0, Math.round(offset / (height - viewport) * 100)));
if (CK.depth == null || Math.abs(pct - CK.depth) >= 5 || (pct === 100 && CK.depth !== 100)) {
CK.depth = pct;
CK.q.push({ t: null, h: null, k: 'scroll', z: pct, at: Date.now(), s: ++CK.n });
}
}
function sendView() {
if (S.viewSent) return;
S.viewSent = true;
var n = d.querySelectorAll('[data-bt-checkout]').length;
if (n) S.links.custom = n;
send('/e/v', { w: cfg.w, btk: S.btk, url: cleanHref(location.href), ref: cleanHref(d.referrer), links: S.links });
}
function pollFb() {
var tries = 0, timer = null;
function tick() {
tries++;
var fbp = cget('_fbp'), fbc = cget('_fbc'), key = S.btk + '|' + (fbp || '') + '|' + (fbc || '');
if ((fbp || fbc) && key !== S.fb) {
S.fb = key;
sset(ss, 'bt_fb', key);
send('/e/u/' + S.btk, { w: cfg.w, fbp: fbp, fbc: fbc });
}
if ((fbp && fbc) || tries >= 10) clearInterval(timer);
}
guard(tick)();
timer = setInterval(guard(tick), 1000);
}
function hasPlatform(p) {
for (var i = 0; i < RULES.length; i++) if (RULES[i].p === p) return true;
return false;
}
var shopifyCart = guard(function (force) {
if (!(w.Shopify && w.Shopify.shop) || !hasPlatform('shopify') || !w.fetch || !S.btk || S.cartBusy > Date.now() - 15000) return;
if (!S.cartW) { S.cartW = 1; S.cartAt = S.cartN = S.cartTry = S.cartBusy = 0; watchCart(); }
var ck = valid(cget('btk')), id = ck && leftOf(ck) > 0 ? ck : S.btk, root = w.Shopify.routes && w.Shopify.routes.root;
function key() { return id + '|' + cget('cart'); }
if (force ? S.cartN++ > 4 : sget(ss, 'bt_cart') === key()) return;
root = typeof root === 'string' && /^\/(?:[^\/\\]|$)/.test(root) ? root : '/';
if (root.slice(-1) !== '/') root += '/';
S.cartBusy = Date.now();
w.fetch(root + 'cart.js', { credentials: 'same-origin' }).then(function (r) {
if (!r.ok) throw 0;
return r.json();
}).then(function (c) {
var a = {}, k, s = c && c.attributes;
if (s && typeof s === 'object') for (k in s) if (own(s, k)) a[k] = s[k];
if (a._btk === id) return 0;
a._btk = id; S.cartAt = Date.now();
return w.fetch(root + 'cart/update.js', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ attributes: a }) })
.then(function (r) { S.cartAt = Date.now(); if (!r.ok) throw 0; });
}).then(guard(function () { S.cartBusy = 0; sset(ss, 'bt_cart', key()); }), guard(function () {
S.cartBusy = 0; sset(ss, 'bt_cart', '');
if (S.cartTry < 3) setTimeout(shopifyCart, [2000, 8000, 30000][S.cartTry++]);
}));
});
function watchCart() {
var t;
try {
new w.PerformanceObserver(guard(function (l) {
var e = l.getEntries(), i;
for (i = 0; i < e.length; i++) if (/\/cart\/(?:add|change|update|clear)\b/.test(e[i].name) && Date.now() - S.cartAt > 1500) {
clearTimeout(t);
t = setTimeout(guard(function () { shopifyCart(true); }), 800);
}
})).observe({ type: 'resource' });
} catch (e) {}
}
function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40); }
function keyOf(name) {
if (name === 'conversion_pixel') return { name: name, label: null, key: name };
var n = NAMES[String(name).toLowerCase()];
if (n) return { name: n, label: null, key: n };
var l = slug(name || '');
return l ? { name: 'custom', label: l, key: 'custom.' + l } : null;
}
function counters() {
var c = null;
try { c = JSON.parse(sget(ls, 'bt_seq') || 'null'); } catch (e) {}
if (!c || c.b !== S.btk || !c.c || typeof c.c !== 'object') c = { b: S.btk, c: {} };
return c;
}
function eventId(name) {
if (!S.btk) return null;
var k = keyOf(name);
if (!k) return null;
var n = S.sent[k.key] || ((counters().c[k.key] || 0) + 1);
return k.key + ':' + S.btk + ':' + n;
}
function track(name, data, extra, cb) {
var k = keyOf(name);
if (!k) return null;
if (!S.btk || !S.confirmed && !S.clickPayload) { S.pending.push([name, data, extra, cb]); return null; }
var c = counters(), seq = Math.max(c.c[k.key] || 0, S.sent[k.key] || 0) + 1;
c.c[k.key] = seq;
sset(ls, 'bt_seq', JSON.stringify(c));
S.sent[k.key] = seq;
var body = { w: cfg.w, btk: S.btk, name: k.name, seq: seq, url: cleanHref(location.href) };
if (!S.confirmed && S.btk === S.candidateBtk) body.click = S.clickPayload;
if (k.label) body.label = k.label;
if (data && typeof data === 'object') {
var fit = fitData(data);
if (fit.d) body.data = fit.d;
if (fit.dropped) body.dd = true;
}
if (extra) for (var p in extra) if (own(extra, p)) body[p] = extra[p];
send('/e/t', body, 0, cb);
return k.key + ':' + S.btk + ':' + seq;
}
function fitData(data) {
var all;
try { all = JSON.stringify(data); } catch (e) { return { d: null, dropped: true }; }
if (all.length <= 2048) return { d: data, dropped: false };
var out = {}, x;
for (x in data) if (own(data, x)) out[x] = data[x];
while (JSON.stringify(out).length > 2048) {
var big = null, size = -1;
for (x in out) {
if (!own(out, x)) continue;
var l = (JSON.stringify(out[x]) || '').length;
if (l > size || (l === size && x < big)) { big = x; size = l; }
}
if (big === null) break;
delete out[big];
}
return { d: out, dropped: true };
}
function conversion(o, cb) {
o = o && typeof o === 'object' ? o : {};
var data = {}, extra = { vid: visitorId() };
data.type = String(o.type || 'purchase').slice(0, 64);
if (o.txid) data.txid = String(o.txid).slice(0, 128);
var occ = outboxMode('/e/t') ? secureHex(16) : null;
if (occ) data.occurrence_id = occ;
var value = typeof o.value === 'string' ? parseFloat(o.value) : o.value;
if (typeof value === 'number' && isFinite(value) && value >= 0) extra.value = value;
if (o.currency) extra.currency = trim(o.currency).slice(0, 16);
return track('conversion_pixel', data, extra, occ && typeof cb === 'function' ? function (j) { if (j && j.message_id) identity(j.message_id, cb); } : undefined);
}
function once(name, data) {
var k = keyOf(name);
if (!k || S.once[k.key]) return;
S.once[k.key] = 1;
track(name, data);
}
function whenReady(fn) {
if (S.btk && S.confirmed) guard(fn)(S.btk);
else S.waiting.push(fn);
}
function flush() {
var p = S.pending, q = S.waiting, i;
S.pending = [];
S.waiting = [];
for (i = 0; i < p.length; i++) track(p[i][0], p[i][1], p[i][2], p[i][3]);
for (i = 0; i < q.length; i++) guard(q[i])(S.btk);
}
function normEmail(v) {
var e = trim(v);
if (!e || e.length > 320) return null;
e = e.toLowerCase();
return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : null;
}
function normPhone(v) {
var s = trim(v);
if (!s || s.length > 60) return null;
var dg = s.replace(/\D/g, '').replace(/^0+/, '');
return dg.length >= 7 && dg.length <= 15 ? dg : null;
}
function luhn(dg) {
if (dg.length < 13 || dg.length > 19) return false;
var sum = 0, alt = false;
for (var i = dg.length - 1; i >= 0; i--) {
var n = +dg.charAt(i);
if (alt) { n *= 2; if (n > 9) n -= 9; }
sum += n;
alt = !alt;
}
return sum % 10 === 0;
}
function cpf(dg) {
if (dg.length !== 11 || /^(\d)\1{10}$/.test(dg)) return false;
for (var t = 9; t < 11; t++) {
var s = 0;
for (var i = 0; i < t; i++) s += +dg.charAt(i) * (t + 1 - i);
if ((s * 10) % 11 % 10 !== +dg.charAt(t)) return false;
}
return true;
}
function phoneOf(v, trusted) {
var raw = trim(v).replace(/\D/g, '');
var brMobile = /^55[1-9]{2}9\d{8}$/.test(raw.replace(/^0+/, ''));
if (!trusted && ((luhn(raw) && !brMobile) || cpf(raw))) return null;
return normPhone(v);
}
var ID = { pend: [], sent: {}, timer: null, read: null, readPath: null };
function idQueue(el, kind, hash, src) {
for (var i = 0; el && i < ID.pend.length; i++) if (ID.pend[i].el === el) { ID.pend.splice(i, 1); break; }
ID.pend.push({ el: el, kind: kind, hash: hash, src: src });
}
function idDrop(el) {
for (var i = 0; i < ID.pend.length; i++) if (ID.pend[i].el === el) { ID.pend.splice(i, 1); return; }
}
function flushId() {
if (!S.done || !ID.pend.length) return;
var groups = {}, order = [], i, p, g, s;
for (i = 0; i < ID.pend.length; i++) {
p = ID.pend[i];
if (ID.sent[p.kind + ':' + p.hash]) continue;
ID.sent[p.kind + ':' + p.hash] = 1;
if (!own(groups, p.src)) { groups[p.src] = { em: [], ph: [] }; order.push(p.src); }
(p.kind === 'email' ? groups[p.src].em : groups[p.src].ph).push(p.hash);
}
ID.pend = [];
for (i = 0; i < order.length; i++) {
s = order[i];
g = groups[s];
while (g.em.length || g.ph.length) {
send('/e/i', { w: cfg.w, btk: S.btk, vid: visitorId(), em: g.em.splice(0, 3), ph: g.ph.splice(0, 3), src: s, url: cleanHref(location.href) });
}
}
}
function captureValue(kind, raw, src, asHash, trusted) {
var t = trim(raw);
if (!t) return;
if (asHash && RE_HEX64.test(t.toLowerCase())) { idQueue(null, kind, t.toLowerCase(), src); flushId(); return; }
var n = kind === 'email' ? normEmail(t) : phoneOf(t, trusted);
if (!n) return;
sha(n, function (h) { if (h) { idQueue(null, kind, h, src); flushId(); } });
}
var IDENT_TYPES = { '': 1, text: 1, email: 1, tel: 1 };
var RE_EMAIL_DESC = /(^|[^a-z])e-?mail([^a-z]|$)/;
var RE_PHONE_DESC = /(^|[^a-z])(phone|telephone|tel|mobile|cell|cellphone|celular|telefone|fone|whatsapp|whats|wpp)([^a-z]|$)/;
var RE_DENY = /(^|[^a-z])(pass|password|passcode|passwort|kennwort|wachtwoord|contrase\u00f1a|contrasena|mot[\s_-]?de[\s_-]?passe|palavra[\s_-]?passe|senha|clave|parola|\u043f\u0430\u0440\u043e\u043b\u044c|\u5bc6\u7801|pwd|passwd|card|cc|ccnum|cvv|cvc|expir\w*|secret|token|ssn|cpf|cnpj|document|documento|doc|tax|rg|cnh|dni|nif|birth\w*|nasc\w*|pin|security|routing|acct|account|iban|otp|one-time)([^a-z]|$)/;
var RE_THIRD = /(friend|gift|recipient|refer|invite|share|to_?email)/;
function attr(el, n) { return String(el.getAttribute(n) || '').toLowerCase(); }
function describe(el) {
var parts = [attr(el, 'name'), attr(el, 'id'), attr(el, 'autocomplete'), attr(el, 'placeholder'), attr(el, 'aria-label')];
var labels = el.labels ? Array.prototype.slice.call(el.labels) : [];
if (!labels.length && el.closest) { var l = el.closest('label'); if (l) labels.push(l); }
for (var i = 0; i < labels.length && i < 3; i++) parts.push(String(labels[i].textContent || '').toLowerCase().slice(0, 200));
return parts;
}
function anyPart(parts, re) {
for (var i = 0; i < parts.length; i++) if (parts[i] && re.test(parts[i])) return true;
return false;
}
function hasClass(el, a, b) { var c = ' ' + String(el.className || '') + ' '; return c.indexOf(' ' + a + ' ') >= 0 || c.indexOf(' ' + b + ' ') >= 0; }
function looksEmail(el, parts) {
return attr(el, 'type') === 'email' || attr(el, 'data-nv-identity') === 'email' || hasClass(el, 'nv-email', 'hyros-email') || anyPart(parts, RE_EMAIL_DESC);
}
function formBlocked(f) {
if (f.querySelector('[autocomplete^="cc-"]')) return true;
var ins = f.querySelectorAll('input'), n = 0;
for (var i = 0; i < ins.length; i++) if (own(IDENT_TYPES, attr(ins[i], 'type')) && looksEmail(ins[i], describe(ins[i])) && ++n >= 2) return true;
return false;
}
function fieldKind(el) {
if (!el || el.tagName !== 'INPUT' || !own(IDENT_TYPES, attr(el, 'type')) || el.isContentEditable) return null;
if (el.closest && el.closest('[data-nv-ignore]')) return null;
if (attr(el, 'name') === 'number' || attr(el, 'id') === 'number') return null;
var parts = describe(el);
if (anyPart(parts, RE_DENY) || anyPart(parts, RE_THIRD)) return null;
if (el.form && formBlocked(el.form)) return null;
if (looksEmail(el, parts)) return 'email';
var mark = attr(el, 'data-nv-identity'), ac = attr(el, 'autocomplete').split(/\s+/), tel = false;
for (var i = 0; i < ac.length; i++) if (ac[i].indexOf('tel') === 0) tel = true;
return mark === 'phone' || hasClass(el, 'nv-phone', 'hyros-phone') || anyPart(parts, RE_PHONE_DESC) || tel ? 'phone' : null;
}
function captureField(el, kind, then) {
var q = el.__nvq = (el.__nvq || 0) + 1;
var n = kind === 'email' ? normEmail(el.value) : phoneOf(el.value, attr(el, 'data-nv-identity') === 'phone');
if (!n) { idDrop(el); return; }
sha(n, function (h) {
if (!h || el.__nvq !== q) return;
idQueue(el, kind, h, 'form');
if (then) flushId();
});
}
function armIdTimer() {
if (ID.timer) clearTimeout(ID.timer);
ID.timer = setTimeout(guard(function () { ID.timer = null; if (!fieldKind(d.activeElement)) flushId(); }), 10000);
}
function onField(ev) {
var el = ev.target, kind = fieldKind(el);
if (!kind) return;
captureField(el, kind, false);
armIdTimer();
}
function onSubmit(ev) {
var f = ev.target;
if (!f || !f.querySelectorAll) return;
var ins = f.querySelectorAll('input');
for (var i = 0; i < ins.length; i++) { var kind = fieldKind(ins[i]); if (kind) captureField(ins[i], kind, true); }
flushId();
}
function urlIdentity() {
var LINK = [['nv_em', 'email'], ['he', 'email'], ['nv_ph', 'phone']], GEN = [['email', 'email'], ['em', 'email'], ['phone', 'phone'], ['ph', 'phone']];
var i, v;
for (i = 0; i < LINK.length; i++) {
v = Q[LINK[i][0]];
if (!v) continue;
if (!ID.read) { ID.read = {}; ID.readPath = location.pathname; }
ID.read[LINK[i][0]] = v;
captureValue(LINK[i][1], v, 'link', true, true);
}
for (i = 0; i < GEN.length; i++) { v = Q[GEN[i][0]]; if (v) captureValue(GEN[i][1], v, 'url', GEN[i][0] === 'em', false); }
}
function pageIdentity() {
var els = d.querySelectorAll('#nv-email, #hyros-email, [data-nv-email]');
for (var i = 0; i < els.length && i < 5; i++) captureValue('email', els[i].textContent, 'page', false, false);
}
function cleanAddressBar() {
if (!cfg.uc || !ID.read) return;
try {
if (location.pathname !== ID.readPath || !w.history || !history.replaceState) return;
var u = new URL(location.href), parts = u.search ? u.search.slice(1).split('&') : [], kept = [], changed = false;
for (var i = 0; i < parts.length; i++) {
var p = parts[i], j = p.indexOf('='), nm = dec(j < 0 ? p : p.slice(0, j));
if (own(ID.read, nm) && ID.read[nm] === dec(j < 0 ? '' : p.slice(j + 1))) { changed = true; continue; }
if (p) kept.push(p);
}
if (changed) history.replaceState(history.state, '', u.origin + u.pathname + (kept.length ? '?' + kept.join('&') : '') + u.hash);
} catch (e) {}
}
function identify(x) {
var em = typeof x === 'string' ? x : x && typeof x === 'object' ? x.email : null;
var ph = x && typeof x === 'object' ? x.phone : null;
if (em != null) captureValue('email', String(em), 'identify', true, true);
if (ph != null) captureValue('phone', String(ph), 'identify', true, true);
}
function addRef(k, value, late) {
var v = trim(value);
if (!v || v.length > 200 || /\s/.test(v)) return;
S.refWait++;
sha(v, function (h) {
S.refWait--;
if (h) {
var ref = { k: k, h: h, t: v.slice(-4) };
if (late && S.orderSent) send('/e/s', { w: cfg.w, btk: S.btk, vid: visitorId(), url: cleanHref(location.href), pp: S.pp, refs: [ref] });
else S.refs.push(ref);
}
sendOrder();
});
}
function orderRefs() {
for (var i = 0; i < OP.length; i++) if (own(Q, OP[i])) addRef(OP[i], Q[OP[i]], false);
}
function sendOrder() {
if (!S.done || S.refWait > 0 || S.orderSent || (!S.pp && !S.refs.length)) return;
S.orderSent = true;
send('/e/s', { w: cfg.w, btk: S.btk, vid: visitorId(), url: cleanHref(location.href), pp: S.pp, refs: S.refs.slice(0, 5) });
}
var BEAT_MS = 5000, BEAT_MAX_S = 4 * 3600;
var H = { acc: 0, since: Date.now(), on: false, timer: null, last: 0, seq: 0, rv: false, va: false, step: null, v: null, io: null, inView: [], hid: false, n: 0 };
function visible() { return d.visibilityState ? d.visibilityState === 'visible' : !d.hidden; }
function activeSecs() { return Math.floor((H.acc + (H.on ? Date.now() - H.since : 0)) / 1000); }
function secs(v) { return typeof v === 'number' && isFinite(v) && v >= 0 ? Math.round(v) : null; }
function innerVideo(el) {
if (el.tagName === 'VIDEO') return el;
try { return (el.querySelector && el.querySelector('video')) || (el.shadowRoot && el.shadowRoot.querySelector('video')) || null; } catch (e) { return null; }
}
function mediaState(el) {
if (el.tagName === 'VIDEO' && el.loop) return null;
var m = innerVideo(el), t = el.currentTime, src = el;
if (!(typeof t === 'number' && isFinite(t)) && m) { t = m.currentTime; src = m; }
if (!(typeof t === 'number' && isFinite(t))) return null;
var vp = !src.paused && !src.ended;
return { vt: t, vd: src.duration, vp: vp, va: !!(vp && m && !m.paused && m.muted === false && !(m.volume <= 0)) };
}
function youtubeState(el) {
var p = w.YT && typeof w.YT.get === 'function' && el.id ? w.YT.get(el.id) : null;
if (!p || typeof p.getCurrentTime !== 'function') return null;
var vp = p.getPlayerState() === 1;
return { vt: p.getCurrentTime(), vd: p.getDuration(), vp: vp,
va: vp && typeof p.isMuted === 'function' && !p.isMuted() && !(typeof p.getVolume === 'function' && p.getVolume() <= 0) };
}
function vimeoState(el) {
if (!(w.Vimeo && w.Vimeo.Player && w.Promise)) return null;
var p = el.__btvp || (el.__btvp = new w.Vimeo.Player(el));
w.Promise.all([p.getCurrentTime(), p.getDuration(), p.getPaused(), p.getMuted ? p.getMuted() : true, p.getVolume()]).then(guard(function (r) {
el.__btvs = { vt: r[0], vd: r[1], vp: !r[2], va: !r[2] && r[3] === false && r[4] > 0 };
}), noop);
return el.__btvs || null;
}
function sampleVideo() {
var els = d.querySelectorAll('video,vturb-smartplayer,iframe[src*="youtube.com/embed"],iframe[src*="youtube-nocookie.com/embed"],iframe[src*="player.vimeo.com"]');
var best = null, s, el;
for (var i = 0; i < els.length && i < 20; i++) {
el = els[i];
try { s = el.tagName !== 'IFRAME' ? mediaState(el) : /vimeo/.test(el.src) ? vimeoState(el) : youtubeState(el); } catch (e) { s = null; }
if (s && isFinite(s.vt) && (!best || (s.vp && !best.vp) || (s.vp === best.vp && s.vt > best.vt))) best = s;
}
if (best) best.at = Date.now();
return best;
}
function shown(el) {
var r = el.getBoundingClientRect(), cs = w.getComputedStyle ? w.getComputedStyle(el) : null;
return r.width > 0 && r.height > 0 && (!cs || (cs.visibility !== 'hidden' && cs.opacity !== '0'));
}
function checkOffer() {
if (H.rv) return;
for (var i = 0; i < H.inView.length; i++) {
if (!shown(H.inView[i])) continue;
H.rv = true;
H.inView = [];
if (H.io) { H.io.disconnect(); H.io = null; }
beat(false);
return;
}
}
function watchOffer() {
if (H.rv || S.pp || !w.IntersectionObserver) return;
if (!H.io) {
H.io = new IntersectionObserver(guard(function (list) {
for (var i = 0; i < list.length; i++) {
var j = H.inView.indexOf(list[i].target);
if (list[i].isIntersecting) { if (j < 0) H.inView.push(list[i].target); } else if (j >= 0) H.inView.splice(j, 1);
}
if (H.timer) checkOffer();
}));
}
var els = d.querySelectorAll('[data-bt-offer],[data-bt-checkout],a[data-bt]');
for (var k = 0; k < els.length; k++) {
var el = els[k];
if (el.__btio || (el.tagName === 'A' && !el.hasAttribute('data-bt-offer') && !el.hasAttribute('data-bt-checkout') && !isCheckout(el.getAttribute('data-bt')))) continue;
el.__btio = 1;
H.io.observe(el);
}
}
function beat(hidden) {
if (!S.btk || !S.confirmed) return; // sem batimentos antes do ACK
var v = H.v, now = Date.now(), ck = [];
H.last = now;
H.seq++;
var body = {
w: cfg.w, btk: S.btk, tot: activeSecs(), vt: v ? secs(v.vt) : null, vd: v ? secs(v.vd) || null : null, vp: v ? !!v.vp : null,
va: H.va, rv: H.rv, step: H.step, hidden: !!hidden, url: location.protocol + '//' + location.host + cleanPath(location.pathname), seq: H.seq
};
while (CK.q.length && ck.length < 10) {
var c = CK.q.shift();
ck.push({ t: c.t, h: c.h, d: Math.min(600000, Math.max(0, now - c.at)), s: c.s, k: c.k, q: c.q, z: c.z, p: c.p, src: c.src });
if (c.x || c.o) { ck[ck.length - 1].x = c.x; ck[ck.length - 1].o = c.o; ck[ck.length - 1].m = c.m; }
}
if (S.pp) body.pp = true;
if (ck.length) { body.ck = ck; body.pl = CK.pl || (CK.pl = randHex(4)); }
send('/e/h', body);
}
function tick() {
var now = Date.now(), p = H.v, v = sampleVideo(), change = false;
if (v && p) change = v.vp !== p.vp || Math.abs(v.vt - (p.vt + (p.vp ? (now - p.at) / 1000 : 0))) > 3;
if (v && v.va && !H.va) { H.va = true; change = true; }
H.v = v;
if (++H.n % 5 === 0) watchOffer();
checkOffer();
if (cfg.ck) guard(pageScroll)();
if (change || CK.q.length || (now - H.last >= BEAT_MS - 100 && activeSecs() < BEAT_MAX_S)) beat(false);
}
function run() {
if (H.timer || !H.on || !S.btk || !S.confirmed) return;
H.timer = setInterval(guard(tick), 1000);
guard(watchOffer)();
guard(tick)();
}
function resume() {
if (H.on || !visible()) return;
H.on = true;
H.since = Date.now();
H.hid = false;
run();
}
function pause() {
if (H.on) { H.acc += Date.now() - H.since; H.on = false; }
if (H.timer) { clearInterval(H.timer); H.timer = null; }
if (S.btk && S.confirmed && !H.hid) {
H.hid = true;
try { H.v = sampleVideo() || H.v; } catch (e) {}
beat(true);
}
}
function setStep(name) {
var s = name === null || name === undefined ? null : String(name).replace(/[\u0000-\u001f\u007f]/g, '').replace(/^\s+|\s+$/g, '').slice(0, 64) || null;
if (s === H.step) return;
H.step = s;
if (H.timer) beat(false);
}
if (visible()) {
H.on = true;
H.acc = w.performance && performance.now ? Math.min(performance.now(), 30000) : 0;
}
d.addEventListener('visibilitychange', guard(function () { if (visible()) { resume(); flushOutbox(); } else { pause(); flushId(); } }));
w.addEventListener('online', guard(flushOutbox));
w.addEventListener('pagehide', guard(function () { pause(); flushId(); flushOutbox(true); }));
w.addEventListener('pageshow', guard(function (e) { if (e && e.persisted) { resume(); flushOutbox(); } }));
function bt(cmd) {
try {
var a = Array.prototype.slice.call(arguments, 1);
switch (cmd) {
case 'event': return track(a[0], a[1]);
case 'conversion': return conversion(a[0], a[1]);
case 'identify': return identify(a[0]);
case 'order': if (a[0] !== null && a[0] !== undefined) addRef('manual', String(a[0]), true); return undefined;
case 'mode': if (!S.started && a[0] === 'post_purchase') S.pp = true; return undefined;
case 'step': return setStep(a[0]);
case 'cart': if (!S.btk || !S.confirmed) { var cartData = a[0]; whenReady(function () { cartAdded(cartData); }); return undefined; } return cartAdded(a[0]);
case 'ready': if (typeof a[0] === 'function') whenReady(a[0]); return undefined;
case 'clickId': return S.btk;
case 'eventId': return eventId(a[0]);
default: return undefined;
}
} catch (e) { return undefined; }
}
var MP = { ok: cfg.mpb !== 2, nonce: d.currentScript && d.currentScript.nonce || '' };
var RE_FB = /^fb\.\d\.\d{10,14}\.[\w.-]{1,1000}$/;
var mpGet = cget, mpSend = send, mpBt = bt, mpPoll = pollFb;
cget = function (name) {
var v = mpGet(name);
if (name !== '_fbp' && name !== '_fbc') return v;
if (MP.ok && RE_FB.test(v) && (!MP[name] || MP[name].split('.')[3] === v.split('.')[3])) MP[name] = v;
return MP.ok && MP[name] || null;
};
send = function (p, b, attempt, cb) {
if (p.indexOf('/e/u/') === 0 && !MP.ok && (b.fbp || b.fbc)) return;
if (p === '/e/c' || p.indexOf('/e/u/') === 0) b.mpb = 1;
return mpSend(p, b, attempt, cb);
};
pollFb = function () {
if (!MP.ok) return;
mpPoll();
var api = w.__btPb;
if (api) { if (api.arm) api.arm(); return; }
if (!(w.Promise && w.Proxy && w.fetch)) return;
w.__btPb = { o: ORIGIN, w: cfg.w, S: S, end: Date.now() + 30000, ok: function () { return MP.ok; }, g: cget, s: send, v: function (k) { sset(ss, 'bt_fb', k); } };
function load() {
var el = d.createElement('script');
el.src = ORIGIN + '/bt-pb.js?v=1.3.2.1'; el.nonce = MP.nonce;
(d.head || d.documentElement).appendChild(el);
}
if (d.readyState === 'complete') load(); else w.addEventListener('load', guard(load));
};
bt = function (cmd, value) {
if (cmd !== 'consent') return mpBt.apply(this, arguments);
if (value === 'granted' && !MP.ok) { MP.ok = true; if (w.__btPb) w.__btPb.ran = 0; if (S.confirmed) pollFb(); }
else if (value === 'denied' && MP.ok) {
MP.ok = false; MP._fbp = MP._fbc = null;
var o = outbox(true), x;
for (x in o) if (own(o, x) && o[x].p.indexOf('/e/u/') === 0 && (o[x].b.fbp || o[x].b.fbc) && !OUT_ACTIVE[x]) outDel(x);
sset(ss, 'bt_fb', S.fb = '');
}
return undefined;
};
bt.clickId = function () { return S.btk; };
bt.eventId = guard(eventId);
bt.version = cfg.v;
var queued = w.bt && w.bt.q;
w.bt = bt;
if (queued && queued.length) for (var qi = 0; qi < queued.length; qi++) guard(function (args) { bt.apply(null, args); })(queued[qi]);
d.addEventListener('click', guard(onClick), true);
d.addEventListener('auxclick', guard(onClick), true);
if (cfg.pd && w.PointerEvent) {
d.addEventListener('pointerdown', guard(onDown), true);
d.addEventListener('pointerup', guard(onUp), true);
d.addEventListener('pointercancel', guard(function () { PT = null; }), true);
}
if (cfg.id) {
d.addEventListener('change', guard(onField), true);
d.addEventListener('blur', guard(onField), true);
d.addEventListener('submit', guard(onSubmit), true);
guard(urlIdentity)();
if (d.readyState === 'complete') guard(cleanAddressBar)();
else w.addEventListener('load', guard(cleanAddressBar));
}
guard(orderRefs)();
S.started = true;
guard(start)(0);
})({"v":2,"w":"67fb06a2","o":"https://track.nevian.io","wd":90,"cd":null,"rs":true,"rules":[{"p":"hotmart","h":["pay.hotmart.com"],"s":[],"k":"sck","u":false},{"p":"kiwify","h":["pay.kiwify.com.br"],"s":[],"k":"sck","u":true},{"p":"kashpay","h":["checkout.kashpay.com","checkout.kashpay.com.br","pay.centerpayments.site"],"s":[".kashpay.com",".kashpay.com.br"],"k":"sck","u":true},{"p":"stripe","h":["buy.stripe.com"],"s":[],"k":"client_reference_id","u":false},{"p":"digistore24","h":["digistore24.com","checkout-ds24.com"],"s":[".digistore24.com",".checkout-ds24.com"],"k":"cid","u":false},{"p":"clickbank","h":["hop.clickbank.net"],"s":[".hop.clickbank.net"],"k":"tid","u":false},{"p":"shopify","h":[],"s":[".myshopify.com"],"k":"btk","u":false},{"p":"perfectpay","h":["go.perfectpay.com.br","checkout.perfectpay.com.br"],"s":[],"k":"sck","u":true},{"p":"centerpag","h":["go.centerpag.com","checkout.centerpag.com"],"s":[],"k":"sck","u":true},{"p":"cakto","h":["pay.cakto.com.br"],"s":[],"k":"sck","u":true},{"p":"ticto","h":["checkout.ticto.app"],"s":[],"k":"sck","u":true},{"p":"kirvano","h":["pay.kirvano.com"],"s":[],"k":"src","u":true},{"p":"eduzz","h":["chk.eduzz.com","sun.eduzz.com"],"s":[],"k":"trk","u":true},{"p":"monetizze","h":["app.monetizze.com.br"],"s":[],"k":"src","u":true},{"p":"greenn","h":["payfast.greenn.com.br"],"s":[],"k":"src","u":true},{"p":"payt","h":["checkout.payt.com.br","payt.site"],"s":[],"k":"btk","u":true},{"p":"lastlink","h":["lastlink.com"],"s":[],"k":"sck","u":true},{"p":"hubla","h":["pay.hub.la"],"s":[],"k":"sck","u":true},{"p":"guru","h":["clkdmg.site"],"s":[],"k":"src","u":true},{"p":"pepper","h":["go.pepper.com.br","checkout.pepper.com.br"],"s":[],"k":"src","u":true}],"vp":1,"id":true,"op":["transaction","session_id","payment_intent","cbreceipt","order_id","orderid","order_number","transaction_id","txid","ks"],"pp":[],"uc":true,"p3":true,"pd":true,"rt":false,"ck":true,"mpb":1,"protocol_version":2,"durable_version":1}); } catch (e) {} })();
