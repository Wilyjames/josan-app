// ============================================================
//  PROFILS 1111 · M2.p-gf-f · PASSAGE 1, FORMULAIRES : vide · invalide · valide.
//  Pour chaque écran donné : ouvrir le premier formulaire (bouton « + / Neu / Hinzufügen / Anlegen / Erfassen »),
//  puis trois gestes, en comptant les LIGNES DE LA BASE avant/après chaque geste :
//    (a) VIDE     : valider sans rien saisir  → attendu : refus visible (message, aria-invalid, bouton inerte) ET 0 ligne écrite.
//    (b) INVALIDE : lettres dans un nombre, date impossible (31.02.2026), e-mail sans @ → attendu : refus visible ET 0 ligne écrite.
//    (c) VALIDE   : chaque champ requis rempli → attendu : écriture + confirmation.
//  Monde de banc JETABLE (PGlite en mémoire), local, réseau coupé hors 127.0.0.1. Rien n'est écrit dans le dépôt.
//  Aucun nom de personne n'est saisi : les valeurs sont « Bankwert », « BW-1 », des nombres.
//  Code 0 = mesure faite (ce n'est pas un banc).
//    TZ=UTC BANK_TMP=<tmp> node scripts/profils-1111/gf-f-formulare.mjs [--rolle chefin] [--nur a,b] [--aus f.json]
// ============================================================
import fs from "node:fs";
import { starten, warten } from "./gf-f-lib.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const rolle = arg("rolle", "chefin");
const ECRANS = (arg("nur", "") ? arg("nur", "").split(",") : ["antr", "bestaetigungen", "projekte", "koord", "dokumente", "auditmappe", "datencenter", "lohn", "durchfuehrung", "kosten", "schulungen", "medizinisch", "psakleidung", "urlaubverw", "notation", "ziele", "material", "unterkunft"]);
// « ＋ » est le PLUS PLEINE LARGEUR (U+FF0B) : c'est celui que l'app emploie partout, pas le « + » ordinaire.
const OEFFNER = /^(\+|＋|➕|☎|Neu|Neue|Neuer|Neues|Hinzufügen|Anlegen|Erfassen|Eintragen|Anfordern|Anfrage|Erstellen|Aufgabe zuweisen|Ziel anlegen)/i;
const ABSENDEN = /^(Speichern|Anlegen|Erstellen|Senden|Absenden|Hinzufügen|Eintragen|Übernehmen|Anfordern|Bestätigen|Sichern|Zuweisen|OK)$/i;
//  AUCUN NOM DE PERSONNE DANS LE DÉPÔT (PROTOCOLE §7) : le monde de banc porte des noms factices, on les coupe quand même.
const sauber = (x) => typeof x === "string" ? x.replace(/👤[^—|,;]*/g, "👤…").replace(/\b[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+\b/g, "…") : x;

let h; try { h = await starten(); } catch (e) { console.error("BANK KAPUTT", e); process.exit(2); }
// pg_stat_user_tables.n_live_tup est une ESTIMATION (elle bougeait de +3 sans AUCUNE requête) : on compte pour de vrai.
const TABELLEN = (await h.db.query("select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1")).rows.map((r) => r.table_name);
const zaehl_sql = "select " + TABELLEN.map((t, i) => `(select count(*) from public."${t}") z${i}`).join(", ");
const zeilen = async () => { const r = (await h.db.query(zaehl_sql)).rows[0]; return Object.values(r).reduce((a, b) => a + Number(b), 0); };
const nach_tabelle = async () => { const r = (await h.db.query(zaehl_sql)).rows[0]; const o = {}; TABELLEN.forEach((t, i) => { o[t] = Number(r["z" + i]); }); return o; };
// UN ENREGISTREMENT N'EST PAS UNE LIGNE : une Schulung, un Ziel, un coût vivent comme CHAMP d'une ligne JSON de
// app_state (state:verwaltung.schulungen …). Compter les lignes ne les voit pas. On relève donc aussi la TAILLE
// de chaque valeur app_state : si une valeur change, une écriture a eu lieu, et on dit laquelle.
const nach_wert = async () => Object.fromEntries((await h.db.query("select key, length(value::text) n, coalesce(version,0) v from public.app_state")).rows.map((r) => [r.key, `${r.n}/${r.v}`]));
const c = await h.kontext(1440); const page = await c.newPage();
let errs = []; page.on("pageerror", (e) => errs.push("PAGEERROR " + String(e).slice(0, 200))); page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 160)); });
await h.anmelden(page, rolle);

