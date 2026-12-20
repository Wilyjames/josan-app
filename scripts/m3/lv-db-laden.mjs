#!/usr/bin/env node
// ============================================================
//  M3 · LV DB (08.12.2026) — les LV « josan-lv/1 » dans state:projekte, SANS l'écran.
//
//  Fait EXACTEMENT ce que fait « LV importieren → Prüfen → Übernehmen » (LvDbPanel.jsx, Import) :
//   · Prüfen      = lvJsonLesen(docs)                        (refus au moindre fehler) ;
//   · Vorschau    = lvDbVorschau(projekt, [doc], { zuordnung: {} })   (le rapport) ;
//   · Übernehmen  = projekteRepository.aendern(id, (p) => lvDbAnwenden(p, [doc], { zuordnung: {}, jetzt }))
//                   → alle[i] = { ...alle[i], ...teil, geaendert: <ISO> } ; même patch déjà là = rien (unveraendert).
//  La fusion n'est PAS réécrite ici : lvJsonLesen / lvDbVorschau / lvDbAnwenden viennent de src/modules/projekte/lvDb.js.
//  Seule l'enveloppe de `aendern` (3 lignes, repository.js:381) est reproduite : `geaendert` et la règle « unveraendert ».
//
//  Rattachement : par G-Nummer SEULEMENT (Projekt-Nr. du Los ou champ gNummer, la règle de lvDb.js#zielLos).
//  Refus si une G-Nummer touche 0 Los ou plus d'un Los dans tout l'état (aucun Los n'est jamais créé).
//
//  GARANTIE : tout projet / Los / Abruf / champ que l'import ne touche pas est identique à l'octet
//  (JSON comparé chemins touchés retirés) — vérifié ici, l'écriture n'a pas lieu sinon.
//
//  Usage : node scripts/m3/lv-db-laden.mjs --ein <state.json> --lv <dir> --aus <neu.json> [--md5 <hex>] [--jetzt <ISO>]
//    --ein   : la valeur BRUTE de app_state['state:projekte'] (tableau JSON)
//    --lv    : un dossier de *.json « josan-lv/1 » (un objet ou une liste par fichier, comme le sélecteur de l'écran)
//    --aus   : le nouvel état (JSON.stringify, comme sSet) ; à côté : <aus>.meta.json (pour lv-db-sql.mjs)
//    --md5   : md5(value::text) lu en base avec la valeur — refus si le fichier --ein n'est pas cette valeur
//    --jetzt : l'horodatage (importiertAm du LV, geaendert du projet) ; défaut : maintenant
// ============================================================
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { lvJsonLesen, lvDbVorschau, lvDbAnwenden, VERTRAG_FELDER, nrKey } from "../../src/modules/projekte/lvDb.js";
import { clean } from "../../src/lib/format.js";

/** Les champs qu'une position EXISTANTE peut recevoir de lvDbAnwenden (le reste — mengeNT, Abrufe… — n'y est pas). */
export const POS_FELDER = ["preis", "mengeLV", "einheit", "kurztext", "katalog", "langtext", "titel", "titelBez"];
/** Les champs qu'un Los existant peut recevoir. */
export const LOS_FELDER = ["gNummer", "titel", "lv", "positionen"];

const j = (x) => JSON.stringify(x);
/** Comme repository.js#aendern : absent ≡ {} ≡ "". */
const jAendern = (x) => { const t = JSON.stringify(x); return t === undefined || t === "{}" ? "" : t; };
export const md5Text = (t) => createHash("md5").update(t, "utf8").digest("hex");
/** psql -At ajoute un saut de ligne : un seul est retiré. */
export const rohOhneZeilenende = (t) => (t.endsWith("\r\n") ? t.slice(0, -2) : t.endsWith("\n") ? t.slice(0, -1) : t);

/** Le Los (dans tout l'état) d'une G-Nummer : la règle de lvDb.js#zielLos, sans zuordnung. */
function treffer(state, g) {
  const out = [];
  state.forEach((p, pi) => ((p && Array.isArray(p.lose)) ? p.lose : []).forEach((l, li) => {
    if (l && (nrKey(l.projektNr) === g || clean(l.gNummer) === g)) out.push({ pi, li, projektId: p.id, losId: l.id });
  }));
  return out;
}

