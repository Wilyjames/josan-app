// ============================================================
//  R4 — L'AUDIT DE SUPPRESSION RESTÉ OUVERT, RAPPROCHÉ DE LA TABLE kaskaden.
//  Le rapport est en LECTURE SEULE. Décision : src/lib/reparatur/r4Audit.js.
//  06.11 (décision du coordinateur) — L'ABANDON (--aufgeben) : on NE finit PAS
//  la suppression ; les audits nommés reçoivent une MARQUE « abandonnée »
//  (aufgegeben + date + profil + motif), les lignes kaskaden de leur cascade
//  une marque details.aufgegeben, et une ligne au Verlauf. AUCUNE suppression,
//  aucun DELETE, aucun chantier touché. Garde CAS, photo relue, essai à blanc
//  par défaut, --erwartet et --grund obligatoires, --akteur pour écrire,
//  verrou REPARATUR_FREIGEGEBEN.
//
//  USAGE
//    node scripts/reparatur/r4-loeschaudit.mjs --abfragen
//    node scripts/reparatur/r4-loeschaudit.mjs --welt=staging --lesen-aus=<f.json>
//    node scripts/reparatur/r4-loeschaudit.mjs --welt=staging
//    node scripts/reparatur/r4-loeschaudit.mjs --aufgeben --welt=staging --audits=<id,id> --grund="<motif>" --erwartet=2
//    node scripts/reparatur/r4-loeschaudit.mjs --aufgeben --welt=staging --audits=… --grund=… --erwartet=2 --akteur=<uuid> --anwenden  (VERROUILLÉ)
//    node scripts/reparatur/r4-loeschaudit.mjs --welt=staging --pruefen=<ts>
//    node scripts/reparatur/r4-loeschaudit.mjs --welt=staging --zurueck=<ts> --akteur=<uuid> --anwenden   (retour, VERROUILLÉ)
//  Un audit SANS cascade n'est abandonné que nommé AUSSI dans --ohne-kaskade=<id,…>.
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, relecture, verlaufAnhaengen, claimsVon, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { r4Bericht, r4AufgebenPlan, auditMarkiert } from "../../src/lib/reparatur/r4Audit.js";

const AUDIT_KEY = "state:baustelle_delete_audit";
const WERKZEUG = "r4-aufgeben";

//  `wer` (des noms de personnes) n'est lu nulle part.
export const R4_ABFRAGEN = {
  audit: "select value, version from public.app_state where key = 'state:baustelle_delete_audit'",
  journal: "select value, version from public.app_state where key = 'state:kaskade_journal'",
  kaskaden: "select id::text as id, kaskade_id, art, offen, versuche, begonnen_am, letzter_versuch_am, beendet_am, ziele, coalesce(jsonb_typeof(details) = 'object' and details ? 'aufgegeben', false) as aufgegeben from public.kaskaden order by begonnen_am, id",
  baustellen: "select b.name, (select count(*) from public.plan_bloecke pb where pb.baustelle_id = b.id) as bloecke from public.baustellen b order by b.name",
};

