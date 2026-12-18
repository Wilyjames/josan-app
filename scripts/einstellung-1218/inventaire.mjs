#!/usr/bin/env node
// ============================================================
//  EINSTELLUNG 1218 — inventaire de ce qui doit être « eingestellt » pour que tout marche seul, SAUF la paie et les projets.
//  Ordre du 18.12 (21:20, via la coordination). LECTURE SEULE : ce script lit le dépôt (et, si on les lui donne, les sorties
//  brutes de scripts/einstellung-1218/lecture-seule.sql lancée par la coordination sur le staging et la prod). Il n'écrit que
//  docs/plan-1217/EINSTELLUNG-1218.md et docs/plan-1217/einstellung-1218.json. Il n'applique RIEN : chaque entrée porte la
//  commande SQL exacte d'allumage, que la coordination applique après relecture (staging, smoke, prod, PAR CLASSE).
//
//  node scripts/einstellung-1218/inventaire.mjs [--ist-prod f.json] [--ist-staging f.json] [--prod-ref origin/reprise/pose-1217-k]
//       [--integration-ref origin/reprise/pose-1217-l] [--check]
//  --check : sort en erreur si les deux fichiers ne sont pas à jour (mêmes entrées).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { schalterInventar } from "./schalter.mjs";
import { SIGNALE, SIGNALE_V2_SCHALTER, TROUS_SCHALTER, BUERO, PAIE_UNVERAENDERT } from "../../src/modules/signale1216/signalPlan.js";

const W = process.cwd();
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const AUS = arg("--aus", path.join(W, "docs/plan-1217"));   // --aus <dossier> : sortie ailleurs (banc)
const ZIEL_MD = path.join(AUS, "EINSTELLUNG-1218.md");
const ZIEL_JSON = path.join(AUS, "einstellung-1218.json");