/** Le projet sans les chemins que l'import a le droit de toucher. */
function ohneBeruehrt(p, { li, vertragFelder, altPosAnzahl }) {
  const x = JSON.parse(j(p));
  delete x.geaendert;
  if (x.vertrag && typeof x.vertrag === "object") { for (const f of vertragFelder) delete x.vertrag[f]; if (!Object.keys(x.vertrag).length) delete x.vertrag; }   // vertrag absent ≡ {} (lvDbAnwenden le crée)
  const l = x.lose[li];
  const pos = Array.isArray(l.positionen) ? l.positionen.slice(0, altPosAnzahl) : l.positionen;
  for (const f of LOS_FELDER) delete l[f];
  l.positionen_ohne_lv_felder = Array.isArray(pos) ? pos.map((q) => { const y = { ...q }; for (const f of POS_FELDER) delete y[f]; return y; }) : pos;
  return x;
}

/**
 * Le cœur (pur, testé) : { neu, bericht } ou throw. `docs` = les objets lus des fichiers, dans l'ordre.
 */
export function lvDbLaden(state, docs, { jetzt = Date.now() } = {}) {
  if (!Array.isArray(state)) throw new Error("state:projekte ist kein JSON-Array — nichts geschrieben");
  const ids = state.map((p) => p && p.id);
  if (new Set(ids).size !== ids.length) throw new Error("state:projekte: doppelte Projekt-id — nichts geschrieben");
  // Prüfen — exactement l'écran : lvJsonLesen sur la liste choisie
  const gelesen = lvJsonLesen(docs);
  if (gelesen.fehler.length) throw new Error("LV geprüft — Fehler:\n  " + gelesen.fehler.join("\n  "));
  const iso = new Date(jetzt).toISOString();
  // Rattachement : une G-Nummer = un Los, dans tout l'état ; un projet ne reçoit qu'un LV à la fois (un passage de l'écran par projet)
  const plan = gelesen.docs.map((doc) => {
    const g = clean(doc.gNummer);
    const t = treffer(state, g);
    if (t.length !== 1) throw new Error(`${g}: ${t.length} Lose mit dieser G-Nummer (${t.map((x) => `${x.projektId}/${x.losId}`).join(", ") || "keins"}) — genau 1 erwartet, nichts geschrieben`);
    return { doc, g, ...t[0] };
  });
  const proProjekt = new Map();
  plan.forEach((x) => { if (!proProjekt.has(x.pi)) proProjekt.set(x.pi, []); proProjekt.get(x.pi).push(x); });

  const neu = state.slice();
  const bericht = { jetzt: iso, projekte: [], warnungen: [], summe: { projekte: 0, lose: 0, positionenNeu: 0, positionenAktualisiert: 0, epGeaendert: 0, mengeGeaendert: 0, vertragFelder: 0, summeNetto: 0 } };
  for (const [pi, xs] of proProjekt) {
    const alt = state[pi];
    const pdocs = xs.map((x) => x.doc);
    // l'aperçu de l'écran — et la preuve que l'écran aurait choisi CE Los (zuordnung vide)
    const vor = lvDbVorschau(alt, pdocs, { zuordnung: {} });
    vor.warnungen.forEach((w) => bericht.warnungen.push(`${alt.id}: ${w}`));
    vor.lose.forEach((v, k) => { if (v.art !== "aktualisiert" || v.los !== xs[k].losId) throw new Error(`${xs[k].g}: das Panel würde einen anderen Los wählen (${v.art} ${v.los}) — nichts geschrieben`); });
    // Übernehmen — le patch de l'écran, puis l'enveloppe de aendern
    const teil = lvDbAnwenden(alt, pdocs, { zuordnung: {}, jetzt }) || {};
    const unveraendert = Object.keys(teil).length > 0 && Object.keys(teil).every((f) => jAendern(alt[f]) === jAendern(teil[f]));
    const p2 = unveraendert ? alt : { ...alt, ...teil, geaendert: iso };
    neu[pi] = p2;
    // rapport
    const altV = alt.vertrag || {}, neuV = p2.vertrag || {};
    const vertragFelder = VERTRAG_FELDER.filter((f) => j(altV[f]) !== j(neuV[f]));
    const vertragErgaenzt = vertragFelder.map((f) => ({ feld: f, alt: altV[f] ?? null, neu: neuV[f] }));
    const pb = { id: alt.id, titel: clean(alt.titel), unveraendert, vertragErgaenzt, lose: [] };
    xs.forEach((x, k) => {
      const v = vor.lose[k];
      const lAlt = alt.lose[x.li], lNeu = p2.lose[x.li];
      const altPos = Array.isArray(lAlt.positionen) ? lAlt.positionen : [];
      const imLv = new Set((lNeu.positionen || []).slice(altPos.length).map((q) => nrKey(q.nr)));   // les positions ajoutées (en fin de liste)
      const aktualisiert = altPos.filter((q) => (x.doc.titel || []).some((t) => (t.positionen || []).some((r) => nrKey(r.oz) === nrKey(q.nr)))).length;
      const feldAenderung = [];
      altPos.forEach((q, i) => { const n = lNeu.positionen[i]; for (const f of ["einheit", "kurztext", "katalog", "langtext", "titel", "titelBez"]) if (j(q[f]) !== j(n[f])) feldAenderung.push({ nr: q.nr, feld: f, alt: q[f] ?? null, neu: n[f] }); });
      pb.lose.push({ gNummer: x.g, losId: x.losId, projektNr: lAlt.projektNr, positionenLv: v.positionen, positionenNeu: imLv.size, positionenNeuNr: [...imLv],
        positionenAktualisiert: aktualisiert, geaendert: v.geaendert, ohneLv: v.ohneLv, feldAenderung, summeNetto: lNeu.lv && lNeu.lv.summeNetto,
        gNummerGesetzt: j(lAlt.gNummer) !== j(lNeu.gNummer), titelGesetzt: j(lAlt.titel) !== j(lNeu.titel) ? { alt: lAlt.titel ?? null, neu: lNeu.titel } : null,
        abrufe: Array.isArray(lAlt.abrufe) ? lAlt.abrufe.length : 0 });
      // GARANTIE : hors chemins touchés, identique à l'octet
      if (lNeu.positionen.length !== altPos.length + imLv.size) throw new Error(`${x.g}: Positionen verloren`);
      const a = j(ohneBeruehrt(alt, { li: x.li, vertragFelder, altPosAnzahl: altPos.length }));
      const b = j(ohneBeruehrt(p2, { li: x.li, vertragFelder, altPosAnzahl: altPos.length }));
      if (a !== b) throw new Error(`${alt.id}: Änderung außerhalb der LV-Felder — nichts geschrieben`);
      if (p2.lose.length !== alt.lose.length) throw new Error(`${alt.id}: Anzahl der Lose geändert — nichts geschrieben`);
    });
    bericht.projekte.push(pb);
  }
  // GARANTIE : les autres projets, et l'ordre, à l'octet
  if (neu.length !== state.length) throw new Error("Anzahl der Projekte geändert");
  state.forEach((p, i) => { if (!proProjekt.has(i) && j(p) !== j(neu[i])) throw new Error(`${p && p.id}: unberührtes Projekt geändert`); if ((p && p.id) !== (neu[i] && neu[i].id)) throw new Error("Reihenfolge geändert"); });
  const s = bericht.summe;
  bericht.projekte.forEach((p) => {
    if (!p.unveraendert) s.projekte += 1;
    s.vertragFelder += p.vertragErgaenzt.length;
    p.lose.forEach((l) => { s.lose += 1; s.positionenNeu += l.positionenNeu; s.positionenAktualisiert += l.positionenAktualisiert;
      s.epGeaendert += l.geaendert.filter((g) => g.feld === "EP").length; s.mengeGeaendert += l.geaendert.filter((g) => g.feld === "Menge LV").length;
      s.summeNetto = Math.round((s.summeNetto + (+l.summeNetto || 0)) * 100) / 100; });
  });
  bericht.gNummern = plan.map((x) => x.g);
  bericht.anzahl = plan.length;
  return { neu, bericht };
}

