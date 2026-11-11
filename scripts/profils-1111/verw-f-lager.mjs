#!/usr/bin/env node
// M2.p-verw-f — SAISIE DU LAGERISTE : « Lager & Bestand » et « QR-Verfolgung & Verlauf », les deux écrans que le
// POINT D'ARRÊT du passage 1 laissait en attente. Pour chaque bouton d'ouverture (« + Artikel », « ⚖️ Lager-Abgleich » …) :
//   (a) VIDE     : valider sans rien saisir ;
//   (b) INVALIDE : lettres dans un nombre, date impossible (31.02.2026) ;
//   (c) VALIDE   : chaque champ rempli (nombres au format allemand, « 12,5 »).
// Relève à chaque geste : requêtes d'écriture + statut, message à l'écran, champs en aria-invalid, et l'état de la base
// AVANT/APRÈS — lignes ET taille de chaque valeur app_state (un article est un CHAMP d'une ligne JSON, pas une ligne).
// Monde de banc local jetable (verw-f-welt.mjs), réseau coupé hors 127.0.0.1. Aucun nom de personne n'est saisi.
//   TZ=UTC node scripts/profils-1111/verw-f-lager.mjs <rolle> <breite> <sortie.json> [onglet,onglet…]
import fs from "node:fs";
import { sitzung, ruhe } from "./verw-f-lib.mjs";
const [rolle, breite, sortie, nurArg] = process.argv.slice(2);
const ONGLETS = nurArg ? nurArg.split(",") : ["Lager & Bestand", "QR-Verfolgung & Verlauf"];
const s = await sitzung(rolle, Number(breite));
const { page, reqs } = s;
const warte = async (ms = 600) => { await page.waitForTimeout(ms); await ruhe(page, reqs, 4000, 600); };
const LESEN = /rpc\/(app_state_eigen_lesen|app_state_schreibbar|kv_tabellen_lesen|.*_lesen)|verlauf_anhaengen/;

const etat = async () => JSON.parse(await page.evaluate(async () => {
  const r = await fetch("/__sb/rest/v1/app_state?select=key,value", { headers: { accept: "application/json" } });
  const a = await r.json();
  return JSON.stringify(Object.fromEntries((Array.isArray(a) ? a : []).map((x) => [x.key, String(x.value || "").length])));
}));

const schirm = () => page.evaluate(() => {
  const si = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const d = document.querySelector("[role=dialog],dialog[open],.modal,.dlg");
  const w = d || document.querySelector("main") || document.body;
  return { dialog: !!d,
    champs: [...w.querySelectorAll("input:not([type=hidden]):not([type=file]),textarea,select")].filter((e) => !e.disabled && !e.readOnly && si(e)).length,
    ungueltig: w.querySelectorAll('[aria-invalid="true"],.inp-fehler,.feld-fehler').length,
    meldung: [...document.querySelectorAll(".toast,[role=alert],[role=status],.tst,.fehler")].map((e) => e.innerText.trim().replace(/\s+/g, " ").slice(0, 150)).filter(Boolean).slice(0, 4),
    boutons: [...w.querySelectorAll("button")].filter((e) => si(e)).map((e) => ({ t: e.innerText.trim().replace(/\s+/g, " ").slice(0, 30), aus: e.disabled })) };
});

