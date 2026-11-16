// ============================================================
//  R7 — LES CASES DE state:ist SANS maId (06.11.2026, mandat « ist-maid »
//  du coordinateur). Constat prod : 106 cases, toutes sans maId ; hors de la
//  fenêtre J−76..J+63 le serveur ne retrouve plus la personne par le nom et
//  la case sort de la vue de la Mitarbeiterin.
//
//  La règle « SÛR » est pure : src/lib/reparatur/r7IstMaId.js (copie
//  IDENTIQUE de celle de coord/ist-maid, avec src/modules/zeitbefund/istMaId.js ;
//  un banc vérifie l'identité). Une case n'est réparée que si la personne
//  effective de sa cellule porte un maId, que sa fiche existe UNE fois dans
//  app:stammdaten avec le même nom, et que le name de la case (s'il existe)
//  concorde. Sinon elle est LAISSÉE et COMPTÉE par motif.
//
//  LE CHEMIN D'ÉCRITURE : state:ist n'est pas un domaine en lignes
//  (kv_zeilen) ; l'app écrit le texte de app_state par compare-and-swap, et
//  les déclencheurs suivent (kvs_ist → ist_zeiten.mitarbeiter_id). L'outil
//  prend le même chemin (appStateCas), éprouvé avant par l'essai à blanc
//  côté serveur (probeLaufen, annulé). SEUL le champ maId est ajouté, sur les
//  cases sûres ENCORE sans maId ; aucune autre case, aucun autre champ.
//
//  Rien de nominatif n'est imprimé : la clé d'une case (<semaine>_<bi>_<d>_<pi>)
//  et l'id court du maId.
//
//  USAGE
//    node scripts/reparatur/r7-ist-maid.mjs --abfragen
//    node scripts/reparatur/r7-ist-maid.mjs --welt=staging|prod [--erwartet=n]                    (plan, lecture seule)
//    node scripts/reparatur/r7-ist-maid.mjs --welt=prod --erwartet=n --akteur=<uuid> --anwenden   (VERROUILLÉ)
//    node scripts/reparatur/r7-ist-maid.mjs --welt=prod --pruefen=<ts>
//    node scripts/reparatur/r7-ist-maid.mjs --welt=prod --zuruecknehmen=<ts> [--erwartet=n]                       (plan du retour, lecture seule)
//    node scripts/reparatur/r7-ist-maid.mjs --welt=prod --zuruecknehmen=<ts> --erwartet=n --akteur=<uuid> --anwenden (VERROUILLÉ)
//
//  RETOUR (--zuruecknehmen=<ts>, 06.11, feu du coordinateur) : retire le champ
//  maId des SEULES cases de la photo r7:<ts> (faelle) qui portent ENCORE le
//  maId posé ET qui, maId ôté, sont égales à leur valeur d'avant R7 (photo.value).
//  Une case réécrite depuis par l'app (même avec le même maId), un maId changé,
//  une case retirée, une case neuve, tout autre champ : intacts. --testkonto-erlaubt
//  est refusé en prod (aller comme retour). La valeur entière de la photo n'est
//  JAMAIS réécrite (elle effacerait ce que l'app a posé depuis). Même chemin
//  que l'aller : verrou, --erwartet, --akteur, essai à blanc écriture + trace,
//  photo de la valeur d'avant le retour, CAS, relecture, trace.
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, relecture, verlaufAnhaengen, verlaufProbe, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { appStateCas, probeLaufen } from "../dispo/woche-ersetzen.mjs";
import { r7Plan, r7Anwenden, R7_MOTIFS } from "../../src/lib/reparatur/r7IstMaId.js";
import { istSchluesselTeile } from "../../src/modules/zeitbefund/istMaId.js";
import { secoursSchreiben, sicherungsOrdnerFehlt } from "../lib/verlaufSecours.mjs";

const KEY = "state:ist";
const WERKZEUG = "r7-ist-maid";
const kurzId = (s) => String(s || "").slice(0, 8);
export const R7_ABFRAGEN = {
  ist: `select value, version from public.app_state where key = ${lit(KEY)}`,
  stammdaten: "select value from public.app_state where key = 'app:stammdaten'",
  wochen: (tags) => `select key, value from public.app_state where key in (${tags.map((t) => lit(`plan:week:${t}`)).join(", ") || "null"})`,
  spiegel: (keys) => `select source_key, mitarbeiter_id::text as mitarbeiter_id from public.ist_zeiten where source_key in (${keys.map((k) => lit(`${KEY}|${k}`)).join(", ") || "null"})`,
};

