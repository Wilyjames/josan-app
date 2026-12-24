// P1 24.12 : inventaire visible, avant / aujourd'hui (jetable, pas commis)
import fs from "node:fs"; import path from "node:path";
export const [,, NAME, DIST, KARTE, AUS] = process.argv; const ECR = path.dirname(AUS);
export const { bankStarten } = await import("./bank.mjs"); const { BAUSTELLEN, MONTAG } = await import("./woche.mjs");
const plus = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10), de = (i) => i.split("-").reverse().join(".");
const p4 = JSON.parse(fs.readFileSync(path.join(ECR, "p4.json"), "utf8")), dossier = JSON.parse(fs.readFileSync(path.join(ECR, "dossier.json"), "utf8"));
const kv = (db, key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
export const holen = async (db, key) => { const r = (await db.query("select value from public.app_state where key=$1", [key])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };
export async function welt(db) {
  const alt = await holen(db, "state:projekte"); const woche = (await holen(db, "plan:index")) || [];
  const pj = [["F", "Büro-Projekt Fulda (Übung)", "A"], ["K", "Büro-Projekt Kassel (Übung)", "B"], ["L", "Büro-Projekt Limburg (Übung)", "C"], ["M", "Büro-Projekt Mainz (Übung)", "D"]].map(([b, titel, bst], i) => { const B = BAUSTELLEN.find((x) => x.id === bst);
    return { ...alt[i % 3], id: "pa-bp-" + b, titel, kunde: B.kunde, pnr: "P-91" + i, anrs: [B.anr], baustellen: [B.name], ln_modus: "infrago_buero", ln_buchstabe: b, nachtragModell: true, lose: (alt[i % 3].lose || []).map((l) => ({ ...l, id: "los-" + b, projektNr: "P-91" + i })) }; });
  await kv(db, "state:projekte", [...pj, ...alt.map((p) => ({ ...p, anrs: p.anrs.filter((a) => !pj.some((x) => x.anrs.includes(a))), baustellen: p.baustellen.filter((a) => !pj.some((x) => x.baustellen.includes(a))) }))]);
  const doks = []; pj.forEach((p, i) => [0, 1, 2].forEach((w) => { const von = plus(MONTAG, -7 * w), bis = plus(von, 4), roh = w === 2 ? p4.frei : p4.vorher, id = `dok-pa-${p.ln_buchstabe}${w}`, B = BAUSTELLEN.find((b) => b.name === p.baustellen[0]);
    const tag = (woche[0] && typeof woche[0] === "string") ? `${de(von).slice(0, 5)}-${de(plus(von, 6)).slice(0, 5)}.${von.slice(2, 4)}` : "";
    doks.push({ ...JSON.parse(JSON.stringify(roh).replaceAll("P-Baustelle Muster", B.name).replaceAll("A-9001", B.anr)), id, wurzel: id, lnNummer: `${p.ln_buchstabe}-2026-00${10 + w}`, lnProjekt: p.id, baustelle: `${tag}|${"ABCD".indexOf(B.id)}`, zeitraum: { von, bis, art: "leistungszeitraum", label: `${de(von)} – ${de(bis)}` }, ...(w === 0 ? { unterschriften: [], zustand: "zu ergänzen" } : {}) }); }));
  await kv(db, "state:dokumente", doks);
  await kv(db, "projektierung:dossier:" + dossier.id, { format: 1, revision: 1, gespeichert: new Date().toISOString(), dossier });
  return `P1 : ${pj.length} projets Büro, ${doks.length} LN, 1 Projektierung ; index ${JSON.stringify(woche).slice(0, 80)}`;
}
