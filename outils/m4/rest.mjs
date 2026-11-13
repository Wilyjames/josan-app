const { refs } = await import((process.env.REPO || process.cwd()) + "/scripts/v10/balayage/sql-mondes.mjs");
const [site, welt] = process.argv.slice(2);
const html = await (await fetch(site + "/?x=" + Date.now())).text();
const js = html.match(/assets\/index-[A-Za-z0-9_-]+\.js/)[0];
const code = await (await fetch(site + "/" + js)).text();
const keys = [...new Set([...code.matchAll(/sb_publishable_[A-Za-z0-9_-]{10,}/g)].map((m) => m[0]))];
const url = `https://${refs[welt]}.supabase.co`;
console.log("clés publiques trouvées :", keys.length);
for (const k of keys) {
  const r = await fetch(url + "/rest/v1/app_config?select=key&limit=1", { headers: { apikey: k } });
  console.log(welt, "clé n°" + keys.indexOf(k), "GET app_config", r.status, (await r.text()).slice(0, 160).replace(/\s+/g, " "));
}