const fuellen = (art) => page.evaluate(({ art }) => {
  const si = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const d = document.querySelector("[role=dialog],dialog[open],.modal,.dlg");
  const w = d || document.querySelector("main");
  const setz = (el, v) => { const de = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value"); de.set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };
  let n = 0;
  for (const e of w.querySelectorAll("input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea,select")) {
    if (e.disabled || e.readOnly || !si(e)) continue;
    if (e.tagName === "SELECT") { const o = [...e.options].filter((x) => x.value); if (o.length) { setz(e, art === "gueltig" ? o[0].value : o[o.length - 1].value); n++; } continue; }
    const t = (e.type || "text").toLowerCase();
    const et = ((e.getAttribute("aria-label") || "") + " " + (e.placeholder || "") + " " + (e.name || "")).toLowerCase();
    const zahlig = /menge|anzahl|bestand|stück|stuck|preis|betrag|€|zahl|min|max|km|nummer|nr/.test(et);
    const v = art === "ungueltig" ? ({ number: "abc", date: "2026-02-31", time: "99:99" })[t] ?? "   "
      : zahlig ? "12,5" : ({ date: "2026-11-12", time: "08:00", number: "12" })[t] ?? "Bankwert BW-1";
    setz(e, v); n++;
  }
  return n;
}, { art });

const aus = { rolle, breite: Number(breite), quand: new Date().toISOString(), onglets: {} };
for (const onglet of ONGLETS) {
  const r = { gesten: {} };
  await page.evaluate(() => { const e = document.querySelector('nav.side-nav [data-view="material"]'); e && e.click(); }); await warte(2500);
  const ok = await page.evaluate((t) => { const si = (e) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.height > 0; };
    const b = [...document.querySelectorAll("main button")].filter((e) => si(e)).find((e) => e.innerText.trim().startsWith(t)); if (!b) return false; b.click(); return true; }, onglet);
  await warte(3000);
  r.atteint = ok; r.url = page.url().replace(/^https?:\/\/[^/]+/, "");
  if (!ok) { aus.onglets[onglet] = r; console.log(`${onglet} — onglet introuvable`); continue; }
  const s0 = await schirm();
  // « + Artikel » d'abord : c'est le formulaire ; « ⚖️ Lager-Abgleich » est un rapprochement, pas une saisie
  r.ouvreurs = s0.boutons.filter((b) => !b.aus && /^(\+|＋|⚖)/.test(b.t)).map((b) => b.t)
    .sort((a, b) => (/^(\+|＋)/.test(b) ? 1 : 0) - (/^(\+|＋)/.test(a) ? 1 : 0));
  if (!r.ouvreurs.length) { r.note = "aucun bouton d'ouverture"; aus.onglets[onglet] = r; console.log(`${onglet} — ${r.note}`); continue; }
  const ouvreur = r.ouvreurs[0];
  for (const art of ["vide", "invalide", "valide"]) {
    await page.evaluate((t) => { const b = [...document.querySelectorAll("main button")].find((e) => e.innerText.trim() === t); b && b.click(); }, ouvreur);
    await warte(2000);
    const g = r.gesten[art] = { ouvreur };
    if (art !== "vide") g.rempli = await fuellen(art === "invalide" ? "ungueltig" : "gueltig");
    await warte(500);
    const e0 = await etat(); const n0 = reqs.length;
    g.envoye = await page.evaluate(() => { const si = (e) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.height > 0; };
      const d = document.querySelector("[role=dialog],dialog[open],.modal,.dlg"); const w = d || document.querySelector("main");
      const b = [...w.querySelectorAll("button")].filter((e) => !e.disabled && si(e)).find((e) => /^(✓\s*)?(Speichern|Anlegen|Hinzufügen|Erfassen|Übernehmen|Eintragen|Abgleich\w*)$/i.test(e.innerText.trim()));
      if (!b) return null; b.scrollIntoView({ block: "center" }); b.click(); return b.innerText.trim().slice(0, 30); });
    await warte(3500);
    const sN = await schirm(); const e1 = await etat();
    // verw-f-lib range ses requêtes en { m, p, st, post, body } : c'est CE nom-là qu'il faut lire.
    g.ecritures = reqs.slice(n0).filter((q) => /POST|PATCH|PUT|DELETE/.test(q.m) && !LESEN.test(q.p)).map((q) => `${q.m} ${q.p} → ${q.st}`.slice(0, 110)).slice(0, 6);
    g.valeurs = [...new Set([...Object.keys(e0), ...Object.keys(e1)])].filter((k) => e0[k] !== e1[k]).map((k) => `${k} ${e0[k] ?? "—"}→${e1[k] ?? "—"}`);
    g.meldung = sN.meldung; g.ungueltig = sN.ungueltig;
    g.urteil = g.envoye === null ? "non mesuré (pas de bouton de validation)"
      : art === "valide" ? (g.valeurs.length || g.ecritures.some((x) => / 2\d\d$/.test(x)) ? "ok" : "rien écrit")
      : (g.valeurs.length || g.ecritures.some((x) => / 2\d\d$/.test(x))) ? "ÉCRIT QUAND MÊME" : (g.meldung.length || g.ungueltig ? "refusé, dit" : "refusé, MUET");
    await page.keyboard.press("Escape"); await warte(400);
  }
  aus.onglets[onglet] = r;
  console.log(`${onglet.padEnd(26)} ${r.url.padEnd(22)} ouvreur «${ouvreur}» · ` + Object.entries(r.gesten).map(([k, g]) => `${k}:${g.urteil}${g.valeurs && g.valeurs.length ? "(" + g.valeurs.join("; ") + ")" : ""}`).join(" · "));
}
if (sortie) fs.writeFileSync(sortie, JSON.stringify(aus, null, 1));
await s.fin?.();
process.exit(0);