const euro = (x) => (Math.round((+x || 0) * 100) / 100).toFixed(2).replace(".", ",");
export function berichtText(b) {
  const z = [`LV-DB-Import 1208 — ${b.anzahl} LV, jetzt ${b.jetzt}`];
  b.projekte.forEach((p) => {
    z.push("", `Projekt ${p.id} « ${p.titel} »${p.unveraendert ? " — UNVERÄNDERT (nichts zu schreiben)" : ""}`);
    if (p.vertragErgaenzt.length) p.vertragErgaenzt.forEach((v) => z.push(`  vertrag.${v.feld}: ${j(v.alt)} → ${j(v.neu)}`)); else z.push("  vertrag: nichts ergänzt");
    p.lose.forEach((l) => {
      z.push(`  Los ${l.losId} (Projekt-Nr ${l.projektNr}, G ${l.gNummer}) : ${l.positionenLv} LV-Positionen · neu ${l.positionenNeu} · aktualisiert ${l.positionenAktualisiert} · ohne LV (bleiben) ${l.ohneLv.length} · Abrufe ${l.abrufe} (unberührt) · LV netto ${euro(l.summeNetto)} €`);
      if (l.gNummerGesetzt) z.push(`    gNummer gesetzt: ${l.gNummer}`);
      if (l.titelGesetzt) z.push(`    titel: ${j(l.titelGesetzt.alt)} → ${j(l.titelGesetzt.neu)}`);
      if (l.positionenNeuNr.length) z.push(`    neue Positionen: ${l.positionenNeuNr.join(", ")}`);
      l.geaendert.forEach((g) => z.push(`    ⚠ ${g.nr} ${g.feld}: ${g.alt} → ${g.neu}`));
      l.feldAenderung.forEach((g) => z.push(`    ${g.nr} ${g.feld}: ${j(g.alt)} → ${j(g.neu)}`));
      if (l.ohneLv.length) z.push(`    nicht im LV (bleiben): ${l.ohneLv.join(", ")}`);
    });
  });
  const s = b.summe;
  z.push("", `SUMME : ${s.projekte} Projekt(e) geändert · ${s.lose} Los(e) · Positionen neu ${s.positionenNeu} · aktualisiert ${s.positionenAktualisiert} · EP geändert ${s.epGeaendert} · Menge LV geändert ${s.mengeGeaendert} · vertrag-Felder ergänzt ${s.vertragFelder} · LV netto ${euro(s.summeNetto)} €`);
  b.warnungen.forEach((w) => z.push(`Warnung: ${w}`));
  z.push("GARANTIE geprüft : alles außerhalb von vertrag(leere Felder) / Los.{gNummer,titel,lv,positionen[" + POS_FELDER.join(",") + "] + neue Positionen} / Projekt.geaendert ist byte-gleich.");
  return z.join("\n");
}