async function r4(argv, { sqlTuer = null, freigabe = false } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  if (hatFlag("abfragen")) { console.log(JSON.stringify(R4_ABFRAGEN, null, 2)); return; }
  const aufgeben = hatFlag("aufgeben"), pruefen = argOf("pruefen"), zurueck = argOf("zurueck");
  if (hatFlag("anwenden") && !aufgeben && !zurueck) refus("REFUS : R4 ne fait que lire ; seul l'abandon (--aufgeben) écrit. Rien n'est lu ni écrit.");
  const lesenAus = argOf("lesen-aus");
  if (lesenAus && (hatFlag("anwenden") || pruefen)) refus("REFUS : --lesen-aus est un essai à blanc ; --anwenden et --pruefen y sont interdits. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = hatFlag("anwenden") ? akteurArg(argOf) : null;
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const porte = porteOeffnen({ weltKurz, lesenAus, sqlTuer });
  if (pruefen) return aufgebenPruefen(porte, pruefen);
  if (zurueck) {
    if (!hatFlag("anwenden")) refus("REFUS : --zurueck écrit : il demande --akteur=<uuid> --anwenden. Rien n'est écrit.");
    return aufgebenZurueck({ porte, ts: zurueck, hatFlag, freigabe, weltKurz, akteurId });
  }
  if (aufgeben) return aufgebenLauf({ porte, argOf, hatFlag, freigabe, weltKurz, akteurId, lesenAus });
  if (lesenAus) console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);
  const wert = async (name) => {
    const r = await porte.abfrage(name, R4_ABFRAGEN[name]);
    const v = jsonOderNull(r[0] ? r[0].value : null);
    if (r.length && !Array.isArray(v)) refus(`REFUS : ${name} n'est pas une liste. Rien n'est conclu.`);
    return { v: v || [], version: r[0] ? r[0].version : null };
  };
  const audit = await wert("audit"), journal = await wert("journal");
  const kaskaden = await porte.abfrage("kaskaden", R4_ABFRAGEN.kaskaden);
  const baustellen = await porte.abfrage("baustellen", R4_ABFRAGEN.baustellen);
  const b = r4Bericht({ audit: audit.v, journal: journal.v, kaskaden, baustellen });
  console.log(`\nR4 · monde « ${weltKurz} » · audit ${b.auditZahl} entrée(s) (version ${audit.version ?? "absente"}) · journal ${b.journalZahl} · table kaskaden ${b.kaskadenZahl}`);
  console.log(`  AUDITS OUVERTS (tabellenOffen) : ${b.offen.length}${b.aufgegeben.length ? ` · ABANDONNÉS (marqués) : ${b.aufgegeben.length}` : ""}`);
  for (const a of b.aufgegeben) console.log(`  ✓ ${a.id} · cascade ${a.kaskade} · abandonné ${a.am} : ${a.grund}`);
  for (const o of b.offen) {
    console.log(`  ! ${o.id} · cascade ${o.kaskade} · ${o.ts}${o.wiederaufnahme ? ` · reprise, ${o.versuche} essai(s)` : ""}`);
    console.log(`      chantiers : ${o.namen.join(", ") || "aucun"} ; encore en table : ${o.nochDa.map((x) => x.name).join(", ") || "aucun"}`);
    console.log(`      kaskaden : ${o.kaskadenZeilen.map((k) => `${k.id} ${k.offen ? "ouverte" : `fermée ${k.beendet_am}`} (${k.versuche} essai(s))`).join(" ; ") || "aucune ligne"}`);
    console.log(`      journal  : ${o.journal.map((e) => (e.offen ? "ouverte" : `fermée ${e.beendetAm}`)).join(" ; ") || "aucune entrée"}`);
    console.log(`      ⇒ ${o.urteil}`);
  }
  console.log(`  LIGNES kaskaden SANS ENTRÉE AU JOURNAL (state:kaskade_journal) : ${b.ohneBlob.length}`);
  for (const k of b.ohneBlob) console.log(`  · ${k.id} ${k.kaskade_id}${k.gehoertZumAudit ? " (la cascade de l'audit ouvert)" : ""} ⇒ ${k.urteil}`);
  console.log("\nRien n'est écrit (rapport). La clôture : la reprise de l'app après le hotfix, ou l'abandon (--aufgeben) sur décision.");
}