const schirm = () => page.evaluate(({ oeff, abs }) => {
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const dlg = document.querySelector('[role=dialog],dialog[open],.modal,.dlg') ;
  const wurzel = dlg || document.querySelector("main") || document.body;
  const felder = [...wurzel.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select")].filter((e) => !e.disabled && !e.readOnly && sichtbar(e));
  const knopf = [...wurzel.querySelectorAll("button,[role=button]")].filter((e) => !e.disabled && sichtbar(e));
  return {
    dialog: !!dlg,
    oeffner: knopf.filter((e) => new RegExp(oeff).test(e.innerText.trim())).map((e) => e.innerText.trim().replace(/\s+/g, " ").slice(0, 30)),
    absender: knopf.filter((e) => new RegExp(abs).test(e.innerText.trim())).map((e) => ({ t: e.innerText.trim().replace(/\s+/g, " ").slice(0, 30), aus: e.disabled || e.getAttribute("aria-disabled") === "true" })),
    felder: felder.map((e) => ({ tag: e.tagName.toLowerCase(), typ: e.type || null, pflicht: e.required || e.getAttribute("aria-required") === "true",
      name: (e.name || e.getAttribute("aria-label") || e.placeholder || e.id || "").replace(/\s+/g, " ").slice(0, 30), wert: String(e.value || "").slice(0, 20) })),
    ungueltig: [...wurzel.querySelectorAll('[aria-invalid="true"],.inp-fehler,.feld-fehler,.err')].length,
    meldung: [...document.querySelectorAll('.toast,[role=alert],[role=status],.tst,.fehler,.form-fehler')].map((e) => e.innerText.trim().replace(/\s+/g, " ").slice(0, 140)).filter(Boolean).slice(0, 4),
  };
}, { oeff: OEFFNER.source, abs: ABSENDEN.source });

const klick = (txt) => page.evaluate(({ t, abs, oeff }) => {
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const dlg = document.querySelector('[role=dialog],dialog[open],.modal,.dlg');
  const wurzel = dlg || document.querySelector("main") || document.body;
  const re = t === "__oeffner" ? new RegExp(oeff) : t === "__absender" ? new RegExp(abs) : null;
  const k = [...wurzel.querySelectorAll("button,[role=button]")].filter((e) => !e.disabled && sichtbar(e))
    .find((e) => (re ? re.test(e.innerText.trim()) : e.innerText.trim() === t));
  if (!k) return false; k.scrollIntoView({ block: "center" }); k.click(); return true;
}, { t: txt, abs: ABSENDEN.source, oeff: OEFFNER.source });

/** remplit chaque champ : art="ungueltig" (lettres dans un nombre, 31.02.2026, e-mail sans @) ou "gueltig". */
const fuellen = (art) => page.evaluate(({ art }) => {
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const dlg = document.querySelector('[role=dialog],dialog[open],.modal,.dlg');
  const wurzel = dlg || document.querySelector("main") || document.body;
  const setz = (el, v) => { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value"); d.set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };
  let n = 0;
  for (const e of [...wurzel.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select")]) {
    if (e.disabled || e.readOnly || !sichtbar(e)) continue;
    if (e.tagName === "SELECT") { const o = [...e.options].filter((x) => x.value); if (o.length) { setz(e, art === "gueltig" ? o[0].value : o[o.length - 1].value); n++; } continue; }
    const t = (e.type || "text").toLowerCase();
    const etikett = ((e.name || "") + " " + (e.getAttribute("aria-label") || "") + " " + (e.placeholder || "") + " " + (e.id || "")).toLowerCase();
    const zahlig = /betrag|€|eur|zahl|summe|preis|menge|anzahl|stunden|satz|kosten|prozent|km/.test(etikett);
    const v = art === "ungueltig"
      ? ({ number: "abc", date: "2026-02-31", email: "bankwert.ohne-at", time: "99:99", tel: "abc" })[t] ?? "   "
      : zahlig ? "12,50"       // format allemand : « Keine gültige Zahl (z. B. 7,5) » refuse « 12 » écrit en lettres
      : ({ number: "12", date: "2026-11-12", email: "bankwert@bank.test", time: "08:00", tel: "0000", url: "http://127.0.0.1/" })[t] ?? "Bankwert BW-1";
    setz(e, v); n++;
  }
  return n;
}, { art });

const aus = { rolle, quand: new Date().toISOString(), ecrans: {} };
for (const v of ECRANS) {
  errs = [];
  await h.menue(page, v); await warten(3200);
  const r = { gesten: {} };
  const s0 = await schirm();
  r.oeffner = s0.oeffner.slice(0, 4).map(sauber); r.felder_direkt = s0.felder.length;
  if (!s0.oeffner.length && !s0.felder.length) { r.note = "ni bouton d'ouverture ni champ"; aus.ecrans[v] = r; console.log(`${v.padEnd(16)} — ${r.note}`); continue; }
  if (s0.oeffner.length) { await klick("__oeffner"); await warten(2500); }
  const s1 = await schirm();
  r.dialog = s1.dialog; r.felder = s1.felder.length; r.pflicht = s1.felder.filter((f) => f.pflicht).length; r.absender = s1.absender.map((b) => ({ ...b, t: sauber(b.t) }));
  r.feldnamen = s1.felder.map((f) => sauber(f.name)).filter(Boolean).slice(0, 12);
  if (!s1.felder.length) { r.note = "aucun champ après l'ouverture"; aus.ecrans[v] = r; console.log(`${v.padEnd(16)} — ${r.note} (ouvreurs : ${r.oeffner.join("/")})`); continue; }

  for (const art of ["vide", "invalide", "valide"]) {
    if (art === "invalide") r.gesten[art] = { gefuellt: await fuellen("ungueltig") };
    else if (art === "valide") r.gesten[art] = { gefuellt: await fuellen("gueltig") };
    else r.gesten[art] = {};
    const g = r.gesten[art];
    const t0_tab = await nach_tabelle(); const n_vor = Object.values(t0_tab).reduce((a, b) => a + b, 0);
    const w0 = await nach_wert();
    const a0 = h.antworten.length; const e0 = errs.length;
    g.abgesandt = await klick("__absender");
    await warten(3000);
    const sN = await schirm();
    g.zeilen = [n_vor, await zeilen()];
    g.geschrieben = g.zeilen[1] - g.zeilen[0];
    if (g.geschrieben) { const t1 = await nach_tabelle(); g.tabellen = Object.keys(t1).filter((t) => t1[t] !== (t0_tab[t] || 0)).map((t) => `${t} ${t0_tab[t] || 0}→${t1[t]}`); }
    const w1 = await nach_wert();
    g.werte = [...new Set([...Object.keys(w0), ...Object.keys(w1)])].filter((k) => w0[k] !== w1[k]).map((k) => `${k} ${w0[k] || "—"}→${w1[k] || "—"}`);
    g.schreibanfragen = h.antworten.slice(a0).filter((a) => a.m !== "GET" && a.m !== "OPTIONS").map((a) => `${a.m} ${a.pfad.slice(0, 70)} ${a.status}`).slice(0, 4);
    g.meldung = sN.meldung.map(sauber); g.ungueltig = sN.ungueltig; g.dialog_noch_da = sN.dialog; g.errs = [...new Set(errs.slice(e0))].slice(0, 3);
    // jugement : vide / invalide doivent être REFUSÉS de façon visible et ne RIEN écrire
    // SANS bouton de validation trouvé, rien n'est jugé : « non mesuré » (et pas « refusé »).
    g.urteil = !r.absender.length || !g.abgesandt ? "non mesuré (pas de bouton de validation)"
      : art === "valide"
      ? (g.geschrieben > 0 || g.werte.length || g.schreibanfragen.some((x) => / 2\d\d$/.test(x)) ? "ok" : "rien écrit")
      : (g.geschrieben > 0 || g.werte.length ? "ÉCRIT QUAND MÊME" : (g.meldung.length || g.ungueltig || r.absender.some((b) => b.aus) ? "refusé, dit" : "refusé, MUET"));
    if (art !== "valide" && g.geschrieben === 0 && g.urteil === "refusé, MUET") g.urteil = "refusé, MUET (rien à l'écran)";
  }
  aus.ecrans[v] = r;
  const l = Object.entries(r.gesten).map(([k, g]) => `${k}:${g.urteil}${g.geschrieben ? "(+" + g.geschrieben + " lignes)" : ""}${g.werte && g.werte.length ? "(" + g.werte.join("; ") + ")" : ""}`).join(" · ");
  console.log(`${v.padEnd(16)} champs ${String(r.felder).padStart(3)} (dont requis ${r.pflicht}) ${r.dialog ? "dialogue" : "page   "} · ${l}`);
  // revenir à un état propre
  await page.keyboard.press("Escape"); await warten(600);
}
const datei = arg("aus", ""); if (datei) fs.writeFileSync(datei, JSON.stringify(aus, null, 1));
await h.schluss(); process.exit(0);