function arg(name, argv) { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; }

export function main(argv = process.argv.slice(2)) {
  const ein = arg("--ein", argv), dir = arg("--lv", argv), aus = arg("--aus", argv), md5 = arg("--md5", argv), jetztArg = arg("--jetzt", argv);
  if (!ein || !dir || !aus) throw new Error("Usage: node scripts/m3/lv-db-laden.mjs --ein <state.json> --lv <dir> --aus <neu.json> [--md5 <hex>] [--jetzt <ISO>]");
  const roh = rohOhneZeilenende(readFileSync(ein, "utf8"));
  const md5Ein = md5Text(roh);
  if (md5 && md5.toLowerCase() !== md5Ein) throw new Error(`--ein ist nicht der gelesene Wert : md5 ${md5Ein} ≠ ${md5} — nichts geschrieben`);
  const state = JSON.parse(roh);
  const docs = [];
  for (const f of readdirSync(dir).filter((x) => x.toLowerCase().endsWith(".json")).sort()) {
    const d = JSON.parse(readFileSync(join(dir, f), "utf8"));
    (Array.isArray(d) ? d : [d]).forEach((x) => docs.push(x));   // comme LvDbPanel.jsx#dateien
  }
  if (!docs.length) throw new Error(`${dir}: keine *.json`);
  const jetzt = jetztArg ? Date.parse(jetztArg) : Date.now();
  if (!Number.isFinite(jetzt)) throw new Error("--jetzt: kein Datum");
  const { neu, bericht } = lvDbLaden(state, docs, { jetzt });
  const text = JSON.stringify(neu);   // comme storage.js#sSet
  writeFileSync(aus, text);
  const meta = { schluessel: "state:projekte", anzahl: bericht.anzahl, g_nummern: bericht.gNummern,
    projekte: bericht.projekte.filter((p) => !p.unveraendert).map((p) => p.id), md5_ein: md5Ein, md5_neu: md5Text(text),
    ein_kanonisch: JSON.stringify(state) === roh, jetzt: bericht.jetzt, summe: bericht.summe };
  writeFileSync(aus + ".meta.json", JSON.stringify(meta, null, 1) + "\n");
  console.log(berichtText(bericht));
  console.log(`\nEingabe md5 ${md5Ein} · kanonisch (JSON.stringify) : ${meta.ein_kanonisch ? "ja — unberührte Projekte auch im gespeicherten Text byte-gleich" : "NEIN — gleiche Werte, anderer Leerraum/Zahlformat"}`);
  console.log(`Geschrieben : ${resolve(aus)} (md5 ${meta.md5_neu}) · ${resolve(aus + ".meta.json")}`);
  return { neu, bericht, meta };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(); } catch (e) { console.error("ABBRUCH : " + ((e && e.message) || e)); process.exit(1); }
}
