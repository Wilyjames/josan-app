// ============================================================
//  12.12.2026 · M3 — LES BROUILLONS DE LN NÉS DE L'APP AVANT LA RÈGLE DU 12.11
//  QUITTENT LE POSTFACH, PAR ARCHIVAGE (JAMAIS PAR EFFACEMENT).
//
//  Règle de la propriétaire : aucun LN n'est préparé par l'app, sauf pour les
//  4 projets Büro Offenbach (lnProjekt offenbach-g0115130xx) ; ailleurs, un LN
//  ne se prépare que sur un appui explicite. Le code l'applique depuis le 12.11
//  (clé ln:vorbereitet_nur_auf_wunsch, planFolger.js). Restent en base les
//  brouillons LNW nés AVANT (08.10–07.11) : « Entwurf » / « zu ergänzen »,
//  sans lnProjekt, jamais partis, jamais signés ; le Postfach les montre sous
//  « Vorbereitet · zu ergänzen ». Cet outil les archive.
//
//  LE GESTE EST CELUI DE L'APP. Le bouton « Archivieren » du Postfach
//  (LnPostfach.jsx → auditFix1208.js#archivGeste → ablage.js#archivieren)
//  calcule la fiche par objekt.js#zustandSetzen(alt, "archiviert", {jetzt,
//  von, grund}) et la pose par la porte `dokument_setzen(key, fiche, version)`
//  (supabase.js#setTeil). Ici : la MÊME fonction pure (importée), la MÊME
//  porte, sous les claims du profil nommé : le serveur juge exactement comme
//  pour l'écran (RLS, droit par part « dokument_archivieren », gardes). Avec
//  ln:folge_ln, l'app archive toute la chaîne (folgeLn.js#ganzeKette) : l'outil
//  aussi — et une chaîne n'est archivée que si CHAQUE fiche passe le tri.
//
//  LE TRI (toutes les conditions) — sinon la chaîne est gardée et la raison
//  imprimée :
//    vorlage LNW-* ; zustand « Entwurf » ou « zu ergänzen » ; ni lnProjekt ni
//    lnNummer (LN Büro) ; erstelltAm < 12.11.2026 00:00 heure de Berlin
//    (2026-11-11T23:00:00Z) ; pas de Folge-LN (folgeVon) ; aucune signature,
//    ni eingang, ni rueckgabe, ni umlauf, ni verteilt, ni rueckmeldung, ni
//    sammelverantwortlicher (confié à une personne), ni ausgabe (PDF tiré), ni
//    décision ; aucun pas du verlauf vers gesendet / zurück erhalten /
//    unterschrieben / abgelehnt / archiviert ; aucun envoi mail
//    (ln_mail_versand_ln) ; le texte de la clé et sa ligne kv_zeilen d'accord.
//
//  LECTURE. Le texte de state:dokumente (fiches LNW seulement) ; quand le
//  texte est déclaré en retard (dokumente_blob_stand.veraltet, mode
//  « nachzug »), la ligne kv_zeilen fait foi pour sa fiche.
//
//  ÉCRITURE (--akteur=<uuid> --anwenden) : profil actif, non test, Leitung
//  (sonder.vollzugriff) ET droit « schreiben.dokument_archivieren » ; trace
//  éprouvée à blanc ; sauvegarde fichier (hors dépôt) relue ; photo
//  `backup:ln-alt-entwuerfe-archiv:<ts>` insérée et relue ; UN bloc DO : CAS
//  sur la version de la clé lue, puis dokument_setzen fiche par fiche (la
//  version suit) — un refus annule tout ; relecture ; une trace Verlauf
//  « ausgangsdokument_archiviert » par fiche (comme dokumentSpur de l'app).
//  IDEMPOTENT : une fiche archivée n'est plus candidate ; relancer = rien.
//  RETOUR : --wiederherstellen=<ts> remet la fiche d'avant (zustand compris)
//  si la fiche est encore celle que l'outil a écrite ; sinon refus, rien.
//
//  USAGE
//    node scripts/daten/ln-alt-entwuerfe-archivieren.mjs --welt=prod                                   (essai à blanc)
//    node scripts/daten/ln-alt-entwuerfe-archivieren.mjs --welt=prod --akteur=<uuid> --anwenden
//    node scripts/daten/ln-alt-entwuerfe-archivieren.mjs --welt=prod --wiederherstellen=<ts> [--akteur=<uuid> --anwenden]
//    --alle : liste aussi, une par une, les fiches LNW hors « Entwurf / zu ergänzen » (sinon : un compte par zustand).
//  Codes : 0 plan imprimé / écrit / rien à faire ; 1 le monde a bougé ou une
//  écriture a échoué ; 2 arguments, accès ou données en cause, rien n'est touché.
//  Aucun nom de personne n'est imprimé ni écrit dans un fichier.
// ============================================================
import { pathToFileURL } from "node:url";
import { zustandSetzen, Z_ARCHIVIERT, Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT } from "../../src/lib/dokument/objekt.js";
import { ganzeKette } from "../../src/lib/dokument/folgeLn.js";
import { eingangPruefen, porteOeffnen, akteurPruefen, sicherungSchreiben, photoSchreiben, photoLesen,
  doBlock, doAusfuehren, spurBauen, spurProbe, spurSchreiben, laufen, refus, zeitstempel, lit, jsonOderNull } from "./_daten.mjs";

