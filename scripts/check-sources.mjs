// 数据源探活（watchdog 用）：逐个探免费数据源，单源挂只警告（页面会自动换路），
// 核心地理源挂 ≥2 个才判失败（触发 issue）。不依赖 AI/人工。
const SOURCES = [
  { name: 'ipwho.is', url: 'https://ipwho.is/1.1.1.1', core: true, ok: j => j && j.success !== false && !!j.country },
  { name: 'ipapi.is', url: 'https://api.ipapi.is/?q=1.1.1.1', core: true, ok: j => !!(j && (j.country || (j.location && j.location.country))) },
  { name: 'freeipapi', url: 'https://free.freeipapi.com/api/v1/json/1.1.1.1', core: true, ok: j => !!(j && j.countryName) },
  { name: 'RDAP', url: 'https://rdap.org/ip/1.1.1.1', core: false, ok: j => !!(j && (j.country || j.name)) },
  { name: 'edns.ip-api', url: 'https://edns.ip-api.com/json', core: false, ok: j => !!(j && j.dns) },
  { name: 'dns.google EDNS', url: 'https://dns.google/resolve?name=o-o.myaddr.l.google.com&type=TXT', core: false, ok: j => !!(j && j.Answer) },
];
let coreFail = 0;
for (const s of SOURCES) {
  let ok = false, note = '';
  for (let i = 0; i < 2 && !ok; i++) {
    try {
      const r = await fetch(s.url, { signal: AbortSignal.timeout(12000) });
      const j = await r.json().catch(() => null);
      ok = r.ok && s.ok(j);
      note = 'HTTP ' + r.status;
    } catch (e) { note = e.message; }
  }
  console.log(`${ok ? '✓' : '✗'} ${s.name} ${note}${s.core ? ' (core)' : ''}`);
  if (!ok && s.core) coreFail++;
}
if (coreFail >= 2) { console.log(`核心源失败 ${coreFail} 个，判 watchdog 失败`); process.exit(1); }
console.log('watchdog 通过（单源失败页面会自动换路到其余源）');