/** Le monde lu : state:ist, app:stammdaten, et les semaines que les clés nomment. */
async function weltLesen(porte) {
  const i = await porte.abfrage("ist", R7_ABFRAGEN.ist);
  if (i.length !== 1) refus(`REFUS : ${KEY} est absente. Rien n'est écrit.`);
  const ist = jsonOderNull(i[0].value);
  if (!ist || typeof ist !== "object" || Array.isArray(ist)) refus(`REFUS : ${KEY} n'est pas un objet. Rien n'est écrit.`);
  const s = await porte.abfrage("stammdaten", R7_ABFRAGEN.stammdaten);
  const stammdaten = jsonOderNull(s[0] ? s[0].value : null);
  if (!stammdaten || !Array.isArray(stammdaten.mitarbeiter)) refus("REFUS : app:stammdaten ne se lit pas (pas de liste « mitarbeiter »). Rien n'est écrit.");
  const tags = [...new Set(Object.keys(ist).map((k) => istSchluesselTeile(k)).filter(Boolean).map((o) => o.weekTag))].sort();
  const w = await porte.abfrage("wochen", R7_ABFRAGEN.wochen(tags));
  const wochen = {};
  for (const z of w) { const v = jsonOderNull(z.value); if (v) wochen[String(z.key).slice("plan:week:".length)] = v; }
  return { ist, version: Number(i[0].version), stammdaten, wochen };
}

