// 1059-E diag (M8.r2) — POURQUOI une ligne perd des heures sous ma:homonym_kein_namensrueckfall AN. LECTURE SEULE, SORTIE ANONYME.
// usage : node diag.mjs <racine-007d> --monde staging   (SELECT seuls via sql-mondes, "begin transaction read only; …; rollback;")
//         node diag.mjs <racine-007d> --stdin < {keys,karte}
// P# = même numérotation que g9.mjs (md5 de « bereich|nom » sur l'union des lignes AUS/AN). Sortie : COMPTES, oui/non, heures 0,01.
// Aucun nom, aucun maId, aucun montant ; rien écrit sur disque. Chaque variante (AUS, AN) dans un processus à part, TZ=Europe/Berlin.
import { spawnSync } from "node:child_process"; import { readFileSync } from "node:fs"; import { createHash } from "node:crypto";
import { pathToFileURL, fileURLToPath } from "node:url"; import { join } from "node:path";
const [racine, mode] = process.argv.slice(2); const MONAT = "2026-11", KEY = "ma:homonym_kein_namensrueckfall";
const imp = (p) => import(pathToFileURL(join(racine, p)).href);
const md5 = (s) => createHash("md5").update(String(s)).digest("hex"); const C = (x) => Math.round((+x || 0) * 100);
const spanH = (u) => { const m = String(u || "").match(/(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})/); if (!m) return 0; let a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4]; if (b <= a) b += 1440; return (b - a) / 60; };
if (mode === "--lauf") {
  const { keys, karte, ziele } = JSON.parse(readFileSync(0, "utf8")); for (const m of ["log", "info", "warn", "error", "debug"]) console[m] = () => {};
  try {
    const B = await imp("src/data/backendFlag.js").catch(() => null); if (B && B._readFromFuerBank) B._readFromFuerBank({ ...karte });
    const K = await imp("src/lib/schalterKarte.js"); K.schalterLeserSetzen(() => ({ ...karte }));
    const { lnAbgleichVergleich } = await imp("src/modules/lohn/lnAbgleichVergleich.js");
    const zeilen = lnAbgleichVergleich({ keys, monate: [MONAT] }).zeilen.filter((x) => x.monat === MONAT).map((x) => ({ n: x.name, b: x.bereich, st: C(x.stundenNeu), az: C(x.bruttoNeu) + C(x.vmaNeu) }));
    let zellen = [];
    if (ziele && ziele.length) {
      const { normSd } = await imp("src/lib/lohn.js"); const { unpackWeek } = await imp("src/lib/woche.js");
      const { lohnEinsaetzeAus, lohnMonatKonfig } = await imp("src/modules/lohn/lohnMonatQuelle.js");
      const { statusMapMitIst, statusMapMitAbrechnung } = await imp("src/modules/lohn/istGilt.js");
      const { statusMapAlle, zaehltMit } = await imp("src/modules/lohn/logic.js");
      const { confKartenDerPaie } = await imp("src/modules/lohn/bestaetigtRichter.js");
      const { wochenEintragSchluessel } = await imp("src/lib/wochenEintrag.js"); const { sKey } = await imp("src/modules/bestaetigung/logic.js");
      const { namensSchluessel: ns } = await imp("src/lib/format.js"); const { monthKey } = await imp("src/lib/dates.js");
      const an = K.schalterAn(KEY) === true;
      const sdRoh = { ...(keys["app:stammdaten"] || {}), ...(keys["state:lohnsaetze"] || {}) }; const sd = normSd(sdRoh);
      const weeks = (keys["plan:index"] || []).map((t) => keys["plan:week:" + t]).filter(Boolean).map((w) => (w.blocks && w.blocks[0] && w.blocks[0].days ? w : unpackWeek(w)));
      const data = { weeks, stammdaten: sd }; const eins = lohnEinsaetzeAus(data);
      const konfig = lohnMonatKonfig(keys["state:lohnkonfig"] || {}, null);
      const sm0 = statusMapAlle(data, keys["state:conf"] || {}, keys["state:conf2"] || {});
      const sm = konfig.nurBestaetigt ? statusMapMitAbrechnung(statusMapMitIst(sm0, keys["state:ist"] || {}), keys["state:zeitbefunde"] || {}, data) : null;
      const [c1, c2] = confKartenDerPaie(keys["state:conf"] || {}, keys["state:conf2"] || {});
      const raw2 = keys["state:conf2"] || {};
      const fiches = [...((sdRoh.mitarbeiter) || []).map((m) => ({ id: String(m.id), name: m.name })), ...Object.entries(sdRoh.austritte || {}).map(([id, e]) => ({ id, name: e && e.name }))];
      const ZS = new Set(ziele.map(ns));
      const art = (k, tag, e) => k == null ? "aucune" : k === `${tag}_${ns(e.name)}` ? "nom(namensSchluessel)" : (e.maId && (k === `${tag}_${String(e.maId).trim()}` || k === `${tag}_${ns(e.maId)}`)) ? "maId" : "index(nom inscrit)";
      for (const e of eins) {
        if (!e || !ZS.has(ns(e.name)) || monthKey(e.date) !== MONAT) continue;
        const w = weeks[e.wi] || {}; const tag = w.tag || "";
        const f = fiches.find((x) => e.maId && x.id === String(e.maId).trim()) || null;
        const kAus = Object.prototype.hasOwnProperty.call(c2, `${tag}_${ns(e.name)}`) ? `${tag}_${ns(e.name)}` : null;
        const kAn = wochenEintragSchluessel(c2, tag, e.name, e.maId, true);
        const eAn = kAn ? c2[kAn] : null, eAus = kAus ? c2[kAus] : null;
        const k1Aus = Object.prototype.hasOwnProperty.call(c1, `${tag}_${ns(e.name)}`), k1An = wochenEintragSchluessel(c1, tag, e.name, e.maId, true);
        const st = sm ? sm.get(e.id) : sm0.get(e.id);
        zellen.push({ z: ns(e.name), wi: e.wi,
          maIdZelle: !!(e.maId), abMaIdGleich: !e.abMaId || String(e.abMaId).trim() === String(e.maId || "").trim(), ficheTrouvee: !!f,
          nomStrictFiche: !!(f && e.name === f.name), nomNsFiche: !!(f && ns(e.name) === ns(f.name)),
          clefMaIdExiste: !!(e.maId && (`${tag}_${String(e.maId).trim()}` in raw2 || `${tag}_${ns(e.maId)}` in c2)), clefNomBruteExiste: `${tag}_${e.name}` in raw2,
          conf2AUS: !!eAus, conf2AN: !!eAn, artAN: art(kAn, tag, e), memeEntree: kAus === kAn,
          entreeAN_maId: eAn && eAn.maId ? (f && String(eAn.maId).trim() === f.id ? "=fiche" : "autre") : "sans",
          schichtAUS: !!(eAus && eAus.schichten && (eAus.schichten[sKey(e)] || eAus.schichten[`b${e.block}:t${e.tag}`])),
          schichtAN: !!(eAn && eAn.schichten && (eAn.schichten[sKey(e)] || eAn.schichten[`b${e.block}:t${e.tag}`])),
          schichtAUSRang: eAus && eAus.schichten ? (eAus.schichten[sKey(e)] ? "avec rang" : (eAus.schichten[`b${e.block}:t${e.tag}`] ? "SANS rang" : "absente")) : "pas d'entrée",
          v1MaIdExiste: !!(e.maId && (`${tag}_${String(e.maId).trim()}` in (keys["state:conf"] || {}) || `${tag}_${ns(e.maId)}` in c1)),
          confV1AUS: k1Aus, confV1AN: !!k1An, statut: st ? st.st : "fehlt", zaehlt: zaehltMit(e, konfig, sm), h: C(spanH(e.uhrzeit || (e.day && e.day.uhrzeit))), an });
      }
    }
    process.stdout.write("\n@@D@@" + JSON.stringify({ zeilen, zellen }) + "\n"); process.exit(0);
  } catch (e) { process.stdout.write("\n@@D@@" + JSON.stringify({ fehler: (e && e.constructor && e.constructor.name) || "Error" }) + "\n"); process.exit(3); }
}
const lauf = (keys, karte, ziele = []) => {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), racine, "--lauf"], { input: JSON.stringify({ keys, karte, ziele }), encoding: "utf8", stdio: ["pipe", "pipe", "ignore"], env: { ...process.env, TZ: "Europe/Berlin" }, maxBuffer: 256 << 20 });
  const l = String(r.stdout || "").split("\n").reverse().find((x) => x.startsWith("@@D@@")); const v = l ? JSON.parse(l.slice(5)) : { fehler: "KeinErgebnis" };
  if (v.fehler) throw new Error("calcul : " + v.fehler); return v;
};
const parse = (v) => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return v; } };
let keys, karte;
if (mode === "--monde") {
  const { sql } = await imp("scripts/v10/balayage/sql-mondes.mjs");
  const lire = async (q) => { if (!/^select\s/i.test(q.trim()) || /;/.test(q)) throw new Error("lecture seule : un SELECT"); return sql(process.argv[4], `begin transaction read only; ${q}; rollback;`); };
  keys = {}; for (const r of (await lire("select key, value from public.app_state where key like 'state:%' or key like 'plan:%' or key like 'app:%'")) || []) keys[r.key] = parse(r.value);
  const k = await lire("select value from public.app_config where key = 'read_from'"); karte = (k && k[0] && parse(k[0].value)) || {};
} else ({ keys, karte } = JSON.parse(readFileSync(0, "utf8")));
const aus = { ...karte }; delete aus[KEY]; const an = { ...karte, [KEY]: "an" };
const A0 = lauf(keys, aus), N0 = lauf(keys, an);
const idx = (L) => new Map(L.map((z) => [z.b + "|" + z.n, z])); const iA = idx(A0.zeilen), iN = idx(N0.zeilen);
const alle = [...new Set([...iA.keys(), ...iN.keys()])].sort((x, y) => (md5(x) < md5(y) ? -1 : 1)); const P = new Map(alle.map((k, i) => [k, "P" + (i + 1)]));
const geaendert = alle.filter((k) => { const a = iA.get(k), n = iN.get(k); return !a || !n || a.st !== n.st || a.az !== n.az; });
const ziele = [...new Set(geaendert.map((k) => k.slice(k.indexOf("|") + 1)))];
const ZA = lauf(keys, aus, ziele).zellen, ZN = lauf(keys, an, ziele).zellen;
const h = (ct) => (ct / 100).toFixed(2); const out = [`diag 1059-E · ${MONAT} · lignes qui changent : ${geaendert.length}`];
const zaehl = (L, f) => { const m = {}; for (const x of L) { const v = String(f(x)); m[v] = (m[v] || 0) + 1; } return Object.entries(m).map(([k, n]) => `${k}:${n}`).join(" "); };
for (const k of geaendert) {
  const nm = k.slice(k.indexOf("|") + 1); const { namensSchluessel: ns } = await imp("src/lib/format.js");
  const a = ZA.filter((x) => x.z === ns(nm)), n = ZN.filter((x) => x.z === ns(nm));
  out.push(`${P.get(k)} : heures ligne AUS ${h((iA.get(k) || {}).st || 0)} → AN ${h((iN.get(k) || {}).st || 0)} · cellules du mois ${a.length}/${n.length}`);
  for (const [lab, f] of [["maId cellule", (x) => x.maIdZelle], ["abMaId = maId", (x) => x.abMaIdGleich], ["fiche du maId trouvée", (x) => x.ficheTrouvee], ["nom cellule === nom fiche (strict)", (x) => x.nomStrictFiche], ["nom cellule ≡ fiche (namensSchluessel)", (x) => x.nomNsFiche],
    ["clé conf2 « <tag>_<maId> » existe", (x) => x.clefMaIdExiste], ["clé conf2 « <tag>_<nom brut> » existe", (x) => x.clefNomBruteExiste], ["conf2 trouvée AUS", (x) => x.conf2AUS], ["conf2 trouvée AN", (x) => x.conf2AN], ["forme de la clé AN", (x) => x.artAN], ["même entrée AUS/AN", (x) => x.memeEntree],
    ["maId DANS l'entrée AN", (x) => x.entreeAN_maId], ["Schicht dans l'entrée AUS", (x) => x.schichtAUS], ["Schicht dans l'entrée AN", (x) => x.schichtAN], ["clé de la Schicht dans l'entrée AUS", (x) => x.schichtAUSRang], ["clé conf v1 « <tag>_<maId> » existe", (x) => x.v1MaIdExiste], ["conf v1 trouvée AUS", (x) => x.confV1AUS], ["conf v1 trouvée AN", (x) => x.confV1AN]])
    out.push(`  ${lab} : ${zaehl(a, f)}`);
  out.push(`  statut AUS : ${zaehl(a, (x) => x.statut)} · statut AN : ${zaehl(n, (x) => x.statut)}`);
  out.push(`  comptée AUS : ${zaehl(a, (x) => x.zaehlt)} (${h(a.filter((x) => x.zaehlt).reduce((s, x) => s + x.h, 0))} h brutes uhrzeit) · comptée AN : ${zaehl(n, (x) => x.zaehlt)} (${h(n.filter((x) => x.zaehlt).reduce((s, x) => s + x.h, 0))} h brutes uhrzeit)`);
  const perdues = a.map((x, i) => [x, n[i]]).filter(([x, y]) => y && x.zaehlt && !y.zaehlt);
  out.push(`  cellules comptées AUS et PAS AN : ${perdues.length} (${h(perdues.reduce((s, [x]) => s + x.h, 0))} h brutes) · leur forme de clé AN : ${zaehl(perdues.map(([x]) => x), (x) => x.artAN)} · statut AN : ${zaehl(perdues.map(([, y]) => y), (y) => y.statut)} · leur clé de Schicht sous AUS : ${zaehl(perdues.map(([x]) => x), (x) => x.schichtAUSRang)}`);
}
console.log(out.join("\n"));