//  jsonb range ses clés à sa façon : on compare des formes triées.
const tri = (v) => (Array.isArray(v) ? v.map(tri) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, tri(v[k])])) : v);
const gleich = (a, b) => JSON.stringify(tri(a)) === JSON.stringify(tri(b));
const nameLow = (n) => String(n == null ? "" : n).trim().toLowerCase();
const chantiersZaehlen = (baustellen, namen) => {
  const z = Object.fromEntries([...new Set(namen.map(nameLow))].map((n) => [n, 0]));
  for (const b of baustellen) if (Object.prototype.hasOwnProperty.call(z, nameLow(b.name))) z[nameLow(b.name)] += 1;
  return z;
};
const listeLesen = (r, name) => {
  const v = jsonOderNull(r[0] ? r[0].value : null);
  if (r.length && !Array.isArray(v)) refus(`REFUS : ${name} n'est pas une liste. Rien n'est écrit.`);
  return { v: v || [], version: r[0] ? Number(r[0].version) : null };
};
//  Le miroir rest_kv_eintraege (kv_spiegel baustelle_delete_audit, allumé en prod et au staging, 06.11).
const SPIEGEL_ZEILE = (id) => `select daten from public.rest_kv_eintraege where quelle = ${lit(AUDIT_KEY)} and teil = '' and eintrag_id = ${lit(id)}`;
const spiegelLesen = async (porte) => { const r = await porte.abfrage("spiegel:an", "select public.kv_spiegel_an('baustelle_delete_audit') as an"); return !!(r[0] && r[0].an === true); };
const zurueckBefehl = (weltKurz, ts, akteurId) => `Retour : node scripts/reparatur/r4-loeschaudit.mjs --welt=${weltKurz} --zurueck=${ts} --akteur=${akteurId} --anwenden`;
const KASKADE_ZEILE = (id) => `select id::text as id, kaskade_id, offen, updated_at::text as stand, to_jsonb(k) - 'updated_at' - 'details' as rest, details from public.kaskaden k where id = ${lit(id)}::uuid`;

