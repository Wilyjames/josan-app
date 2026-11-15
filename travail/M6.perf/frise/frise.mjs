// M6.PERF · frise d'ouverture tirée du journal edge prod (fichier déposé par M6). Lecture seule d'un fichier, aucun accès réseau.
// node frise.mjs <edge.txt>  → par ouverture : début, calme, nb d'appels, rpc par nom, vagues en série (écart > 80 ms), plus longues attentes,
// double démarrage (2ᵉ app:demoglobal < 15 s), 1er filet (updated_at=gt.) à T+~2 min et ce qu'il relit.
import fs from "node:fs";
const lignes = fs.readFileSync(process.argv[2], "utf8").split("\n").filter((l) => /^\d\d:\d\d:\d\d\.\d{3} /.test(l));
const dec = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
const t = (s) => { const [h, m, r] = s.split(":"); return (+h * 3600 + +m * 60 + +r) * 1000; };
const req = lignes.map((l) => { const [kopf, , pfad] = l.split(" | "); const [zeit, meth] = kopf.split(" "); const dauer = Number((l.split(" | ")[3] || "").trim()) || null;
  return { zeit, ms: t(zeit), meth, pfad: (pfad || "").trim(), dauer }; });
const name = (p) => { const m = /\/rpc\/([a-z_0-9]+)/.exec(p); if (m) return "rpc:" + m[1]; const k = /key=(?:eq\.|in\.\()?([^&),*]+)/.exec(dec(p)); const tab = (/\/rest\/v1\/([a-z_0-9]+)/.exec(p) || [])[1] || p; return tab + (k ? "[" + k[1].replace(/:\d.*$/, ":…") + "]" : (/updated_at=gt/.test(p) ? "[relevé]" : "")); };
const starts = req.map((r, i) => (/app:demoglobal/.test(dec(r.pfad)) && r.meth === "GET" ? i : -1)).filter((i) => i >= 0);
const out = [];
starts.forEach((i0, n) => {
  const ende = starts[n + 1] ?? req.length; let j = i0;
  while (j + 1 < ende && req[j + 1].ms - req[j].ms < 5000) j++;      // calme = 5 s sans requête
  const l = req.slice(i0, j + 1); const dur = l[l.length - 1].ms - l[0].ms;
  const vagues = [[l[0]]]; for (let k = 1; k < l.length; k++) { if (l[k].ms - l[k - 1].ms > 80) vagues.push([]); vagues[vagues.length - 1].push(l[k]); }
  const ecarts = l.slice(1).map((r, k) => ({ apres: name(l[k].pfad), avant: name(r.pfad), ms: r.ms - l[k].ms, a: l[k].zeit })).sort((a, b) => b.ms - a.ms).slice(0, 5);
  const parNom = Object.entries(l.reduce((m, r) => { const k = name(r.pfad); m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);
  const double = n > 0 && req[i0].ms - req[starts[n - 1]].ms < 15000;
  const filet = req.find((r) => r.ms > req[i0].ms + 90000 && r.ms < req[i0].ms + 180000 && /updated_at=gt/.test(r.pfad));
  let apresFilet = null;
  if (filet) { const k0 = req.indexOf(filet); let k = k0; while (k + 1 < req.length && req[k + 1].ms - req[k].ms < 5000) k++; apresFilet = { a: filet.zeit, appels: k - k0, noms: [...new Set(req.slice(k0 + 1, k + 1).map((r) => name(r.pfad)))].slice(0, 25) }; }
  out.push({ ouverture: req[i0].zeit, double_demarrage: double, appels: l.length, jusqu_au_calme_ms: dur, vagues_en_serie: vagues.length,
    vagues: vagues.map((v) => v[0].zeit + " ×" + v.length + " " + [...new Set(v.map((r) => name(r.pfad)))].slice(0, 6).join(",")),
    plus_longues_attentes: ecarts, par_nom: parNom.slice(0, 20), premier_filet: apresFilet });
});
console.log(JSON.stringify(out, null, 1));