export const WERKZEUG = "ln-alt-entwuerfe-archiv";
export const PHOTO_PREFIX = `backup:${WERKZEUG}:`;
export const KEY = "state:dokumente";
/** « avant la règle » : avant le 12.11.2026 à 00:00, heure de Berlin (CET, UTC+1). */
export const STICHTAG_ISO = "2026-11-11T23:00:00.000Z";
export const GRUND = "Alter LN-Entwurf, automatisch vorbereitet vor der Regel vom 12.11.2026 (LN nur auf Wunsch) — nie versandt, nie unterschrieben";
export const VON = "Werkzeug · ln-alt-entwuerfe-archivieren";
const OFFEN = Object.freeze([Z_ENTWURF, Z_ZU_ERGAENZEN]);
const SCHON_UNTERWEGS = Object.freeze([Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT]);

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (o) => o !== null && typeof o === "object" && !Array.isArray(o);
const stabil = (v) => (Array.isArray(v) ? v.map(stabil) : istObj(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v);
/** Même contenu, quel que soit l'ordre des clés (jsonb range les clés à sa façon). */
export const gleich = (a, b) => JSON.stringify(stabil(a)) === JSON.stringify(stabil(b));
const voll = (o) => (Array.isArray(o) ? o.length > 0 : istObj(o) ? Object.keys(o).length > 0 : !!txt(o));

/** PUR : les raisons pour lesquelles UNE fiche n'est pas un vieux brouillon archivable ([] = archivable). */
export function gruende(d, { mailIds = new Set(), abweichend = new Set(), doppelt = new Set() } = {}) {
  const r = [];
  if (!d || typeof d !== "object") return ["fiche illisible"];
  if (!txt(d.vorlage).startsWith("LNW-")) r.push(`vorlage ${txt(d.vorlage) || "—"} (pas LNW-*)`);
  if (!OFFEN.includes(d.zustand)) r.push(`zustand « ${d.zustand ?? "—"} »`);
  if (txt(d.lnProjekt)) r.push(`LN Büro (lnProjekt ${txt(d.lnProjekt)}) — préparé par la règle Offenbach, gardé`);
  if (txt(d.lnNummer)) r.push(`numéro LN ${txt(d.lnNummer)} attribué`);
  const t = Date.parse(txt(d.erstelltAm));
  if (!txt(d.erstelltAm) || Number.isNaN(t)) r.push("erstelltAm absent ou illisible — naissance non datée");
  else if (t >= Date.parse(STICHTAG_ISO)) r.push(`né le ${txt(d.erstelltAm)} (le 12.11.2026 ou après : la règle s'appliquait)`);
  if (txt(d.folgeVon)) r.push(`Folge-LN (folgeVon ${txt(d.folgeVon)})`);
  if (Array.isArray(d.unterschriften) && d.unterschriften.length) r.push(`${d.unterschriften.length} signature(s)`);
  if (voll(d.eingang)) r.push("eingang (pièce reçue)");
  if (voll(d.rueckgabe)) r.push("rueckgabe (retour déposé)");
  if (Array.isArray(d.umlauf) && d.umlauf.length) r.push(`umlauf (${d.umlauf.length} fait(s) de circulation)`);
  if (voll(d.verteilt)) r.push("verteilt (version partie)");
  if (voll(d.rueckmeldung)) r.push("rueckmeldung (retour au manager)");
  if (voll(d.sammelverantwortlicher)) r.push("confié à une personne (sammelverantwortlicher)");
  if (voll(d.ausgabe)) r.push("ausgabe (PDF tiré)");
  if (Array.isArray(d.entscheidungen) && d.entscheidungen.length) r.push(`${d.entscheidungen.length} décision(s)`);
  const unterwegs = [...new Set((Array.isArray(d.verlauf) ? d.verlauf : []).map((s) => s && s.nach).filter((n) => SCHON_UNTERWEGS.includes(n)))];
  if (unterwegs.length) r.push(`verlauf : déjà passé par ${unterwegs.map((n) => `« ${n} »`).join(", ")}`);
  if (mailIds.has(txt(d.id))) r.push("parti par mail (ln_mail_versand_ln)");
  if (abweichend.has(txt(d.id))) r.push("le texte de la clé et la ligne kv_zeilen divergent — rien n'est deviné");
  if (doppelt.has(txt(d.id))) r.push("id présent plusieurs fois dans la clé");
  return r;
}

/** PUR : le plan sur les fiches LNW lues.
 *  { ketten: [{ glieder: [{alt, neu}] }], behalten: [{ kopf, glieder: [{dok, gruende}] }], uebrige: {zustand: n}, uebrigeListe: [dok] } */
export function plan(lnw, { mailIds = new Set(), abweichend = new Set(), doppelt = new Set(), jetzt }) {
  const alle = (Array.isArray(lnw) ? lnw : []).filter((d) => d && typeof d === "object" && txt(d.id));
  const gesehen = new Set(), ketten = [], behalten = [], uebrige = {}, uebrigeListe = [];
  const ctx = { mailIds, abweichend, doppelt };
  for (const d of alle) {
    if (!OFFEN.includes(d.zustand)) { if (d.zustand !== Z_ARCHIVIERT) { uebrige[d.zustand ?? "—"] = (uebrige[d.zustand ?? "—"] || 0) + 1; uebrigeListe.push(d); } continue; }
    if (gesehen.has(txt(d.id))) continue;
    const glieder = [d, ...ganzeKette(alle, d)].filter((x, i, a) => a.findIndex((y) => txt(y.id) === txt(x.id)) === i);
    for (const g of glieder) gesehen.add(txt(g.id));
    const urteil = glieder.map((g) => ({ dok: g, gruende: gruende(g, ctx) }));
    if (urteil.some((u) => u.gruende.length)) { behalten.push({ kopf: d, glieder: urteil }); continue; }
    const paare = [];
    for (const g of glieder) {
      const z = zustandSetzen(g, Z_ARCHIVIERT, { jetzt, von: VON, grund: GRUND });
      if (z.refus) { paare.length = 0; behalten.push({ kopf: d, glieder: [{ dok: g, gruende: [`la transition vers « archiviert » est refusée par le modèle (${z.refus.code || JSON.stringify(z.refus)})`] }] }); break; }
      paare.push({ alt: g, neu: z.dokument });
    }
    if (paare.length) ketten.push({ glieder: paare });
  }
  return { ketten, behalten, uebrige, uebrigeListe };
}

const zeile = (d) => {
  const z = istObj(d.zeitraum) ? `${txt(d.zeitraum.von) || "?"}–${txt(d.zeitraum.bis) || "?"}` : "—";
  return `${d.id} · baustelle « ${txt(d.baustelle) || "—"} » · zeitraum ${z} · erstelltAm ${txt(d.erstelltAm) || "—"} · ${d.vorlage} v${d.version || 1} · « ${d.zustand} »`;
};

/** Les fiches LNW telles que le serveur les porte : le texte, ou la ligne kv_zeilen si le texte est déclaré en retard. */
export async function lnwLesen(p) {
  const v = await p.lesen(`select version from public.app_state where key = ${lit(KEY)}`);
  if (!v.length) refus(`REFUS : ${KEY} absente de ce monde. Rien n'est touché.`);
  const version = Number(v[0].version);
  const roh = await p.lesen(`select e.x as fiche from public.app_state a,
      jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end) with ordinality e(x, n)
    where a.key = ${lit(KEY)} and jsonb_typeof(e.x) = 'object' and coalesce(e.x ->> 'vorlage', '') like 'LNW-%' order by e.n`);
  const text = roh.map((r) => jsonOderNull(r.fiche)).filter(Boolean);
  const tabellen = (await p.lesen(`select to_regclass('public.dokumente_blob_stand') is not null as blob, to_regclass('public.kv_zeilen') is not null as zeilen,
      to_regclass('public.ln_mail_versand_ln') is not null as mail`))[0] || {};
  let veraltet = false;
  if (tabellen.blob) veraltet = (await p.lesen(`select veraltet from public.dokumente_blob_stand where key = ${lit(KEY)}`)).some((r) => r.veraltet === true);
  const zeilen = new Map();
  if (tabellen.zeilen) {
    for (const r of await p.lesen(`select eintrag_id as id, daten from public.kv_zeilen where schluessel = ${lit(KEY)} and teil = '' and daten is not null and coalesce(daten ->> 'vorlage', '') like 'LNW-%'`)) zeilen.set(String(r.id), jsonOderNull(r.daten));
  }
  const zaehl = new Map();
  for (const d of text) zaehl.set(txt(d.id), (zaehl.get(txt(d.id)) || 0) + 1);
  const doppelt = new Set([...zaehl].filter(([, n]) => n > 1).map(([id]) => id));
  const abweichend = new Set();
  const fiches = text.map((d) => {
    const z = zeilen.get(txt(d.id));
    if (!z) return d;
    if (veraltet) return z;
    if (!gleich(z, d)) abweichend.add(txt(d.id));
    return d;
  });
  if (veraltet) for (const [id, z] of zeilen) if (!zaehl.has(id)) fiches.push(z);   // née depuis le retard du texte
  const mailIds = new Set();
  if (tabellen.mail) for (const r of await p.lesen("select distinct dok_id from public.ln_mail_versand_ln")) mailIds.add(String(r.dok_id));
  return { version, fiches, veraltet, abweichend, doppelt, mailIds };
}

/** Le bloc d'écriture : CAS sur la version lue, puis dokument_setzen fiche par fiche (la version suit). */
export function setzenBlock(version, fiches, label) {
  const aufrufe = fiches.map((f) => `r := public.dokument_setzen(${lit(KEY)}, ${lit(JSON.stringify(f))}, v);
    if coalesce((r ->> 'ok')::boolean, false) is not true then
      raise exception 'LNARCH_REFUS % : %', ${lit(`${label} ${f.id}`)}, left(r::text, 400);
    end if;
    v := (r ->> 'version')::bigint;`).join("\n    ");
  return `if (select version from public.app_state where key = ${lit(KEY)}) is distinct from ${Number(version)} then
    raise exception 'LNARCH_REFUS % : la version de la clé a bougé depuis la lecture (lue ${Number(version)})', ${lit(KEY)};
  end if;
  declare v bigint := ${Number(version)};
  begin
    ${aufrufe}
  end;`;
}

/** Profil : Leitung (_daten#akteurPruefen) ET le droit étroit du bouton (archivRecht, AN). */
async function akteurMitRecht(p, id) {
  const a = await akteurPruefen(p, id);
  const r = await p.lesen("select coalesce(public.hat_recht('schreiben.dokument_archivieren'), false) as darf", { sub: a });
  if (!r[0] || r[0].darf !== true) refus(`REFUS : le profil ${a} n'a pas le droit « Leistungsnachweis archivieren » (schreiben.dokument_archivieren). Rien n'est écrit.`);
  console.log("  droit « Leistungsnachweis archivieren » : oui");
  return a;
}

async function wiederherstellen(p, e) {
  const photoKey = `${PHOTO_PREFIX}${e.zurueck}`;
  const photo = await photoLesen(p, photoKey);
  if (photo.werkzeug !== WERKZEUG || !Array.isArray(photo.vorher) || !Array.isArray(photo.nachher)) refus(`REFUS : ${photoKey} n'est pas une photo de ${WERKZEUG}.`);
  const welt = await lnwLesen(p);
  const zurueck = [], geaendert = [];
  for (const v of photo.vorher) {
    const n = photo.nachher.find((x) => x.id === v.id);
    const ist = welt.fiches.filter((x) => txt(x.id) === txt(v.id));
    if (!n || ist.length !== 1) { geaendert.push(`${v.id} (${ist.length ? "plusieurs fois" : "absente"})`); continue; }
    if (gleich(ist[0], v)) continue;
    if (!gleich(ist[0], n)) { geaendert.push(v.id); continue; }
    zurueck.push({ ist: ist[0], vorher: v });
  }
  console.log(`\nRETOUR depuis ${photoKey} (monde « ${e.weltKurz} », ${KEY} version ${welt.version}) :`);
  for (const z of zurueck) console.log(`  ↶ ${zeile(z.ist)}  →  « ${z.vorher.zustand} »`);
  for (const id of geaendert) console.log(`  ! ${id} a changé depuis l'archivage : l'outil ne le remet pas`);
  if (geaendert.length) refus("REFUS : une fiche a été modifiée depuis (geste dans l'app ?) ; le retour écraserait ce travail. Rien n'est écrit.");
  if (!zurueck.length) refus("Rien à remettre : le monde est déjà à la photo.", 0);
  if (!e.anwenden) refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer le retour.", 0);
  const akteur = await akteurMitRecht(p, e.akteur);
  const spuren = zurueck.map((z) => spurBauen({ werkzeug: WERKZEUG, domaene: "dateien", aktion: "ausgangsdokument_zustand",
    ref: { typ: "dokument", id: z.vorher.id, version: z.vorher.version, vorlage: z.vorher.vorlage, photo: photoKey },
    details: { von: Z_ARCHIVIERT, nach: z.vorher.zustand, grund: `Retour de ${WERKZEUG} (photo ${photoKey})`, werkzeug: WERKZEUG },
    grund: `Retour de ${WERKZEUG} (photo ${photoKey})` }));
  await spurProbe(p, akteur, spuren[0]);
  await doAusfuehren(p, doBlock(akteur, [setzenBlock(welt.version, zurueck.map((z) => z.vorher), "retour")]));
  const nach = await lnwLesen(p);
  const falsch = zurueck.filter((z) => { const x = nach.fiches.filter((y) => txt(y.id) === txt(z.vorher.id)); return x.length !== 1 || !gleich(x[0], z.vorher); });
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} fiche(s) pas à la photo après le retour (${falsch.map((z) => z.vorher.id).join(", ")}).`, 1);
  console.log(`  · ${zurueck.length} fiche(s) remise(s) par dokument_setzen (relues)`);
  const fehler = [];
  for (const s of spuren) { const f = await spurSchreiben(p, akteur, s, { weltKurz: e.weltKurz, ts: e.zurueck, werkzeug: WERKZEUG, photoKey }); if (f) fehler.push(f); }
  if (fehler.length) refus(`ÉCHEC : le retour EST fait, mais ${fehler.length} trace(s) au Verlauf manquent (${fehler[0]}).`, 1);
  console.log("Retour fait.");
}

export async function main(argv, { sql = null, jetzt = () => new Date() } = {}) {
  const e = eingangPruefen(argv);
  const p = porteOeffnen(e.welt, sql);
  if (e.zurueck) return wiederherstellen(p, e);
  const ts = zeitstempel();
  const jetztIso = jetzt().toISOString();

  //  ① LE MONDE, lu (read only).
  const welt = await lnwLesen(p);
  const pl = plan(welt.fiches, { mailIds: welt.mailIds, abweichend: welt.abweichend, doppelt: welt.doppelt, jetzt: jetztIso });
  const n = pl.ketten.reduce((s, k) => s + k.glieder.length, 0);

  console.log(`\nMONDE « ${e.weltKurz} » : ${KEY} version ${welt.version}, ${welt.fiches.length} fiche(s) LNW${welt.veraltet ? " (texte déclaré en retard : la ligne kv_zeilen fait foi)" : ""}`);
  console.log(`  tri : LNW-* · « Entwurf » / « zu ergänzen » · sans lnProjekt · né avant ${STICHTAG_ISO} (12.11.2026 00:00 Berlin) · jamais parti, signé, rendu, confié, tiré ni mailé`);
  console.log(`\n  À ARCHIVER : ${pl.ketten.length} chaîne(s), ${n} fiche(s)`);
  for (const k of pl.ketten) for (const [i, g] of k.glieder.entries()) console.log(`  ${i ? "    └" : "  +"} ${zeile(g.alt)}`);
  console.log(`\n  GARDÉS (Entwurf / zu ergänzen, au moins une raison) : ${pl.behalten.length} chaîne(s)`);
  for (const b of pl.behalten) {
    console.log(`    = ${zeile(b.kopf)}`);
    for (const g of b.glieder) if (g.gruende.length) console.log(`        ${g.dok.id === b.kopf.id ? "" : `(chaîne : ${g.dok.id}) `}${g.gruende.join(" ; ")}`);
  }
  const uebrig = Object.entries(pl.uebrige);
  console.log(`\n  HORS TRI (ni Entwurf ni zu ergänzen, ni archivé) : ${uebrig.length ? uebrig.map(([z, c]) => `${c} « ${z} »`).join(", ") : "aucune"}`);
  if (e.hatFlag("alle")) for (const d of pl.uebrigeListe) console.log(`    · ${zeile(d)}`);
  if (!pl.ketten.length) refus("\nRien à faire : aucun vieux brouillon à archiver. Aucune écriture.", 0);
  if (!e.anwenden) refus(`\nRien n'a été écrit (${n} fiche(s) à archiver). Ajouter --akteur=<uuid> --anwenden pour appliquer.`, 0);

  //  ② ÉCRIRE : profil, trace à blanc, sauvegarde, photo, puis UNE transaction.
  const akteur = await akteurMitRecht(p, e.akteur);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const paare = pl.ketten.flatMap((k) => k.glieder);
  const spuren = paare.map((g) => spurBauen({ werkzeug: WERKZEUG, domaene: "dateien", aktion: "ausgangsdokument_archiviert",
    ref: { typ: "dokument", id: g.neu.id, version: g.neu.version, vorlage: g.neu.vorlage, photo: photoKey },
    details: { von: g.alt.zustand, grund: GRUND, version: g.alt.version, werkzeug: WERKZEUG }, grund: GRUND }));
  await spurProbe(p, akteur, spuren[0]);
  const datei = sicherungSchreiben(`LN-ALT-ENTWUERFE-SAUVEGARDE-${e.weltKurz}-${ts}.json`, { am: jetztIso, welt: e.weltKurz, key: KEY, version: welt.version, lnw: welt.fiches });
  console.log(`  sauvegarde fichier : ${datei}`);
  await photoSchreiben(p, photoKey, { am: jetztIso, welt: e.weltKurz, werkzeug: WERKZEUG, key: KEY, version: welt.version, grund: GRUND,
    vorher: paare.map((g) => g.alt), nachher: paare.map((g) => g.neu) });
  await doAusfuehren(p, doBlock(akteur, [setzenBlock(welt.version, paare.map((g) => g.neu), "archiver")]));

  //  ③ RELIRE.
  const nach = await lnwLesen(p);
  const falsch = paare.filter((g) => { const x = nach.fiches.filter((y) => txt(y.id) === txt(g.neu.id)); return x.length !== 1 || !gleich(x[0], g.neu); });
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} fiche(s) pas archivée(s) à la relecture (${falsch.map((g) => g.neu.id).join(", ")}). Photo ${photoKey}.`, 1);
  console.log(`  · ${paare.length} fiche(s) archivée(s) par dokument_setzen (relues ; ${KEY} version ${nach.version})`);
  const fehler = [];
  for (const s of spuren) { const f = await spurSchreiben(p, akteur, s, { weltKurz: e.weltKurz, ts, werkzeug: WERKZEUG, photoKey }); if (f) fehler.push(f); }
  console.log(`\nFait. Retour possible : node scripts/daten/ln-alt-entwuerfe-archivieren.mjs --welt=${e.weltKurz} --wiederherstellen=${ts} --akteur=${akteur} --anwenden`);
  if (fehler.length) refus(`ÉCHEC : les fiches SONT archivées, mais ${fehler.length} trace(s) au Verlauf manquent (${fehler[0]}).`, 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await laufen(main, process.argv.slice(2)));
}