//  L'ABANDON : le plan (essai à blanc par défaut), puis la marque.
async function aufgebenLauf({ porte, argOf, hatFlag, freigabe, weltKurz, akteurId, lesenAus }) {
  if (lesenAus) console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);
  const ids = [...new Set(String(argOf("audits") || "").split(",").map((x) => x.trim()).filter(Boolean))];
  const grund = String(argOf("grund") || "").trim();
  if (!ids.length) refus("REFUS : --audits=<id,id,…> est obligatoire (les audits à abandonner, nommés). Rien n'est écrit.");
  if (grund.length < 10) refus("REFUS : --grund=\"<motif>\" est obligatoire (10 caractères au moins) : il est écrit sur chaque marque et au Verlauf. Rien n'est écrit.");
  const audit = listeLesen(await porte.abfrage("audit", R4_ABFRAGEN.audit), "audit");
  const journal = listeLesen(await porte.abfrage("journal", R4_ABFRAGEN.journal), "journal");
  const kaskaden = await porte.abfrage("kaskaden", R4_ABFRAGEN.kaskaden);
  const ohneKaskade = String(argOf("ohne-kaskade") || "").split(",").map((x) => x.trim()).filter(Boolean);
  const plan = r4AufgebenPlan({ audit: audit.v, journal: journal.v, kaskaden, ids, ohneKaskade });
  console.log(`\nR4 · ABANDON · monde « ${weltKurz} » · ${AUDIT_KEY} version ${audit.version ?? "absente"} · ${ids.length} audit(s) nommé(s) · motif : ${grund}`);
  for (const f of plan.faelle) console.log(`  ✗→✓ ${f.id} · cascade ${f.kaskade || "AUCUNE (nommé dans --ohne-kaskade)"} · chantiers ${f.namen.join(", ") || "aucun"} (NON supprimés) · lignes kaskaden à marquer : ${f.kaskadenZeilen.join(", ") || "aucune"}${f.geteiltMit ? ` (la cascade est aussi celle de l'audit ouvert NON nommé ${f.geteiltMit.join(", ")} : ses lignes restent sans marque)` : ""}`);
  for (const id of plan.schon) console.log(`  = ${id} : déjà abandonné (rien à faire)`);
  for (const e of plan.fehler) console.log(`  ! ${e}`);
  if (plan.fehler.length) refus(`REFUS : ${plan.fehler.length} audit(s) nommé(s) ne se laissent pas abandonner (voir « ! »). Rien n'est écrit.`);
  const erwartet = argOf("erwartet");
  if (!erwartet) refus(`REFUS : --erwartet=<n> est obligatoire (${plan.faelle.length} audit(s) à marquer). Rien n'est écrit.`);
  if (Number(erwartet) !== plan.faelle.length) refus(`REFUS : ${plan.faelle.length} audit(s) à marquer, --erwartet=${erwartet}. Rien n'est écrit.`);
  if (!hatFlag("anwenden")) { console.log(`\n${plan.faelle.length} audit(s) à marquer « abandonné » ; aucune suppression. Rien n'a été écrit (essai à blanc). Ajouter --akteur=<uuid> --anwenden pour appliquer.`); return; }
  if (!plan.faelle.length) { console.log("Rien à marquer."); return; }

  await sichtBeweisen(porte, { freigabe });
  await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") });
  const am = new Date().toISOString();
  const marke = { am, von: akteurId, grund };
  //  Deux audits d'une même cascade (prod : Bruchsal ×2, bca059c4) : la ligne est marquée UNE fois.
  const kIds = [...new Set(plan.faelle.flatMap((f) => f.kaskadenZeilen))];
  const kVorher = [];
  for (const id of kIds) {
    const r = await porte.abfrage(`kaskade:${id}`, KASKADE_ZEILE(id));
    if (r.length !== 1) refus(`REFUS : la ligne kaskaden ${id} ne se relit pas. Rien n'est écrit.`, 1);
    kVorher.push(r[0]);
  }
  //  Les chantiers nommés, COMPTÉS en table (même nom à la casse près : chaque ligne compte).
  const chantiers = chantiersZaehlen(await porte.abfrage("baustellen", R4_ABFRAGEN.baustellen), plan.faelle.flatMap((f) => f.namen));
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r4:${ts}`;
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, modus: "aufgeben", am, welt: weltKurz, grund, von: akteurId, chantiers,
    auditVersion: audit.version, audits: plan.faelle.map((f) => ({ ...f, vorher: audit.v.find((a) => a && a.id === f.id) })),
    kaskaden: kVorher.map((k) => ({ id: k.id, stand: k.stand, rest: jsonOderNull(k.rest), details: jsonOderNull(k.details) })) });
  //  ① l'audit, PAR LA PORTE DE L'APP (kv_zeilen_setzen, avec les droits du
  //  profil --akteur) : la clé est un domaine en lignes (kv_zeilen,
  //  schreib_zeile allumé en prod et au staging) — une écriture directe du
  //  texte laisserait les lignes, que l'app lit, sans la marque. CAS PAR
  //  ENTRÉE (`alt` = l'entrée lue au plan) et contrôle *blob (aucune écriture
  //  à côté de la porte depuis la version lue). Seules les entrées nommées.
  //  06.11 (relecture adverse) : juste avant d'écrire, les cascades nommées
  //  sont relues — table (toute ligne de la kaskade_id, même neuve) ET
  //  journal. Une cascade rouverte depuis le plan : rien n'est marqué.
  const kids = [...new Set(plan.faelle.map((f) => f.kaskade).filter(Boolean))];
  if (kids.length) {
    const offenT = await porte.abfrage("vorher:offen", `select kaskade_id from public.kaskaden where offen and kaskade_id in (${kids.map(lit).join(", ")})`);
    const offenJ = listeLesen(await porte.abfrage("vorher:journal", R4_ABFRAGEN.journal), "journal").v.filter((e) => e && e.offen && kids.includes(e.id));
    if (offenT.length || offenJ.length) refus(`ARRÊT : cascade rouverte depuis le plan (${[...new Set([...offenT.map((x) => x.kaskade_id), ...offenJ.map((e) => e.id)])].join(", ")}). Rien n'est marqué. Photo ${photoKey}.`, 1);
  }
  const zu = new Set(plan.faelle.map((f) => f.id));
  const neu = audit.v.map((a) => (a && zu.has(a.id) ? auditMarkiert(a, marke) : a));
  const aenderungen = [{ teil: "*blob", pruefen: true, basis_v: audit.version },
    ...audit.v.filter((a) => a && zu.has(a.id)).map((a) => ({ teil: "", id: a.id, alt: a, neu: JSON.stringify(auditMarkiert(a, marke)), basis_v: audit.version }))];
  let antwort;
  try {
    const r = await porte.schreiben(`${claimsVon(akteurId)} select public.kv_zeilen_setzen(${lit(AUDIT_KEY)}, ${lit(JSON.stringify(aenderungen))}::jsonb) as r from c`);
    antwort = jsonOderNull(r && r[0] ? r[0].r : null) || {};
  } catch (e) { refus(`ARRÊT : ${AUDIT_KEY} : kv_zeilen_setzen a échoué (${e && e.message ? e.message : e}). Rien n'est marqué. Photo ${photoKey}.`, 1); }
  if (!antwort.ok) refus(`ARRÊT : ${AUDIT_KEY} : kv_zeilen_setzen refuse (${JSON.stringify(antwort)}). Rien n'est marqué. Photo ${photoKey}.`, 1);
  const relu = listeLesen(await porte.abfrage("relu:audit", R4_ABFRAGEN.audit), "audit");
  if (relu.version !== audit.version + 1 || !gleich(relu.v, neu)) refus(`ÉCHEC : ${AUDIT_KEY} ne se relit pas comme écrite (version ${relu.version}, attendue ${audit.version + 1}). Photo ${photoKey}.`, 1);
  for (const id of zu) {
    const z = await porte.abfrage(`relu:zeile:${id}`, `select daten from public.kv_zeilen where schluessel = ${lit(AUDIT_KEY)} and eintrag_id = ${lit(id)}`);
    if (z.length !== 1 || !gleich(jsonOderNull(z[0].daten), neu.find((a) => a && a.id === id))) refus(`ÉCHEC : la ligne kv_zeilen de ${id} ne porte pas la marque. Photo ${photoKey}. ${zurueckBefehl(weltKurz, ts, akteurId)}`, 1);
  }
  const spiegelAn = await spiegelLesen(porte);
  if (spiegelAn) for (const id of zu) {
    const z = await porte.abfrage(`relu:spiegel:${id}`, SPIEGEL_ZEILE(id));
    if (z.length !== 1 || !gleich(jsonOderNull(z[0].daten), neu.find((a) => a && a.id === id))) refus(`ÉCHEC : le miroir rest_kv_eintraege de ${id} ne porte pas la marque. Photo ${photoKey}. ${zurueckBefehl(weltKurz, ts, akteurId)}`, 1);
  }
  console.log(`  · ${AUDIT_KEY} : ${zu.size} audit(s) marqué(s) « abandonné » par kv_zeilen_setzen (version ${relu.version}, texte ET lignes relus)`);
  //  ② les lignes kaskaden : la marque dans details, CAS sur updated_at, fermées seulement.
  for (const k of kVorher) {
    const r = await porte.schreiben(`update public.kaskaden set details = coalesce(details, '{}'::jsonb) || ${lit(JSON.stringify({ aufgegeben: marke }))}::jsonb
      where id = ${lit(k.id)}::uuid and updated_at = ${lit(k.stand)}::timestamptz and not offen returning id::text as id`);
    if (!Array.isArray(r) || r.length !== 1) refus(`ARRÊT : la ligne kaskaden ${k.id} a bougé ou est ouverte (CAS). L'audit EST marqué. Photo ${photoKey}. ${zurueckBefehl(weltKurz, ts, akteurId)}`, 1);
    console.log(`  · kaskaden ${k.id} : marque details.aufgegeben`);
  }
  //  ③ le Verlauf, par la porte de l'app (event_log) ; relu ; sans lui : ÉCHEC.
  await verlaufAnhaengen(porte, akteurId, { id: `r4-aufgeben-${Date.parse(am)}`, ts: am, domaene: "planung", aktion: "baustelle_loeschung_aufgegeben",
    rolle: "Werkzeug · r4-loeschaudit --aufgeben", grund, ref: JSON.stringify({ audits: [...zu], kaskaden: kIds }),
    details: `${zu.size} audit(s) de suppression abandonné(s) : la suppression n'est PAS finie et ne le sera pas ; aucun chantier supprimé ; photo ${photoKey}` },
  { schonGetan: `Les marques SONT posées. Photo ${photoKey}. ${zurueckBefehl(weltKurz, ts, akteurId)}` });
  console.log(`\nFait : ${zu.size} audit(s) abandonné(s). Relecture : ${relecture("r4-loeschaudit.mjs", weltKurz, ts)}`);
}