async function r7(argv, { sqlTuer = null, freigabe = false } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  if (hatFlag("abfragen")) {
    console.log("R7 · requêtes (lecture seule) :");
    for (const [n, q] of Object.entries(R7_ABFRAGEN)) console.log(`-- ${n}\n${typeof q === "function" ? q(["<tag>"]) : q};`);
    return;
  }
  const pruefen = argOf("pruefen");
  if (argOf("lesen-aus")) refus("REFUS : R7 n'a pas de --lesen-aus : l'essai à blanc est le plan par défaut, en lecture seule. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  const zurueck = argOf("zuruecknehmen");
  if (zurueck && pruefen) refus("REFUS : --zuruecknehmen et --pruefen ne vont pas ensemble.");
  if (hatFlag("zuruecknehmen") || (zurueck && !/^[0-9A-Za-z._:-]+$/.test(zurueck))) refus("REFUS : --zuruecknehmen=<ts> attend l'horodatage de la photo r7. Rien n'est lu ni écrit.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = hatFlag("anwenden") ? akteurArg(argOf) : null;
  //  Le fichier de secours (trace qui manquerait après l'écriture) va HORS du dépôt : exigé avant toute écriture.
  if (hatFlag("anwenden")) { const fehlt = sicherungsOrdnerFehlt(); if (fehlt) refus(fehlt); }
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  //  Contre-relecture T2 (B-2) : un compte de test ne porte jamais une écriture en prod.
  if (weltKurz === "prod" && hatFlag("testkonto-erlaubt")) refus("REFUS : --testkonto-erlaubt est interdit en prod (staging seulement). Rien n'est lu ni écrit.");
  const porte = porteOeffnen({ weltKurz, lesenAus: null, sqlTuer });
  if (pruefen) return r7Pruefen(porte, pruefen);
  if (zurueck) return r7Zuruecknehmen(porte, zurueck, { weltKurz, akteurId, hatFlag, argOf, freigabe });

  const welt = await weltLesen(porte);
  const plan = r7Plan({ ist: welt.ist, wochen: welt.wochen, stammdaten: welt.stammdaten });
  console.log(`\nR7 · monde « ${weltKurz} » · ${KEY} version ${welt.version} · ${plan.gesamt} case(s) · ${Object.keys(welt.wochen).length} semaine(s) lue(s) (aucun nom imprimé)`);
  for (const m of R7_MOTIFS) if (plan.zaehler[m]) console.log(`  ${m === "sicher" ? "+" : "="} ${m} : ${plan.zaehler[m]}`);
  for (const s of plan.sicher) console.log(`  + ${s.key} → maId ${kurzId(s.maId)}…`);
  const erwartet = argOf("erwartet");
  if (erwartet && !/^\d+$/.test(erwartet)) refus(`REFUS : --erwartet=${erwartet} n'est pas un entier (chiffres seulement). Rien n'est écrit.`);
  if (!erwartet && hatFlag("anwenden")) refus(`REFUS : --erwartet=<n> est obligatoire pour écrire (${plan.sicher.length} case(s) sûre(s)). Rien n'est écrit.`);
  if (erwartet && Number(erwartet) !== plan.sicher.length) refus(`REFUS : ${plan.sicher.length} case(s) sûre(s), --erwartet=${erwartet}. Rien n'est écrit.`);
  if (!hatFlag("anwenden")) { console.log(`\n${plan.sicher.length} case(s) recevraient leur maId ; aucune autre case, aucun autre champ. Rien n'a été écrit (essai à blanc). Ajouter --erwartet=${plan.sicher.length} --akteur=<uuid> --anwenden pour appliquer.`); return; }
  if (!plan.sicher.length) { console.log("Rien à poser."); return; }

  const { ist: neu, gesetzt } = r7Anwenden(welt.ist, plan.sicher);
  if (gesetzt !== plan.sicher.length) refus(`REFUS : ${gesetzt} case(s) posée(s) sur ${plan.sicher.length} prévue(s) : incohérence. Rien n'est écrit.`);
  const wert = JSON.stringify(neu);
  await sichtBeweisen(porte, { freigabe });
  await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") });
  //  L'écriture et sa trace, éprouvées AVANT la photo : la base juge (déclencheurs, CAS), puis annule.
  const pr = await probeLaufen(porte.roh, porte.welt, [{ key: KEY, value: wert, version: welt.version }]);
  if (!pr.ok) refus(`REFUS : l'essai à blanc de l'écriture est refusé par la base : ${pr.fehler}. Rien n'est écrit, aucune photo n'est posée.`);
  console.log("  essai à blanc de l'écriture (CAS + déclencheurs, annulé) : accepté");
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r7:${ts}`, am = new Date().toISOString();
  const sorted = plan.sicher.map((s) => s.key).sort();
  const spur = { id: `r7-ist-maid-${Date.parse(am)}`, ts: am, domaene: "zeitbefund", aktion: "ist_maid_nachgetragen",
    rolle: "Werkzeug · r7-ist-maid", grund: "cases Ist sans maId : le maId de la cellule recopié là où c'est sûr (mandat ist-maid, 06.11)",
    ref: JSON.stringify({ anzahl: sorted.length, von: plan.gesamt }),
    details: { schluessel: sorted, zaehler: plan.zaehler, photo: photoKey } };
  const vp = await verlaufProbe(porte, akteurId, [spur]);
  if (!vp.ok) refus(`REFUS : la trace « ${vp.aktion} » serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}. Rien n'est écrit, aucune photo n'est posée.`);
  console.log("  essai à blanc de la trace (verlauf_anhaengen, annulé) : acceptée");
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am, welt: weltKurz, von: akteurId,
    grund: "R7 : maId recopié sur les cases sûres de state:ist", key: KEY, version: welt.version, value: JSON.stringify(welt.ist),
    faelle: plan.sicher, zaehler: plan.zaehler });
  try { await appStateCas(porte.roh, porte.welt, KEY, wert, welt.version); }
  catch (e) { refus(`ARRÊT : ${String(e && e.message ? e.message : e).slice(0, 200)} Rien n'est écrit. Photo ${photoKey}.`, 1); }
  //  Le CAS a répondu « écrit » : à partir d'ici, aucune sortie avant la trace.
  let relFehler = null;
  try {
    const r = await porte.abfrage("relu", R7_ABFRAGEN.ist);
    const v = jsonOderNull(r[0] ? r[0].value : null) || {};
    const rv = Number(r[0] && r[0].version);
    if (!(rv >= welt.version + 1)) relFehler = `${KEY} ne se relit pas comme écrite (version ${r[0] && r[0].version}, attendue ${welt.version + 1})`;
    else {
      const faux = plan.sicher.filter((s) => !v[s.key] || v[s.key].maId !== s.maId);
      if (faux.length) relFehler = `${faux.length} case(s) relue(s) sans le maId posé (${faux.slice(0, 5).map((s) => s.key).join(", ")}${faux.length > 5 ? ", …" : ""})`;
      else console.log(`  · ${KEY} écrite et relue (version ${rv}${rv > welt.version + 1 ? ` ; une autre écriture a suivi la nôtre` : ""}) : ${plan.sicher.length} case(s) portent leur maId`);
    }
  } catch (e) { relFehler = `relecture impossible (${e && e.message ? e.message : e})`; }
  const spurEcht = { ...spur, details: { ...spur.details, ...(relFehler ? { relecture: relFehler } : {}) } };
  try {
    await verlaufAnhaengen(porte, akteurId, spurEcht, { schonGetan: `Les maId SONT posés (${plan.sicher.length}). Photo ${photoKey}.` });
  } catch (e) {
    const fehler = e && e.message ? e.message : String(e);
    try { secoursSchreiben({ weltKurz, ts, werkzeug: WERKZEUG, akteur: akteurId, photo: photoKey, fehler, spuren: [spurEcht] }); }
    catch (x) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${x && x.message ? x.message : x}). Trace attendue : ${spurEcht.id} ${spurEcht.aktion}`); }
    refus(`ÉCHEC : les maId SONT posés (${plan.sicher.length}), mais la trace au Verlauf manque (fichier de secours ci-dessus).${relFehler ? ` Et : ${relFehler}.` : ""} Photo ${photoKey}. Relecture : ${relecture("r7-ist-maid.mjs", weltKurz, ts)}`, 1);
  }
  if (relFehler) refus(`ÉCHEC : le CAS a répondu « écrit », mais ${relFehler}. La trace le dit. Photo ${photoKey}. Relecture : ${relecture("r7-ist-maid.mjs", weltKurz, ts)}`, 1);
  //  Le miroir ist_zeiten (kvs_ist) : dit, pas un échec — mitarbeiter_id dépend de la fiche liée à un compte.
  const sp = await porte.abfrage("spiegel", R7_ABFRAGEN.spiegel(sorted));
  const mitId = sp.filter((z) => z.mitarbeiter_id).length;
  console.log(`  · miroir ist_zeiten : ${mitId}/${sorted.length} ligne(s) avec mitarbeiter_id`);
  console.log(`\nFait : ${plan.sicher.length} maId posé(s). Relecture : ${relecture("r7-ist-maid.mjs", weltKurz, ts)}`);
}

//  --pruefen : chaque case de la photo porte encore le maId posé. Une case
//  retirée depuis par l'app est DITE (pas un écart : l'Ist a pu être effacée).
async function r7Pruefen(porte, ts) {
  const photoKey = `${PHOTO_PREFIX}r7:${ts}`;
  const p = await photoFuerPruefen(porte, photoKey);
  const r = await porte.abfrage("ist", R7_ABFRAGEN.ist);
  const v = jsonOderNull(r[0] ? r[0].value : null) || {};
  const ecarts = [], weg = [];
  for (const s of p.faelle || []) {
    if (!v[s.key]) { weg.push(s.key); continue; }
    if (v[s.key].maId !== s.maId) ecarts.push(`${s.key} : maId ${v[s.key].maId ? `${kurzId(v[s.key].maId)}…` : "absent"}, posé ${kurzId(s.maId)}…`);
  }
  console.log(`PRÜFUNG ${photoKey} : ${ecarts.length} écart(s) (${(p.faelle || []).length} case(s) posée(s))`);
  for (const e of ecarts) console.log(`  ✗ ${e}`);
  if (weg.length) console.log(`  ⓘ ${weg.length} case(s) retirée(s) depuis par l'app (dit, pas un écart) : ${weg.slice(0, 5).join(", ")}${weg.length > 5 ? ", …" : ""}`);
  if (ecarts.length) refus("", 1);
}

//  Égalité de contenu, l'ordre des clés n'y entre pas.
const stabil = (x) => (x && typeof x === "object"
  ? (Array.isArray(x) ? `[${x.map(stabil).join(",")}]` : `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${stabil(x[k])}`).join(",")}}`)
  : JSON.stringify(x));
/** Pur : les cases de la photo restées TELLES QUE R7 les a laissées — maId posé encore là ET, maId ôté,
 *  égales à leur valeur d'avant R7 (`vorher` = photo.value). Une case réécrite depuis par l'app (même
 *  avec le même maId : le lien est alors celui de l'app), un maId changé, une case absente de la photo :
 *  laissées et dites (anders) ; une case retirée : dite (weg). */
export function r7RueckPlan(ist, faelle, vorher) {
  const zurueck = [], anders = [], weg = [];
  const V = vorher && typeof vorher === "object" && !Array.isArray(vorher) ? vorher : {};
  for (const f of Array.isArray(faelle) ? faelle : []) {
    const v = f && ist ? ist[f.key] : null;
    if (!v || typeof v !== "object") { weg.push(f && f.key); continue; }
    const alt = V[f.key];
    let unberuehrt = false;
    if (f.maId && v.maId === f.maId && alt && typeof alt === "object") {
      const ohne = { ...v }; delete ohne.maId;
      unberuehrt = stabil(ohne) === stabil(alt);
    }
    if (unberuehrt) zurueck.push({ key: f.key, maId: f.maId });
    else anders.push(f.key);
  }
  return { zurueck, anders, weg };
}
/** Pur : la carte sans le maId des cases `zurueck` ; toute autre case est la MÊME (référence). */
export function r7RueckAnwenden(ist, zurueck) {
  const aus = { ...ist };
  let entfernt = 0;
  for (const { key, maId } of zurueck || []) {
    const v = aus[key];
    if (!v || typeof v !== "object" || v.maId !== maId) continue;
    const ohne = { ...v }; delete ohne.maId; aus[key] = ohne; entfernt += 1;
  }
  return { ist: aus, entfernt };
}

async function r7Zuruecknehmen(porte, ts, { weltKurz, akteurId, hatFlag, argOf, freigabe }) {
  const quelle = `${PHOTO_PREFIX}r7:${ts}`;
  const p = await photoFuerPruefen(porte, quelle);
  if (!Array.isArray(p.faelle)) refus(`REFUS : ${quelle} n'a pas de liste « faelle ». Rien n'est écrit.`);
  const i = await porte.abfrage("ist", R7_ABFRAGEN.ist);
  if (i.length !== 1) refus(`REFUS : ${KEY} est absente. Rien n'est écrit.`);
  const ist = jsonOderNull(i[0].value);
  if (!ist || typeof ist !== "object" || Array.isArray(ist)) refus(`REFUS : ${KEY} n'est pas un objet. Rien n'est écrit.`);
  const version = Number(i[0].version);
  const vorher = jsonOderNull(p.value);
  if (!vorher || typeof vorher !== "object" || Array.isArray(vorher)) refus(`REFUS : ${quelle} ne porte pas la valeur d'avant R7. Rien n'est écrit.`);
  const plan = r7RueckPlan(ist, p.faelle, vorher);
  console.log(`\nR7 · RETOUR de ${quelle} · monde « ${weltKurz} » · ${KEY} version ${version} · ${p.faelle.length} case(s) posée(s) alors`);
  console.log(`  - à retirer (telle que R7 l'a laissée) : ${plan.zurueck.length}`);
  if (plan.anders.length) console.log(`  = réécrite ou maId changé depuis (laissée) : ${plan.anders.length}`);
  if (plan.weg.length) console.log(`  = case retirée depuis (laissée) : ${plan.weg.length}`);
  for (const z of plan.zurueck) console.log(`  - ${z.key} : maId ${kurzId(z.maId)}… retiré`);
  const erwartet = argOf("erwartet");
  if (erwartet && !/^\d+$/.test(erwartet)) refus(`REFUS : --erwartet=${erwartet} n'est pas un entier (chiffres seulement). Rien n'est écrit.`);
  if (!erwartet && hatFlag("anwenden")) refus(`REFUS : --erwartet=<n> est obligatoire pour retirer (${plan.zurueck.length} case(s) à retirer). Rien n'est écrit.`);
  if (erwartet && Number(erwartet) !== plan.zurueck.length) refus(`REFUS : ${plan.zurueck.length} case(s) à retirer, --erwartet=${erwartet}. Rien n'est écrit.`);
  if (!hatFlag("anwenden")) { console.log(`\n${plan.zurueck.length} case(s) perdraient le maId posé ; rien d'autre. Rien n'a été écrit (essai à blanc). Ajouter --erwartet=${plan.zurueck.length} --akteur=<uuid> --anwenden pour appliquer.`); return; }
  if (!plan.zurueck.length) { console.log("Rien à retirer."); return; }

  const { ist: neu, entfernt } = r7RueckAnwenden(ist, plan.zurueck);
  if (entfernt !== plan.zurueck.length) refus(`REFUS : ${entfernt} case(s) retirée(s) sur ${plan.zurueck.length} prévue(s) : incohérence. Rien n'est écrit.`);
  const wert = JSON.stringify(neu);
  await sichtBeweisen(porte, { freigabe });
  await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") });
  const pr = await probeLaufen(porte.roh, porte.welt, [{ key: KEY, value: wert, version }]);
  if (!pr.ok) refus(`REFUS : l'essai à blanc du retour est refusé par la base : ${pr.fehler}. Rien n'est écrit, aucune photo n'est posée.`);
  console.log("  essai à blanc du retour (CAS + déclencheurs, annulé) : accepté");
  const ts2 = zeitstempel(), photoKey = `${PHOTO_PREFIX}r7-rueck:${ts2}`, am = new Date().toISOString();
  const sorted = plan.zurueck.map((z) => z.key).sort();
  const spur = { id: `r7-ist-maid-rueck-${Date.parse(am)}`, ts: am, domaene: "zeitbefund", aktion: "ist_maid_zurueckgenommen",
    rolle: "Werkzeug · r7-ist-maid", grund: `retour de R7 : le maId posé par ${quelle} retiré des cases qui le portent encore`,
    ref: JSON.stringify({ anzahl: sorted.length, von: p.faelle.length }),
    details: { schluessel: sorted, anders: plan.anders.length, weg: plan.weg.length, quelle, photo: photoKey } };
  const vp = await verlaufProbe(porte, akteurId, [spur]);
  if (!vp.ok) refus(`REFUS : la trace « ${vp.aktion} » serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}. Rien n'est écrit, aucune photo n'est posée.`);
  console.log("  essai à blanc de la trace (verlauf_anhaengen, annulé) : acceptée");
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: `${WERKZEUG}:zuruecknehmen`, am, welt: weltKurz, von: akteurId,
    grund: `R7 retour de ${quelle}`, key: KEY, version, value: JSON.stringify(ist), faelle: plan.zurueck, quelle });
  try { await appStateCas(porte.roh, porte.welt, KEY, wert, version); }
  catch (e) { refus(`ARRÊT : ${String(e && e.message ? e.message : e).slice(0, 200)} Rien n'est écrit. Photo ${photoKey}.`, 1); }
  let relFehler = null;
  try {
    const r = await porte.abfrage("relu", R7_ABFRAGEN.ist);
    const v = jsonOderNull(r[0] ? r[0].value : null) || {};
    const rv = Number(r[0] && r[0].version);
    if (!(rv >= version + 1)) relFehler = `${KEY} ne se relit pas comme écrite (version ${r[0] && r[0].version}, attendue ${version + 1})`;
    else {
      const faux = plan.zurueck.filter((z) => v[z.key] && typeof v[z.key] === "object" && v[z.key].maId === z.maId);
      if (faux.length) relFehler = `${faux.length} case(s) relue(s) avec le maId encore là (${faux.slice(0, 5).map((z) => z.key).join(", ")}${faux.length > 5 ? ", …" : ""})`;
      else console.log(`  · ${KEY} écrite et relue (version ${rv}) : ${plan.zurueck.length} case(s) sans le maId posé`);
    }
  } catch (e) { relFehler = `relecture impossible (${e && e.message ? e.message : e})`; }
  const spurEcht = { ...spur, details: { ...spur.details, ...(relFehler ? { relecture: relFehler } : {}) } };
  try {
    await verlaufAnhaengen(porte, akteurId, spurEcht, { schonGetan: `Les maId SONT retirés (${plan.zurueck.length}). Photo ${photoKey}.` });
  } catch (e) {
    const fehler = e && e.message ? e.message : String(e);
    try { secoursSchreiben({ weltKurz, ts: ts2, werkzeug: WERKZEUG, akteur: akteurId, photo: photoKey, fehler, spuren: [spurEcht] }); }
    catch (x) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${x && x.message ? x.message : x}). Trace attendue : ${spurEcht.id} ${spurEcht.aktion}`); }
    refus(`ÉCHEC : les maId SONT retirés (${plan.zurueck.length}), mais la trace au Verlauf manque (fichier de secours ci-dessus).${relFehler ? ` Et : ${relFehler}.` : ""} Photo ${photoKey}.`, 1);
  }
  if (relFehler) refus(`ÉCHEC : le CAS a répondu « écrit », mais ${relFehler}. La trace le dit. Photo ${photoKey}.`, 1);
  console.log(`\nFait : ${plan.zurueck.length} maId retiré(s). Rejouer --zuruecknehmen=${ts} ne retire plus rien.`);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r7, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