// ---- état lu (facultatif) ---------------------------------------------------------------------------------------------------
function istLesen(f) {
  if (!f) return null;
  const roh = fs.readFileSync(f, "utf8").trim();
  // qfull rend la valeur seule, ou une ligne { ist: … }, ou un tableau de lignes
  let j = JSON.parse(roh.slice(roh.indexOf(roh.match(/[[{]/)[0])));
  if (Array.isArray(j)) j = j[0];
  if (j && j.ist) j = typeof j.ist === "string" ? JSON.parse(j.ist) : j.ist;
  return j;
}
// --dossier-ist <d> : les lectures de la coordination (read_from-<ort>.json = [{ value: carte }], app_config-keys-<ort>.json =
// [{ key, len }] sans valeurs) ; complète ce que la sonde lecture-seule.sql donnerait.
function dossierLesen(d, ort, am) {
  if (!d) return null;
  const f = (n) => path.join(d, `${n}-${ort}.json`);
  if (!fs.existsSync(f("read_from"))) return null;
  let rf = JSON.parse(fs.readFileSync(f("read_from"), "utf8")); if (Array.isArray(rf)) rf = rf[0]; if (rf && rf.value) rf = rf.value;
  const ac = fs.existsSync(f("app_config-keys")) ? JSON.parse(fs.readFileSync(f("app_config-keys"), "utf8")).map((x) => ({ key: x.key, typ: null, taille: x.len, wert: null })) : null;
  return { gelesen_am: am, read_from: rf, ...(ac ? { app_config: ac } : {}) };
}
const DOSSIER = arg("--dossier-ist", fs.existsSync(path.join(W, "docs/plan-1217/einstellung/read_from-prod.json")) ? path.join(W, "docs/plan-1217/einstellung") : null);
const DOSSIER_AM = arg("--dossier-am", "18.12 21:17 (coordination, docs/plan-1217/einstellung)");
const istStandard = (o) => { const f = path.join(W, `docs/plan-1217/einstellung/ist-${o}.json`); return fs.existsSync(f) ? f : null; };
const IST = { prod: istLesen(arg("--ist-prod", istStandard("prod"))) || dossierLesen(DOSSIER, "prod", DOSSIER_AM), staging: istLesen(arg("--ist-staging", istStandard("staging"))) || dossierLesen(DOSSIER, "staging", DOSSIER_AM) };
// le cliché V2 du 18.12 15:40 (lu par la coordination, clés citées par src/modules/v2 seulement)
const SCHNAPP = (() => { try { return JSON.parse(fs.readFileSync(path.join(W, "docs/v2-1216/registre/read_from.json"), "utf8")); } catch { return null; } })();
function istWert(ort, k) {
  const ist = IST[ort];
  if (ist && ist.read_from) return { wert: Object.prototype.hasOwnProperty.call(ist.read_from, k) ? ist.read_from[k] : null, quelle: `lecture ${ist.gelesen_am || ""}`.trim() };
  if (SCHNAPP && SCHNAPP[ort] && Object.prototype.hasOwnProperty.call(SCHNAPP[ort], k)) return { wert: SCHNAPP[ort][k], quelle: `cliché V2 ${SCHNAPP.gelesen_am}` };
  return { wert: undefined, quelle: "non lu" };
}

// ---- ce qui est déjà dans la pose en prod --------------------------------------------------------------------------------
const PROD_REF = arg("--prod-ref", "origin/reprise/pose-1217-k");
const INT_REF = arg("--integration-ref", "origin/reprise/pose-1217-l");
function baum(ref) {
  try { return { sha: execFileSync("git", ["rev-parse", "--short=10", ref], { encoding: "utf8" }).trim(), dateien: new Set(execFileSync("git", ["ls-tree", "-r", "--name-only", ref], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n")) }; }
  catch { return null; }
}
const PROD = baum(PROD_REF);
const INT = baum(INT_REF);

// ---- classes ----------------------------------------------------------------------------------------------------------------
const KLASSEN = ["PAIE", "PROJEKTE", "PLANSPIEL", "DANGEREUX", "HOTFIX/FIX", "CONCEPT/V2", "LOCAL"];
const RE_PAIE = /(^|[:._])(gehalt|stundensatz|stundensaetze|zielstunden|verdienst|abrechnung|zuschlag|zuschlaege|vorschuss)($|[:._])|lohn|loehne|paie|^abschluss[.:]|^netz:geld/;
const RE_PROJ = /^(projekte|projektierung|rechnung)[:.]|projekt(?!ion)|angebot|_auftraege|auftraege_|:auftrag$|frist_pflicht_auftrag|_lv_|lv_db|lv_summe|lv_alarm|lv_position|lv_zuordnung|marge|ln:freigabe_buero_lnprojekt/;
// fichiers de paie (règle du plan 1217 : ni lus ni touchés) — une clé qu'ils lisent est PAIE
const PAIE_DATEI = /^src\/(modules\/lohn\/|lib\/lohn|lib\/woche\.js$|lib\/vertretungQuelle\.js$|lib\/lohnPruefung\.js$|modules\/abwesenheit\/components\/AbwesenheitenView\.jsx$)/;
// code complet seulement dans une pose plus tardive (dit par la coordination, 18.12 20:40Z) : la clé attend cette pose
const SPAETER = { "vernetzung:pont_1218": "pose m (lot 57-59 de B, 0a800931b5) : en k et l seul le pont existe, ses émetteurs (planSenden, unterkunft) arrivent avec m" };
// recherche mécanique (aucun contenu affiché) : un fichier de paie qui cite la clé ou importe un module qui la lit
const PAIE_TEXTE = (() => { const out = []; const geh = (d) => { for (const x of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, x.name);
  if (x.isDirectory()) { if (x.name !== "__tests__" && x.name !== "node_modules") geh(q); } else if (/\.(js|jsx|mjs)$/.test(x.name) && !/\.test\./.test(x.name) && PAIE_DATEI.test(path.relative(W, q))) out.push({ f: path.relative(W, q), t: fs.readFileSync(q, "utf8") }); } };
  geh(path.join(W, "src")); return out; })();
function paieLeser(e) {
  for (const p of PAIE_TEXTE) {
    if (p.t.includes(`"${e.k}"`) || p.t.includes(`'${e.k}'`)) return p.f;
    for (const c of e.clientAlle || []) { const b = path.basename(c).replace(/\.(js|jsx|mjs)$/, ""); if (new RegExp(`from\\s+["'][^"']*\\/${b}(\\.jsx?|\\.mjs)?["']`).test(p.t)) return `${p.f} (importe ${c})`; }
  }
  return null;
}
// décisions de la coordination (18.12) : la clé n'entre dans aucun lot
const ENTSCHIEDEN = { "d8:arbzg_zeilen": "coordination 20:44Z : non appliquée (aucun effet tant que planung:arbzg_streng = aus ; proche de la paie)" };
const RE_PLAN = /^planspiel[:.]|^concept:planspiel|innen/;
// DANGEREUX : l'allumage coupe, purge, bascule un stockage, envoie hors de l'app, ou change le modèle de droits
function gefahr(e) {
  const k = e.k, f = e.ficheTexte || "";
  if (e.ein === "aus") return "l'« allumage » vaut « aus » : il COUPE quelque chose (copie, lecture) ; bascule d'architecture, pas un réglage";
  if (["tables", "dual", "server", "fiche", "kv", "storage"].includes(e.ein)) return `bascule de stockage / de mode (« ${e.ein} ») : plan T22, preuve d'égalité exigée avant`;
  if (/^kvs?[:.]|:kv$|^storage:|^versions_tout|^schreib_zeile|^lies_zeile|^backfill:|^db:|^sync:/.test(k)) return "bascule de stockage (KV / lignes) : plan T22, pas un réglage métier";
  if (/testmodus|test_modus|trocken|_probe_/.test(k)) return "mode d'essai : l'allumer fait tourner l'app en essai (rien de réel ne part) ; « aus » est l'état de production";
  if (/^demo:|werksreset|^papierkorb:|loeschen|purge|entfernen/.test(k)) return "efface ou purge des données à l'allumage";
  if (/lexoffice|^push:|whatsapp|mail_versand|^ics:/.test(k)) return "envoie hors de l'app (service externe, Push ou courriel réel)";
  if (/^rechte[:.]|^auth:|^anmeldung:|^konto:|^sicherheit:|^app_state[.:]/.test(k)) return "change le modèle de droits / de connexion : un compte peut perdre un accès ; à tester par profil sur le staging";
  if (/jamais en prod|niemals in (der )?prod|nie in (der )?Produktion/i.test(f)) return "la fiche interdit l'allumage en prod";
  return null;
}
// une clé lue dans le NAVIGATEUR (localStorage / sessionStorage), pas dans read_from : aucun réglage serveur possible
function lokal(e) {
  if (e.migrations.length) return false;
  const ek = e.k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const f of e.client) {
    const t = fs.readFileSync(path.join(W, f), "utf8");
    const konst = [...t.matchAll(new RegExp(`(\\w+)\\s*=\\s*["']${ek}["']`, "g"))].map((m) => m[1]);
    const namen = [`["']${ek}["']`, ...konst.map((c) => `\\b${c}\\b`)];
    const ls = namen.some((n) => new RegExp(`(localStorage|sessionStorage|\\bls)\\.(getItem|get|setItem|removeItem)\\(\\s*${n}`).test(t));
    const rf = namen.some((n) => new RegExp(`schalterAn\\w*\\(\\s*${n}|\\[\\s*${n}\\s*\\]`).test(t));
    if (ls && !rf) return true;
  }
  return false;
}
function klasse(e) {
  const k = e.k;
  if (lokal(e)) return { klasse: "LOCAL", warum: "bascule du navigateur (localStorage/sessionStorage), pas une clé read_from : rien à régler au serveur ; absente = comportement voulu" }; const titel = (e.ficheTexte.match(/^#\s*(.*)/m) || [, ""])[1];
  const paieDatei = (e.clientAlle || []).find((f) => PAIE_DATEI.test(f)) || paieLeser(e);
  if (paieDatei) return { klasse: "PAIE", warum: `lue par ${paieDatei} (chemin de paie de la règle 1217) : effet sur la paie non exclu` };
  if (RE_PAIE.test(k) || /Lohnabrechnung|Lohnrechnung|Lohnkosten|Lohn auf Stufe|Lohn je |chemins de paie|dans la paie|\bpaie\b/.test(titel) && !/hors paie|keine Lohn/i.test(titel)) return { klasse: "PAIE", warum: "touche la paie (nom de clé ou titre de fiche)" };
  if (RE_PROJ.test(k)) return { klasse: "PROJEKTE", warum: "Projekte / Aufträge / Nachträge / Angebote / LV / Rechnungen" };
  if (RE_PLAN.test(k)) return { klasse: "PLANSPIEL", warum: "Planspiel innen : allumer après la pose qui le contient" };
  const g = gefahr(e); if (g) return { klasse: "DANGEREUX", warum: g };
  if (/^(hotfix|fix)[:.]|^app:fix|[_:.]fix[_:.]|_fix$|^fix_/.test(k)) return { klasse: "HOTFIX/FIX", warum: "correctif" };
  return { klasse: "CONCEPT/V2", warum: "fonction (concept, V2, module)" };
}

// ---- extraits de fiche ---------------------------------------------------------------------------------------------------
const kurz = (s, n = 220) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };
function satz(f, re) {
  for (const z of f.split(/\n/)) if (re.test(z) && !/^#/.test(z)) return kurz(z.replace(/^[-*>\s|]+/, ""));
  return null;
}
function ficheAuszug(e, keySet) {
  const f = e.ficheTexte || "";
  if (!f) return { titel: null, empfehlung: null, wirkung: null, profil: null, abhaengig: [] };
  const titel = kurz((f.match(/^#\s*(.*)/m) || [, ""])[1], 160);
  const empfehlung = satz(f, /Empfehl|Recommand|recommand|État voulu|Etat voulu|ENTSCHIEDEN|Bascule\s*:|Reihenfolge|Ordre\s*:|erst nach|seulement après|nur zusammen|wirkt nur|Voraussetzung|prérequis|Standard\s*(AUS|:)|Défaut\s*:/)
    || null;
  let wirkung = null;
  const ab = f.search(/^##\s*(Was AN|Was es tut|Ce que fait|Ce que change|Was ändert|Wirkung|Effet|AN\b|Allum)/mi);
  if (ab >= 0) { const rest = f.slice(ab).split("\n").slice(1).join("\n").split(/\n#/)[0]; wirkung = kurz(rest.split(/\n\s*\n/).find((p) => p.trim()) || "", 260); }
  if (!wirkung) { const p = f.split(/\n\s*\n/).slice(1).find((x) => x.trim() && !/^#/.test(x.trim())); wirkung = kurz(p || "", 260); }
  const profil = satz(f, /\*\*Profil\*\*|Sichtbar|sichtbar für|Wer sieht|visible (par|pour)|nur (die |der )?(GF|Leitung|Geschäftsführung|Admin)|Profil\s*:/);
  const abhaengig = [];
  for (const m of f.matchAll(/[a-z][a-z0-9_]*[:.][a-z0-9_.:]+/g)) if (m[0] !== e.k && keySet.has(m[0]) && !abhaengig.includes(m[0])) { abhaengig.push(m[0]); if (abhaengig.length >= 6) break; }
  return { titel, empfehlung, wirkung, profil, abhaengig };
}

// ---- SQL -----------------------------------------------------------------------------------------------------------------
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
function sqlReadFrom(k, ein) {
  const v = typeof ein === "string" ? `to_jsonb(${lit(ein)}::text)` : `${lit(JSON.stringify(ein))}::jsonb`;
  return `update public.app_config set value = value || jsonb_build_object(${lit(k)}, ${v}) where key = 'read_from' and value -> ${lit(k)} is distinct from ${v};`;
}
const sqlZurueck = (k) => `update public.app_config set value = value - ${lit(k)} where key = 'read_from';`;

// ---- partie 1 : les clés ---------------------------------------------------------------------------------------------------
const roh = schalterInventar(W);
const keySet = roh.length ? roh[0].keySet : new Set();
// une clé est « dans la pose » si chaque fichier qui la lit y est ET, s'il a changé depuis, y cite déjà la clé
const GEAENDERT = (() => { try { return new Set(execFileSync("git", ["diff", "--name-only", PROD_REF, "HEAD"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n")); } catch { return new Set(); } })();
const prodText = new Map();
function inhaltProd(d) { if (!prodText.has(d)) { try { prodText.set(d, execFileSync("git", ["show", `${PROD_REF}:${d}`], { encoding: "utf8", maxBuffer: 1 << 26 })); } catch { prodText.set(d, ""); } } return prodText.get(d); }
function inPose(dateien, baumX, k) {
  if (!baumX) return null;
  if (!dateien.every((d) => baumX.dateien.has(d))) return false;
  if (baumX !== PROD) return true;
  return dateien.every((d) => !GEAENDERT.has(d) || inhaltProd(d).includes(k));
}
const schalter = roh.map((e) => {
  const { klasse: kl, warum } = klasse(e);
  const fa = ficheAuszug(e, keySet);
  if (/:kv$/.test(e.k) && e.ein === "an" && !e.einQuelle.startsWith("ETAT")) { e.ein = "aus"; e.einQuelle = "kvAus (backendFlag.js) : « aus » coupe la copie KV"; }
  const prod = istWert("prod", e.k), staging = istWert("staging", e.k);
  // la valeur posée (hors « aus ») confirme ou corrige la valeur d'allumage présumée
  for (const x of [prod, staging]) {
    const v = x.wert;
    if (typeof v !== "string" || v === "aus" || v === e.ein) continue;
    if (/^(présumé|read_from\[)/.test(e.einQuelle)) { e.ein = v; e.einQuelle = `valeur posée lue (${x.quelle}) ; avant : ${e.einQuelle}`; }
  }
  const code = [...e.migrations, ...e.client];
  const zustand = (x) => x.wert === undefined ? "non lu" : x.wert === null ? (e.standardAn ? "AN" : "absente (AUS)") : x.wert === e.ein ? "AN" : (e.autresValeurs || []).includes(x.wert) ? `AN (« ${x.wert} », aussi acceptée par le code)` : `« ${x.wert} » (pas la valeur d'allumage)`;
  const risiko = [];
  if (e.standardAn) risiko.push("Notschalter : absente = AN (la migration lit coalesce(…, 'an')) ; seule « aus » coupe");
  if (e.migrations.length) risiko.push(`garde serveur (${e.migrations.length} migration(s), 1re ${path.basename(e.migrations[0])}) : la migration doit être posée`);
  else risiko.push("clé client seule : aucune migration");
  const inProd = inPose(code, PROD, e.k), inInt = inPose(code, INT, e.k);
  if (PROD && inProd === false) risiko.push(inInt ? `code pas encore en prod (${PROD.sha}) : arrive avec la pose l (${INT && INT.sha})` : "code absent de la prod et de la pose l");
  const vor = satz(e.ficheTexte || "", /ne pas allumer|NE PAS ALLUMER|nicht einschalten|NICHT EINSCHALTEN|avant que|bevor .* (liegt|gesetzt)|erst (wenn|nach)|seulement (si|quand|après)/);
  if (vor) risiko.push(`PRÉCONDITION (fiche) : ${vor}`);
  if (prod.wert === "aus" || staging.wert === "aus") risiko.push("« aus » POSÉ explicitement (retour voulu ?) : décision avant de rallumer");
  if (SPAETER[e.k]) risiko.push(`ATTEND : ${SPAETER[e.k]}`);
  if (ENTSCHIEDEN[e.k]) risiko.push(`DÉCISION : ${ENTSCHIEDEN[e.k]}`);
  if (fa.profil) risiko.push(`visible : ${fa.profil}`);
  else if (!e.client.length) risiko.push("aucun écran : effet au serveur seulement");
  for (const [o, x] of [["prod", prod], ["staging", staging]]) if (typeof x.wert === "string" && x.wert !== "aus" && x.wert !== e.ein && !(e.autresValeurs || []).includes(x.wert)) risiko.push(`${o} porte « ${x.wert} », le code allume avec « ${e.ein} » : à trancher`);
  if (e.einQuelle.startsWith("présumé")) risiko.push("valeur d'allumage présumée « an » (aucune comparaison lue) : vérifier dans la fiche");
  return {
    cle: e.k, domaine: e.k.split(/[:.]/)[0], klasse: kl, klasse_warum: warum,
    fiche: e.fiche, titel: fa.titel, empfehlung: fa.empfehlung, wirkung: fa.wirkung, abhaengig: fa.abhaengig,
    valeur_ein: e.ein, valeur_ein_quelle: e.einQuelle, autres_valeurs: e.autresValeurs,
    prod: zustand(prod), prod_quelle: prod.quelle, staging: zustand(staging), staging_quelle: staging.quelle,
    a_allumer: !/^AN/.test(zustand(prod)) || !/^AN/.test(zustand(staging)),
    code_en_prod: inProd, code_en_l: inInt,
    aus_explicite: e.ein !== "aus" && (prod.wert === "aus" || staging.wert === "aus"),
    entschieden: ENTSCHIEDEN[e.k] || null,
    precondition: vor || null,
    risque: risiko.join(" · "),
    sql_ein: sqlReadFrom(e.k, e.ein), sql_retour: sqlZurueck(e.k),
    toucher: !["PAIE", "PROJEKTE", "LOCAL"].includes(kl),
  };
});

// ---- partie 1b : portes d'architecture hors read_from (ETAT-CIBLE.json) -------------------------------------------------
const CIBLE = JSON.parse(fs.readFileSync(path.join(W, "docs/schalter/ETAT-CIBLE.json"), "utf8")).eintraege.filter((x) => x.quelle !== "read_from");
const portes = CIBLE.map((x) => {
  const c15 = x.quelle === "c15";
  const ist = (ort) => { const i = IST[ort]; if (c15 && i && i.c15) return x.cle in i.c15 ? (i.c15[x.cle] ? "scharf" : "nicht scharf") : "absente"; return `voulu ${JSON.stringify(x[ort])} (ETAT-CIBLE, non lu)`; };
  const sql = c15 ? `update public.app_state_c15_schalter set scharf = true where tuer = ${lit(x.cle)} and not scharf;`
    : x.quelle === "kv_spiegel" ? `update public.app_config set value = value || jsonb_build_object(${lit(x.cle)}, 'an') where key = 'kv_spiegel';`
      : x.quelle === "schreib_zeile" || x.quelle === "lies_zeile" ? sqlReadFrom(`${x.quelle}.${x.cle}`, "ein")
        : `-- ${x.quelle}.${x.cle} : colonne de ${x.quelle === "ma_schalter" ? "app_state_ma_schalter" : "app_state_matrix_schalter"}, voir ${x.migration}`;
  const paie = /lohn|monatsabschluss/.test(x.cle);
  return { quelle: x.quelle, cle: x.cle, klasse: paie ? "PAIE" : "DANGEREUX",
    klasse_warum: paie ? "touche la paie" : "porte d'architecture (droits serveur c15, miroir KV, lignes) : bascule de modèle, plan T12/T22, pas un réglage métier",
    voulu_prod: x.prod, voulu_staging: x.staging, prod: ist("prod"), staging: ist("staging"), fiche: x.fiche, migration: x.migration, sql_ein: sql, toucher: !paie };
});

// ---- partie 2 : paramètres app_config -------------------------------------------------------------------------------------
const PARAM = [
  { key: "deadline_bestaetigung_h", def: 24, was: "Frist der Schicht-Bestätigung (Std.) — Erinnerungen ohne Sperre", quelle: "seed.sql (PLAN-V2 §5)" },
  { key: "erinnerung_stufen_intervall_h", def: 12, was: "Abstand zwischen zwei Erinnerungsstufen (Std.)", quelle: "seed.sql (P2)" },
  { key: "ln_eskalation_ablehnungen", def: 2, was: "LN : Eskalation ab N Ablehnungen", quelle: "seed.sql (§2.4)" },
  { key: "ln_eskalation_rolle", def: "teamleiter", was: "LN : Rolle, an die eskaliert wird", quelle: "seed.sql (§2.4)" },
  { key: "tankbeleg_erinnerung_tage", def: 14, was: "Tankbeleg : Erinnerung nach N Tagen", quelle: "seed.sql (§5 / P3)" },
  { key: "kraftstoff_verbrauch_auto_l100", def: 8, was: "Verbrauch Auto (l/100 km), Plausibilität der Tankanfrage", quelle: "seed.sql (§2.3)" },
  { key: "kraftstoff_verbrauch_bus_l100", def: 12, was: "Verbrauch Bus (l/100 km)", quelle: "seed.sql (§2.3)" },
  { key: "kraftstoff_preis_eur_l", def: 2, was: "Kraftstoffpreis €/l (Schätzung der Anfrage)", quelle: "seed.sql (§2.3) — besser : Mittel der geprüften Tankbelege der letzten 30 Tage (données réelles, à lire)" },
  { key: "arbzg", def: { ruhezeit_h: 11, max_stunden_tag: 10, ziel_stunden_woche: 40 }, was: "ArbZG-Prüfung : Ruhezeit, Höchststunden je Tag (Kontrolle, keine Lohnrechnung)", quelle: "seed.sql (ArbZG, Radar v1)", hinweis: "ziel_stunden_woche ist ein Lohn-Bezug : NICHT ändern, nur ruhezeit_h und max_stunden_tag prüfen" },
  { key: "urlaub_uebertrag_verfall", paie: true, was: "Verfall des Urlaubsübertrags (PAIE selon la coordination, 18.12)" },
  { key: "zuverlaessigkeit_start", def: 100, was: "Notation : Startwert", quelle: "seed.sql (P5)" },
  { key: "bewertung_delta_stellungnahme", def: -5, was: "Notation : Abzug je Stellungnahme als Verursacher", quelle: "seed.sql (P5)" },
  { key: "netz_frist_mindest", def: null, was: "Mindestfrist des Netzes (Werktage) ; Code-Standard 14 wenn die Zeile fehlt", quelle: "valeur du code (20261208021000, coalesce … 14)", hinweis: "fehlt die Zeile, gilt 14 : keine Zeile nötig" },
  { key: "kollision_spur", def: "aus", was: "Diagnose : zählt Schreibkollisionen", quelle: "20261031090000 (Diagnose, kein Betrieb)", hinweis: "Diagnose : bleibt aus, außer zur Messung" },
  { key: "rechte_nur_aktives_profil", def: null, was: "Rechte nur des aktiven Profils (c14)", quelle: "20261031123730", hinweis: "Rechtemodell : DANGEREUX, nicht im Rahmen dieses Einstellens" },
  { key: "schreib_quittung", def: null, was: "Schreibquittung (Audit e4)", quelle: "20261105030300", hinweis: "technisch" },
  { key: "pausenregeln", paie: true, was: "Pausenregeln (Lohn/Zeit)" },
  { key: "zuschlaege", paie: true, was: "Zuschläge (Lohn)" },
  { key: "ausfall_bezahlt_mit_zuschlaegen", paie: true, was: "Ausfall bezahlt (Lohn)" },
  { key: "marge_ziel", projekt: true, was: "Margenziel (Projekte / Rechnungen)" },
];
function paramZeile(p) {
  const klasse = p.paie ? "PAIE" : p.projekt ? "PROJEKTE" : /DANGEREUX/.test(p.hinweis || "") ? "DANGEREUX" : "PARAMETER";
  const ist = (ort) => { const i = IST[ort]; if (!i || !i.app_config) return { wert: undefined, text: "non lu" };
    const z = i.app_config.find((x) => x.key === p.key); if (!z) return { wert: null, text: "absente" };
    if (z.wert == null) return { wert: undefined, text: z.typ ? `${z.typ}, ${z.taille} signes (masqué${z.masque ? ` : ${z.masque}` : ""})` : `présente, ${z.taille} signes (valeur non lue)` };
    const leer = z.wert === 0 || z.wert === "" || (typeof z.wert === "object" && !Object.keys(z.wert).length);
    return { wert: z.wert, text: `${JSON.stringify(z.wert)}${leer ? " (VIDE/0)" : ""}` }; };
  const prod = ist("prod"), staging = ist("staging");
  const sql = p.def === null || p.def === undefined || klasse !== "PARAMETER" ? null
    : `insert into public.app_config (key, value) values (${lit(p.key)}, ${lit(JSON.stringify(p.def))}::jsonb) on conflict (key) do nothing;`;
  return { key: p.key, klasse, was: p.was, prod: prod.text, staging: staging.text, vorschlag: p.def === undefined ? null : p.def, quelle: p.quelle || null, hinweis: p.hinweis || null,
    sql_ein: sql, sql_hinweis: sql ? "« on conflict do nothing » : n'écrase JAMAIS une valeur posée ; une valeur VIDE/0 lue se corrige à la main après relecture" : null };
}
const parameter = PARAM.map(paramZeile);
const bekannt = new Set(PARAM.map((p) => p.key).concat(["read_from"]));
const andereZeilen = [...new Set(["prod", "staging"].flatMap((o) => (IST[o] && IST[o].app_config ? IST[o].app_config.map((x) => x.key) : [])))].filter((k) => !bekannt.has(k)).sort();
// relecture READ ONLY par la coordination (18.12 20:44Z) avec la sonde corrigée (state:material.inventar)
const MINDEST_PROD_1218 = { material: { gesamt: 16, ohne_mindest: 15 }, psa: { gesamt: 0, ohne_mindest: 0 }, quelle: "coordination 18.12 20:44Z, READ ONLY" };
const mindest = { prod: MINDEST_PROD_1218, staging: IST.staging && IST.staging.mindest || "non lu",
  was: "Mindestbestand je Artikel (PSA in state:verwaltung.psaArtikel[].mindest ; Material in state:material.inventar[].mindest (src/modules/material/repository.js:8)) : un Artikel ohne Mindestbestand löst nie « Bestand niedrig » aus.",
  vorschlag: "À SAISIR PAR LE BUREAU — en prod 15 articles Material sur 16 n'ont pas de Mindestbestand : le signal bestand_niedrig ne peut presque jamais partir. Pas de valeur inventée : la Material-/PSA-Verantwortung saisit le Mindestbestand des articles comptés « ohne_mindest » (écran Material / PSA) ; source = consommation réelle (Ausgaben der letzten 90 Tage), pas le code",
  sql_ein: null,
  hinweis: "prod relue avec la sonde corrigée (16 articles, 15 sans mindest) ; la 1re sonde (20:30Z) lisait state:material.artikel, chemin FAUX : les articles Material vivent dans state:material.inventar[] (repository.js:8) ; sonde corrigée, à relancer pour la partie ⑥" };

// ---- partie 3 : les signaux V2 ----------------------------------------------------------------------------------------------
const schalterVon = new Map(schalter.map((s) => [s.cle, s]));
const migAlle = fs.readdirSync(path.join(W, "supabase/migrations")).filter((n) => n.endsWith(".sql")).sort();
const jobSchluessel = new Map();
function schluesselFuerJob(job) {
  if (jobSchluessel.has(job)) return jobSchluessel.get(job);
  const ks = new Set();
  for (const n of migAlle) {
    const s = fs.readFileSync(path.join(W, "supabase/migrations", n), "utf8");
    if (!s.includes(`'${job}'`) || !/cron\.schedule/.test(s)) continue;
    for (const m of s.matchAll(/->>\s*'([^']+)'/g)) if (keySet.has(m[1])) ks.add(m[1]);
  }
  const r = [...ks]; jobSchluessel.set(job, r); return r;
}
// fusions de tâches cron (signale_v2_cron_fusion) : ancien job → nouveau
const FUSION = new Map();
for (const n of migAlle) { const t = fs.readFileSync(path.join(W, "supabase/migrations", n), "utf8"); if (!t.includes("signale_v2_cron_fusion")) continue;
  for (const m of t.matchAll(/\(\s*'([a-z0-9-]+)'\s*,\s*'[^']*'\s*,\s*array\[([^\]]*)\]/g)) for (const a of m[2].matchAll(/'([a-z0-9-]+)'/g)) FUSION.set(a[1], m[1]); }
// émetteurs portés par un autre job (enquête V2-TERRAIN, docs/plan-1217/v2-cron/enquete-5-emetteurs.md, f369f75d4e)
const TRAEGER_JOB = { "erinnerungen-verarbeiten": "waechter-uhr", "dokumente-ablauf": "waechter-uhr", "l7-aufgabe-eskalation": "waechter-uhr",
  "autopilot-verw-nk-fristen": "netz-vorschlaege", "autopilot-res-psa": "netz-vorschlaege" };
const signale = SIGNALE.map((s) => {
  const profile = s.ablauf === "*" ? BUERO.filter((p) => p !== "lohn") : s.an.filter((p) => BUERO.includes(p));
  const sonder = s.an.filter((p) => !BUERO.includes(p));
  const jobs = (s.vorher || []).filter((v) => v.startsWith("server:")).map((v) => v.slice(7).split("#")[0]);
  const schl = [SIGNALE_V2_SCHALTER, ...(s.schalter ? [s.schalter] : [])];
  for (const j of jobs) for (const k of schluesselFuerJob(j)) if (!schl.includes(k)) schl.push(k);
  const ohne = (ort) => { const i = IST[ort]; if (!i || !i.profile_aktiv) return null; return profile.filter((p) => !(i.profile_aktiv[p] > 0)); };
  const plan = (ort) => { const i = IST[ort]; if (!i || !i.signale_plan) return null; return i.signale_plan.includes(s.typ); };
  const cron = (ort) => { const i = IST[ort]; if (!i || !i.cron) return null; return jobs.map((j) => {
    if (j in i.cron) return { job: j, aktiv: i.cron[j] };
    const t = TRAEGER_JOB[j]; if (t && t in i.cron) return { job: j, aktiv: i.cron[t], wie: `porté par ${t} (enquête V2-TERRAIN)` };
    const neu = FUSION.get(j); if (neu && neu in i.cron) return { job: j, aktiv: i.cron[neu], wie: `fusionné dans ${neu}` };
    const nach = Object.keys(i.cron).filter((n) => n.startsWith(`${j}-`)); if (nach.length) return { job: j, aktiv: nach.every((n) => i.cron[n]), wie: `remplacé par ${nach.join(", ")}` };
    return { job: j, aktiv: "absent" }; }); };
  const aus = (ort) => schl.filter((k) => { const z = schalterVon.get(k); return !z || !/^AN/.test(z[ort]); });
  const paie = s.an.includes("lohn") && s.an.length === 1;
  const braucht = [];
  braucht.push(`clé(s) : ${schl.join(", ")}`);
  if (s.typ === "assistent_relais") braucht.push("aucune ligne serveur voulue (signale_v2_plan) : la cloche existe déjà");
  const cp = cron("prod"); if (cp) for (const c of cp) if (c.aktiv === "absent") braucht.push(`émetteur « ${c.job} » absent de cron.job (prod) : peut-être appelé par un autre job — à vérifier`); else if (c.aktiv === false) braucht.push(`tâche cron « ${c.job} » INACTIVE en prod`);
  const nurRegel = (s.vorher || []).every((v) => /^(regel|browser):/.test(v));
  if (plan("prod") === false) braucht.push(nurRegel ? "règle de la file (client) : pas de ligne serveur attendue" : "absent de signale_v2_plan (prod) : routé comme aujourd'hui");
  if (sonder.length) braucht.push(`destinataire relatif (${sonder.join(", ")}) : résolu à l'événement, pas de réglage`);
  return { typ: s.typ, name: s.name, kanal: s.kanal, ablauf: s.ablauf, an: s.an, profile_bureau: profile,
    frist: s.frist || null, schluessel: schl, schluessel_nicht_an_prod: aus("prod"), schluessel_nicht_an_staging: aus("staging"),
    ohne_titulaire_prod: ohne("prod"), ohne_titulaire_staging: ohne("staging"), im_server_plan_prod: plan("prod"), cron_prod: cron("prod"),
    klasse: paie ? "PAIE" : "SIGNAL", braucht: braucht.join(" · "),
    sql_ein: schl.map((k) => (schalterVon.get(k) ? schalterVon.get(k).sql_ein : sqlReadFrom(k, "an"))) };
});

// ---- sortie ----------------------------------------------------------------------------------------------------------------
const zaehl = (arr, f) => arr.reduce((m, x) => { const k = f(x); m[k] = (m[k] || 0) + 1; return m; }, {});
const json = {
  titre: "EINSTELLUNG 1218 — inventaire (lecture seule) de ce qui doit être réglé pour que tout marche seul, sauf paie et projets",
  ordre: "Chefin 18.12 21:20 via coordination",
  base: { integration: INT && INT.sha, prod: PROD && PROD.sha },
  lecture: { prod: IST.prod ? IST.prod.gelesen_am || "lu" : (SCHNAPP ? `non lu ; clés V2 seulement depuis le cliché ${SCHNAPP.gelesen_am}` : "non lu"),
    staging: IST.staging ? IST.staging.gelesen_am || "lu" : (SCHNAPP ? `non lu ; clés V2 seulement depuis le cliché ${SCHNAPP.gelesen_am}` : "non lu"),
    sonde: "scripts/einstellung-1218/lecture-seule.sql (transaction READ ONLY, par la coordination)" },
  regle_application: "Rien n'est appliqué ici. Ordre : staging, smoke, prod, PAR CLASSE ; jamais PAIE ni PROJEKTE ; PLANSPIEL après la pose qui le contient ; DANGEREUX seulement sur décision.",
  compte: {
    schalter: zaehl(schalter, (s) => s.klasse),
    schalter_a_allumer: zaehl(schalter.filter((s) => s.a_allumer), (s) => s.klasse),
    portes: zaehl(portes, (p) => p.klasse),
    parameter: zaehl(parameter, (p) => p.klasse),
    signale: { gesamt: signale.length, paie: signale.filter((s) => s.klasse === "PAIE").length, mit_zusatzschluessel: signale.filter((s) => s.schluessel.length > 1).length },
  },
  schalter, portes, parameter, autres_lignes_app_config: andereZeilen, mindest, signale, paie_signale_unveraendert: PAIE_UNVERAENDERT,
};
function md() {
  const L = [];
  const c = json.compte;
  L.push("# EINSTELLUNG 1218 — inventaire en lecture seule", "");
  L.push("Généré par `node scripts/einstellung-1218/inventaire.mjs` (jamais à la main). Machine : `docs/plan-1217/einstellung-1218.json`.", "");
  L.push(`Ordre de la Chefin (18.12, 21:20) : tout réglé pour marcher seul, **sauf la paie et les projets**. Base : pose l \`${json.base.integration}\`, prod (pose k) \`${json.base.prod}\`.`, "");
  L.push(`**Lecture de l'état** — prod : ${json.lecture.prod} · staging : ${json.lecture.staging}. Sonde : \`${json.lecture.sonde}\` ; puis relancer le script avec \`--ist-prod\` / \`--ist-staging\`. Tant que l'état n'est pas lu, chaque clé est listée (absente ou non).`, "");
  L.push(`**Application** : ${json.regle_application}`, "");
  L.push("## Résumé chiffré", "");
  L.push("| Classe | Clés read_from | dont à allumer (état non AN ou non lu) | Portes hors read_from | Paramètres |", "|---|---|---|---|---|");
  for (const k of [...KLASSEN, "PARAMETER"]) L.push(`| ${k} | ${c.schalter[k] || 0} | ${c.schalter_a_allumer[k] || 0} | ${c.portes[k] || 0} | ${c.parameter[k] || 0} |`);
  L.push(`| **Total** | **${schalter.length}** | **${schalter.filter((s) => s.a_allumer).length}** | **${portes.length}** | **${parameter.length}** |`, "");
  L.push(`Signaux V2 : ${c.signale.gesamt} types (catalogue \`signalPlan.js\`), ${c.signale.paie} de paie, ${c.signale.mit_zusatzschluessel} qui demandent une clé de plus que \`${SIGNALE_V2_SCHALTER}\`.`, "");
  L.push("Règles de classe : PAIE et PROJEKTE ne se touchent pas ; HOTFIX/FIX et CONCEPT/V2 s'allument ; PLANSPIEL après la pose qui le contient ; DANGEREUX seulement sur décision (raison donnée par ligne). Une clé dont la valeur d'allumage n'est lue nulle part est notée « présumée an ».", "");
  L.push("## Lots SQL prêts à relire (`docs/plan-1217/einstellung-1218/`)", "");
  L.push("Clés à toucher, pas déjà AN, sans « aus » posé explicitement. PAIE, PROJEKTE et DANGEREUX : aucun lot.", "");
  L.push("| Fichier | Contenu | Clés |", "|---|---|---|");
  for (const [n, v] of Object.entries(json.lots)) L.push(`| \`${n}\` | ${v.titre} | ${v.cles} |`);
  L.push("| `retour.sql` | retire les clés des lots | — |", "");
  if (json.incertain.length) L.push(`**Liste incertaine (hors SQL)** — valeur d'allumage présumée, pas lue dans le code : ${json.incertain.map((z) => `\`${z.cle}\` (${z.klasse})`).join(" · ")}.`, "");
  const cell = (x) => String(x == null ? "—" : x).replace(/\|/g, "\\|").replace(/\n/g, " ");
  const zeile = (s) => `| \`${s.cle}\` | ${s.klasse} | ${s.fiche ? `[${path.basename(s.fiche)}](../schalter/${path.basename(s.fiche)})` : "aucune"} | ${cell(s.titel || s.wirkung)} | ${cell(s.empfehlung)}${s.abhaengig.length ? ` · liée : ${s.abhaengig.map((x) => `\`${x}\``).join(", ")}` : ""} | ${cell(s.klasse === "DANGEREUX" || s.klasse === "LOCAL" ? `**${s.klasse_warum}** · ${s.risque}` : s.risque)} | ${cell(s.prod)} | ${cell(s.staging)} | ${s.toucher && !s.aus_explicite && s.klasse !== "DANGEREUX" ? `\`${cell(s.sql_ein)}\`` : "— (pas de lot)"} |`;
  const KOPF = ["| Clé | Classe | Fiche | Effet de l'allumage | Empfehlung / ordre | Risque | Prod | Staging | SQL d'allumage |", "|---|---|---|---|---|---|---|---|---|"];
  const offen = schalter.filter((s) => s.a_allumer);
  L.push("## 1. Clés read_from pas AN (prod ou staging)", "");
  L.push(`${offen.length} clés sur ${schalter.length}. Les autres (${schalter.length - offen.length}) sont AN des deux côtés : liste compacte en 1c, détail dans le JSON.`, "");
  L.push("### 1a. Décisions : « aus » posé explicitement, ou clé écartée par la coordination", "");
  const ae = offen.filter((s) => s.aus_explicite || s.entschieden);
  L.push(...KOPF, ...ae.map(zeile), "");
  for (const k of KLASSEN) {
    const z = offen.filter((s) => s.klasse === k && !s.aus_explicite && !s.entschieden);
    if (!z.length) continue;
    L.push(`### ${k} — absentes ou autre valeur (${z.length})`, "");
    if (k === "PAIE" || k === "PROJEKTE") { L.push("Ne pas toucher. Liste seule : " + z.map((s) => `\`${s.cle}\` (prod ${s.prod})`).join(" · "), ""); continue; }
    L.push(...KOPF, ...z.map(zeile), "");
  }
  L.push("### 1c. Déjà AN en prod et staging, par classe", "");
  for (const k of KLASSEN) { const z = schalter.filter((s) => s.klasse === k && !s.a_allumer); if (z.length) L.push(`- **${k}** (${z.length}) : ${z.map((s) => `\`${s.cle}\``).join(" ")}`); }
  L.push("");
  L.push("## 1b. Portes d'architecture hors read_from (ETAT-CIBLE.json)", "");
  L.push("| Source | Clé | Classe | Voulu prod / staging | Prod lue | SQL | Fiche |", "|---|---|---|---|---|---|---|");
  for (const p of portes) L.push(`| ${p.quelle} | \`${p.cle}\` | ${p.klasse} | ${JSON.stringify(p.voulu_prod)} / ${JSON.stringify(p.voulu_staging)} | ${p.prod} | \`${p.sql_ein}\` | ${p.fiche || "—"} |`);
  L.push("", "## 2. Paramètres (app_config)", "");
  L.push("Rien sur la paie (Lohn, Stundensatz, Zielstunden, Pausen, Zuschläge) ni sur les projets : listés, non proposés.", "");
  L.push("| Clé | Classe | Rôle | Prod | Staging | Proposé | Source | Note | SQL |", "|---|---|---|---|---|---|---|---|---|");
  for (const p of parameter) L.push(`| \`${p.key}\` | ${p.klasse} | ${p.was} | ${p.prod} | ${p.staging} | ${p.vorschlag == null ? "—" : `\`${JSON.stringify(p.vorschlag)}\``} | ${p.quelle || "—"} | ${p.hinweis || ""} | ${p.sql_ein ? `\`${p.sql_ein}\`` : "—"} |`);
  if (andereZeilen.length) L.push("", `Autres lignes app_config lues (hors liste ci-dessus, non proposées : technique ou données) : ${andereZeilen.map((k) => `\`${k}\``).join(", ")}.`);
  L.push("", `**Mindestbestand** — ${mindest.was} Prod : ${JSON.stringify(mindest.prod)} · staging : ${JSON.stringify(mindest.staging)}. Proposition : ${mindest.vorschlag}. Note : ${mindest.hinweis}.`, "");
  L.push("## 3. Signaux V2 (signalPlan.js)", "");
  L.push(`Tous les signaux ne partent que sous \`${SIGNALE_V2_SCHALTER}\` = « an » ; un signal porté par une clé de plus ne part qu'avec elle. « Sans destinataire » = aucun compte actif du profil (lu par la sonde, \`profile_aktiv\`). Les signaux de paie restent exactement ceux d'aujourd'hui : ${PAIE_UNVERAENDERT.map((x) => `\`${x}\``).join(", ")}.`, "");
  L.push("| Type | Nom | Canal | Destinataires | Clés nécessaires | Clés pas AN (prod) | Profils sans titulaire (prod) | Ce qu'il faut |", "|---|---|---|---|---|---|---|---|");
  for (const s of signale) L.push(`| \`${s.typ}\` | ${s.name} | ${s.kanal} | ${s.an.join(", ")} | ${s.schluessel.map((k) => `\`${k}\``).join(", ")} | ${s.schluessel_nicht_an_prod.length ? s.schluessel_nicht_an_prod.map((k) => `\`${k}\``).join(", ") : "aucune"} | ${s.ohne_titulaire_prod == null ? "non lu" : s.ohne_titulaire_prod.join(", ") || "aucun"} | ${s.braucht.replace(/\|/g, "\\|")} |`);
  L.push("");
  return `${L.join("\n")}\n`;
}
// ---- lots SQL prêts à relire (un fichier par lot, une transaction, rien d'appliqué) -----------------------------------------
function lot(titel, zeilen, ort) {
  const L = [`-- EINSTELLUNG 1218 — ${titel}`, "-- Généré par scripts/einstellung-1218/inventaire.mjs. NON APPLIQUÉ. Ordre : staging, smoke, prod.",
    `-- ${zeilen.length} clé(s). Chaque ligne n'écrit que si la valeur diffère ; le retour est dans retour.sql.`, "begin;"];
  for (const z of zeilen) L.push(`-- ${z.cle} · ${z.klasse}${z.code_en_prod === false ? " · CODE PAS ENCORE EN PROD" : ""}${z.precondition ? ` · PRÉCONDITION : ${z.precondition.replace(/\n/g, " ")}` : ""}`, z.sql_ein);
  L.push(ort === "kommentiert" ? "rollback;   -- à remplacer par commit après vérification de CHAQUE précondition" : "commit;");
  return `${L.join("\n")}\n`;
}
const sicher = (z) => !z.valeur_ein_quelle.startsWith("présumé");
const allumable = (z) => z.toucher && z.a_allumer && !z.aus_explicite && sicher(z) && !SPAETER[z.cle] && !ENTSCHIEDEN[z.cle];
const INCERTAIN = schalter.filter((z) => z.toucher && z.a_allumer && !z.aus_explicite && !sicher(z) && z.klasse !== "DANGEREUX");
const LOTE = {
  "1-hotfix-fix.sql": ["HOTFIX/FIX, code en prod, sans précondition", schalter.filter((z) => allumable(z) && z.klasse === "HOTFIX/FIX" && z.code_en_prod !== false && !z.precondition)],
  "2-concept-v2.sql": ["CONCEPT/V2, code en prod, sans précondition", schalter.filter((z) => allumable(z) && z.klasse === "CONCEPT/V2" && z.code_en_prod !== false && !z.precondition)],
  "3-precondition.sql": ["HOTFIX/FIX et CONCEPT/V2 avec PRÉCONDITION de fiche (à vérifier une à une ; fichier en rollback)", schalter.filter((z) => allumable(z) && ["HOTFIX/FIX", "CONCEPT/V2"].includes(z.klasse) && z.code_en_prod !== false && z.precondition), "kommentiert"],
  "4-apres-pose-l.sql": ["HOTFIX/FIX et CONCEPT/V2 dont le code n'est pas encore en prod : après la pose l", schalter.filter((z) => allumable(z) && ["HOTFIX/FIX", "CONCEPT/V2"].includes(z.klasse) && z.code_en_prod === false)],
  "6-apres-pose-m.sql": ["clés dont le code complet n'arrive qu'avec la pose m", schalter.filter((z) => z.toucher && z.a_allumer && !z.aus_explicite && SPAETER[z.cle])],
  "5-planspiel.sql": ["PLANSPIEL innen : après la pose qui le contient", schalter.filter((z) => allumable(z) && z.klasse === "PLANSPIEL")],
};
const LOT_DIR = path.join(AUS, "einstellung-1218");
const lotDateien = Object.fromEntries(Object.entries(LOTE).map(([n, [t, z, o]]) => [n, lot(t, z, o)]));
const alleZ = Object.values(LOTE).flatMap(([, z]) => z);
lotDateien["retour.sql"] = `-- EINSTELLUNG 1218 — RETOUR de tous les lots (retire les clés ; absente = AUS). NON APPLIQUÉ.\n-- Attention : retire aussi une clé qui était déjà AN avant le lot ; ne lancer que les lignes du lot à défaire.\nbegin;\n${alleZ.map((z) => z.sql_retour).join("\n")}\ncommit;\n`;
json.incertain = INCERTAIN.map((z) => ({ cle: z.cle, klasse: z.klasse, raison: "valeur d'allumage présumée « an » : aucune comparaison lue dans le code ; à vérifier avant tout lot", fiche: z.fiche }));
json.lots = Object.fromEntries(Object.entries(LOTE).map(([n, [t, z]]) => [n, { titre: t, cles: z.length }]));
const neuJson = `${JSON.stringify(json, null, 1)}\n`;
const neuMd = md();
if (process.argv.includes("--check")) {
  const alt = [ZIEL_JSON, ZIEL_MD].map((f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""));
  const lotAlt = Object.entries(lotDateien).some(([n, t]) => !fs.existsSync(path.join(LOT_DIR, n)) || fs.readFileSync(path.join(LOT_DIR, n), "utf8") !== t);
  if (alt[0] !== neuJson || alt[1] !== neuMd || lotAlt) { console.error("EINSTELLUNG-1218 pas à jour : node scripts/einstellung-1218/inventaire.mjs"); process.exit(1); }
  console.log("EINSTELLUNG-1218 à jour");
} else {
  fs.writeFileSync(ZIEL_JSON, neuJson); fs.writeFileSync(ZIEL_MD, neuMd);
  fs.mkdirSync(LOT_DIR, { recursive: true });
  for (const [n, t] of Object.entries(lotDateien)) fs.writeFileSync(path.join(LOT_DIR, n), t);
  console.log(JSON.stringify(json.compte));
}