//  --pruefen : les marques sont là, le reste est celui de la photo, rien n'est supprimé.
async function aufgebenPruefen(porte, ts) {
  const photoKey = `${PHOTO_PREFIX}r4:${ts}`;
  const p = await photoFuerPruefen(porte, photoKey);
  const audit = listeLesen(await porte.abfrage("audit", R4_ABFRAGEN.audit), "audit");
  const baustellen = await porte.abfrage("baustellen", R4_ABFRAGEN.baustellen);
  const jetzt = chantiersZaehlen(baustellen, Object.keys(p.chantiers || {}));
  const spiegelAn = await spiegelLesen(porte);
  const ecarts = [];
  for (const f of p.audits || []) {
    const a = audit.v.filter((x) => x && x.id === f.id);
    if (a.length !== 1) { ecarts.push(`${f.id} : ${a.length} entrée(s) d'audit`); continue; }
    if (!gleich(a[0], auditMarkiert(f.vorher, { am: p.am, von: p.von, grund: p.grund }))) ecarts.push(`${f.id} : l'entrée n'est pas celle d'avant + la marque`);
    const kv = await porte.abfrage(`zeile:${f.id}`, `select daten from public.kv_zeilen where schluessel = ${lit(AUDIT_KEY)} and eintrag_id = ${lit(f.id)}`);
    if (kv.length !== 1) ecarts.push(`${f.id} : aucune ligne kv_zeilen`);
    else if (!gleich(jsonOderNull(kv[0].daten), a[0])) ecarts.push(`${f.id} : la ligne kv_zeilen ne suit pas`);
    if (spiegelAn) {
      const sp = await porte.abfrage(`spiegel:${f.id}`, SPIEGEL_ZEILE(f.id));
      if (sp.length !== 1) ecarts.push(`${f.id} : aucune ligne du miroir rest_kv_eintraege`);
      else if (!gleich(jsonOderNull(sp[0].daten), a[0])) ecarts.push(`${f.id} : le miroir rest_kv_eintraege ne suit pas`);
    }
  }
  for (const [n, vor] of Object.entries(p.chantiers || {})) if ((jetzt[n] || 0) < vor) ecarts.push(`chantier « ${n} » : ${vor} ligne(s) en table à l'abandon, ${jetzt[n] || 0} maintenant`);
  for (const k of p.kaskaden || []) {
    const r = await porte.abfrage(`kaskade:${k.id}`, KASKADE_ZEILE(k.id));
    if (r.length !== 1) { ecarts.push(`kaskaden ${k.id} : absente`); continue; }
    if (!gleich(jsonOderNull(r[0].rest), k.rest)) ecarts.push(`kaskaden ${k.id} : une colonne hors details a bougé`);
    const d = jsonOderNull(r[0].details) || {};
    if (!gleich(d, { ...(k.details || {}), aufgegeben: { am: p.am, von: p.von, grund: p.grund } })) ecarts.push(`kaskaden ${k.id} : details n'est pas celui d'avant + la marque`);
  }
  console.log(`PRÜFUNG ${photoKey} (abandon) : ${ecarts.length} écart(s) (${(p.audits || []).length} audit(s), ${(p.kaskaden || []).length} ligne(s) kaskaden)`);
  for (const e of ecarts) console.log(`  ✗ ${e}`);
  if (ecarts.length) refus("", 1);
}

//  LE RETOUR (--zurueck=<ts>) : les marques de CETTE photo retirées. Une
//  entrée d'audit qui porte encore exactement la marque reprend sa forme
//  d'avant (porte de l'app, CAS par entrée) ; une ligne kaskaden dont
//  details porte encore exactement la marque reprend son details d'avant
//  (CAS sur updated_at). Ce qui a bougé depuis n'est PAS touché, et c'est dit.
async function aufgebenZurueck({ porte, ts, hatFlag, freigabe, weltKurz, akteurId }) {
  const photoKey = `${PHOTO_PREFIX}r4:${ts}`;
  const p = await photoFuerPruefen(porte, photoKey);
  await sichtBeweisen(porte, { freigabe });
  await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") });
  const marke = { am: p.am, von: p.von, grund: p.grund };
  const audit = listeLesen(await porte.abfrage("audit", R4_ABFRAGEN.audit), "audit");
  const zurueckA = [], fremd = [];
  for (const f of p.audits || []) {
    const a = audit.v.filter((x) => x && x.id === f.id);
    if (a.length === 1 && gleich(a[0], auditMarkiert(f.vorher, marke))) zurueckA.push({ jetzt: a[0], vorher: f.vorher });
    else if (a.length === 1 && gleich(a[0], f.vorher)) continue;
    else fremd.push(`audit ${f.id}`);
  }
  if (zurueckA.length) {
    const aenderungen = [{ teil: "*blob", pruefen: true, basis_v: audit.version },
      ...zurueckA.map((x) => ({ teil: "", id: x.vorher.id, alt: x.jetzt, neu: JSON.stringify(x.vorher), basis_v: audit.version }))];
    const r = await porte.schreiben(`${claimsVon(akteurId)} select public.kv_zeilen_setzen(${lit(AUDIT_KEY)}, ${lit(JSON.stringify(aenderungen))}::jsonb) as r from c`);
    const e = jsonOderNull(r && r[0] ? r[0].r : null) || {};
    if (!e.ok) refus(`ARRÊT : kv_zeilen_setzen refuse le retour (${JSON.stringify(e)}). Rien n'est retiré.`, 1);
    console.log(`  · ${AUDIT_KEY} : ${zurueckA.length} audit(s) reprennent leur forme d'avant`);
  }
  for (const k of p.kaskaden || []) {
    const r = await porte.abfrage(`kaskade:${k.id}`, KASKADE_ZEILE(k.id));
    const d = r.length === 1 ? jsonOderNull(r[0].details) || {} : null;
    if (!d || !gleich(d, { ...(k.details || {}), aufgegeben: marke })) { if (!(d && gleich(d, k.details || {}))) fremd.push(`kaskaden ${k.id}`); continue; }
    const w = await porte.schreiben(`update public.kaskaden set details = ${k.details ? `${lit(JSON.stringify(k.details))}::jsonb` : "null"}
      where id = ${lit(k.id)}::uuid and updated_at = ${lit(r[0].stand)}::timestamptz returning id::text as id`);
    if (!Array.isArray(w) || w.length !== 1) fremd.push(`kaskaden ${k.id} (CAS)`);
    else console.log(`  · kaskaden ${k.id} : marque retirée`);
  }
  await verlaufAnhaengen(porte, akteurId, { id: `r4-zurueck-${Date.parse(p.am)}`, ts: new Date().toISOString(), domaene: "planung", aktion: "baustelle_loeschung_aufgegeben_zurueck",
    rolle: "Werkzeug · r4-loeschaudit --zurueck", grund: `retour de l'abandon (photo ${photoKey})`, ref: JSON.stringify({ photo: photoKey }),
    details: `marques de la photo ${photoKey} retirées${fremd.length ? ` ; NON touchés (ont bougé depuis) : ${fremd.join(", ")}` : ""}` });
  console.log(`\nRetour fait (photo ${photoKey}).${fremd.length ? ` NON touchés, ils ont bougé depuis : ${fremd.join(", ")}.` : ""}`);
  if (fremd.length) refus("", 1);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r4, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
