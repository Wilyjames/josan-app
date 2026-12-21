// ============================================================
//  11.12.2026 · M3 — ORDRE DE LA PROPRIÉTAIRE : LE VERSAND DES LN PAR E-MAIL
//  (OF-2, clé ln:mail_ms_1203) EN MODE TEST POUR LES 4 CHANTIERS OFFENBACH.
//
//  CE QUE FAIT L'OUTIL, PAR LA PORTE DE L'ÉCRAN « LN-Versand (E-Mail) »
//  (src/modules/projekte/lnVersand/lnVersandDaten.js) : il n'existe AUCUNE RPC
//  pour ces réglages ; l'écran écrit les tables sous RLS (rôle authenticated,
//  policies `*_anlegen` / `*_aendern` de 20261203001200 : Leitung
//  hat_recht('sonder.vollzugriff') ET clé ln:mail_ms_1203 = « an » ; grants
//  par colonne). L'outil fait EXACTEMENT ces gestes, sous le rôle
//  authenticated et les claims du profil nommé (--akteur), dans UN bloc DO :
//    ① absenderAnlegen      insert ln_mail_absender (adresse)        — si absente
//       absenderAendern     update ln_mail_absender set aktiv = true — si désactivée
//       (le Testmail n'est PAS écrit ici : seule la fonction de bord pose
//        testmail_status, par ln_mail_testmail_ergebnis, service_role)
//    ② einstellungenSpeichern(projekt_key, { aktiv: true, an: [...], zustaendig: absender })
//       = upsert ln_mail_einstellungen on conflict (projekt_key), pour les 4
//       projets (projekt_key = id de state:projekte, « offenbach-g0115130xx »).
//       `zustaendig` = l'adresse d'envoi : sans elle, le tic (cron, sans « ich »)
//       ne trouve aucun Absender (absenderWaehlen → kein_absender).
//       Betreff / Text / Zeitplan / CC / BCC / Vertretung : NON touchés (vides =
//       le défaut global '*' puis STANDARD_BETREFF / STANDARD_TEXT, plan global).
//  La ligne globale '*' n'est JAMAIS écrite (lue pour information seulement).
//  Une ligne projet qui porte déjà D'AUTRES destinataires ou un AUTRE
//  « zuständig » ARRÊTE ce projet (on n'écrase pas la saisie de la Leitung).
//  Le déclencheur trg_ln_mail_*_protokoll écrit l'historique (qui, quand,
//  avant, après) dans ln_mail_einstellungen_verlauf, comme pour l'écran.
//
//  AUCUNE ADRESSE DANS LE DÉPÔT : les adresses sont des ARGUMENTS
//  (--absender=, --an=), jamais des constantes ; la trace au Verlauf n'en
//  porte aucune (des nombres seulement). Elles vivent dans la sauvegarde
//  fichier (hors dépôt) et dans la photo en base.
//
//  PATRON DE SÛRETÉ (celui de _daten.mjs) : deux temps ; sans --anwenden
//  rien n'est écrit, et avec --akteur le plan est ÉPROUVÉ dans une
//  transaction ANNULÉE (la porte RLS juge, rien ne reste) ; --akteur=<uuid>
//  (profil actif, non test, Leitung) obligatoire pour écrire ; sauvegarde
//  fichier écrite puis relue ; photo `backup:ln-mail-test-setup:<ts>` insérée
//  puis relue ; CAS : chaque ligne doit être, au moment d'écrire, celle qui a
//  été lue (to_jsonb identique), sinon tout est annulé ; trace au Verlauf
//  éprouvée à blanc avant, écrite et relue après ; retour par
//  --wiederherstellen=<ts>.
//  RETOUR : il n'existe ni droit ni policy DELETE pour l'écran ; une ligne
//  qui n'existait pas avant est donc NEUTRALISÉE par la même porte
//  (einstellungen : aktiv false, an {}, zustaendig null = l'état d'une ligne
//  absente pour l'écran et pour la fonction de bord ; absender : aktiv false =
//  « Deaktivieren »), une ligne qui existait reprend ses valeurs d'avant.
//
//  USAGE
//    node scripts/daten/ln-mail-test-setup.mjs --welt=staging --absender=<adresse> --an=<adresse>[,<adresse>] [--akteur=<uuid>]
//    node scripts/daten/ln-mail-test-setup.mjs --welt=prod --absender=<adresse> --an=<adresse> --akteur=<uuid> --anwenden
//    node scripts/daten/ln-mail-test-setup.mjs --welt=prod --wiederherstellen=<ts> [--akteur=<uuid> --anwenden]
//  Codes : 0 plan imprimé / écrit / rien à faire ; 1 le monde a bougé ou une
//  écriture a échoué ; 2 arguments, accès, clé ou données en cause, rien n'est touché.
// ============================================================
import { pathToFileURL } from "node:url";
import { eingangPruefen, porteOeffnen, akteurPruefen, kvLesen, sicherungSchreiben, photoSchreiben, photoLesen,
  spurBauen, spurProbe, spurSchreiben, laufen, refus, zeitstempel, lit } from "./_daten.mjs";
import { PROJEKTE, projektId, titelVon } from "./offenbach-projekte-anlegen.mjs";
import { adressenLesen, emailGueltig } from "../../src/modules/projekte/lnVersand/lnMailRegeln.js";

export const WERKZEUG = "ln-mail-test-setup";
export const PHOTO_PREFIX = `backup:${WERKZEUG}:`;
const KEY = "state:projekte";
const BUERO = "infrago_buero";
const SCHALTER = "ln:mail_ms_1203";
const MARKE = "$lnm$";
/** Les champs de l'écran que l'outil compare (une ligne absente vaut ces défauts : lnVersandSchirm `einst.von`). */
const EINST_FELDER = ["aktiv", "zustaendig", "vertretung", "an", "cc", "bcc", "betreff", "text", "plan"];
const EINST_LEER = Object.freeze({ aktiv: false, zustaendig: null, vertretung: null, an: [], cc: [], bcc: [], betreff: null, text: null, plan: {} });
const ABS_FELDER = ["adresse", "aktiv", "abwesend", "konto"];

const auswahl = (o, felder) => Object.fromEntries(felder.map((f) => [f, o == null ? null : (o[f] ?? null)]));
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const arr = (x) => (Array.isArray(x) ? x : []);

/** PUR : le plan contre ce qu'il y a.
 *  projekte : la liste state:projekte ; absender : la ligne (to_jsonb) ou null ; einst : Map projekt_key → ligne.
 *  → { absender: { art: "anlegen"|"aktivieren"|"schon", vorher }, einst: [{ pnr, key, art, vorher, ziel, felder }], schon: [...], stop: [text] } */
export function testPlan({ projekte, absender, einst, absenderAdresse, an }) {
  const stop = [];
  const ab = !absender ? { art: "anlegen", vorher: null }
    : absender.aktiv !== true ? { art: "aktivieren", vorher: absender } : { art: "schon", vorher: absender };
  const liste = arr(projekte).filter((x) => x && typeof x === "object");
  const zeilen = [];
  for (const p of PROJEKTE) {
    const key = projektId(p.pnr);
    const treffer = liste.filter((x) => x.id === key);
    if (treffer.length !== 1) { stop.push(`${p.pnr} (${key}) : ${treffer.length ? `${treffer.length} projets portent cet id` : "projet absent de state:projekte"} — non touché`); continue; }
    const pr = treffer[0];
    if (pr.ln_modus !== BUERO) { stop.push(`${p.pnr} (${key}) : ln_modus ${JSON.stringify(pr.ln_modus ?? null)} — la fonction de bord n'envoie que pour les projets Büro ; non touché`); continue; }
    if (pr.archiviert || pr.geloescht) { stop.push(`${p.pnr} (${key}) : projet archivé / supprimé — la fonction de bord l'ignore ; non touché`); continue; }
    const vorher = einst.get(key) || null;
    const ist = { ...EINST_LEER, ...(vorher ? auswahl(vorher, EINST_FELDER) : {}) };
    const istAn = arr(ist.an);
    if (istAn.length && !gleich([...istAn].sort(), [...an].sort())) { stop.push(`${p.pnr} (${key}) : d'autres destinataires sont déjà saisis (${istAn.length} adresse(s)) — projet NON touché (à vider dans l'écran d'abord)`); continue; }
    if (ist.zustaendig && ist.zustaendig !== absenderAdresse) { stop.push(`${p.pnr} (${key}) : un autre « zuständig » est déjà saisi — projet NON touché`); continue; }
    const ziel = { ...ist, aktiv: true, an: istAn.length ? istAn : [...an], zustaendig: absenderAdresse };
    const felder = ["aktiv", "an", "zustaendig"].filter((f) => !gleich(ist[f], ziel[f]));
    zeilen.push({ pnr: p.pnr, titel: pr.titel || titelVon(p), key, art: !vorher ? "anlegen" : felder.length ? "aendern" : "schon", vorher, ist, ziel, felder });
  }
  return { absender: ab, einst: zeilen.filter((z) => z.art !== "schon"), schon: zeilen.filter((z) => z.art === "schon"), stop };
}

// ---------- le bloc DO : sous le rôle authenticated et les claims du profil (= l'écran) ----------
function blockSql(akteur, teile, { probe = false } = {}) {
  const body = `declare n int;
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(akteur), role: "authenticated" }))}, true);
  ${teile.join("\n  ")}
  ${probe ? "raise exception 'LNM_PROBE_OK';" : ""}
end`;
  if (body.includes(MARKE)) throw new Error("une valeur contient le délimiteur du bloc");
  return `do ${MARKE}\n${body}\n${MARKE}`;
}
const textArr = (a) => `array[${arr(a).map((x) => lit(x)).join(", ")}]::text[]`;
const casAbs = (adresse, vorher) => `if (select to_jsonb(a) from public.ln_mail_absender a where a.adresse = ${lit(adresse)}) is distinct from ${vorher ? `${lit(JSON.stringify(vorher))}::jsonb` : "null::jsonb"} then
    raise exception 'LNM_REFUS absender : la ligne a bougé depuis la lecture (ou n''est pas lisible par ce profil)';
  end if;`;
const casEinst = (key, vorher) => `if (select to_jsonb(e) from public.ln_mail_einstellungen e where e.projekt_key = ${lit(key)}) is distinct from ${vorher ? `${lit(JSON.stringify(vorher))}::jsonb` : "null::jsonb"} then
    raise exception 'LNM_REFUS % : la ligne a bougé depuis la lecture (ou n''est pas lisible par ce profil)', ${lit(key)};
  end if;`;
const updEinst = (key, w) => `update public.ln_mail_einstellungen set aktiv = ${w.aktiv ? "true" : "false"}, an = ${textArr(w.an)}, zustaendig = ${w.zustaendig ? lit(w.zustaendig) : "null"} where projekt_key = ${lit(key)};
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'LNM_REFUS % : la porte (RLS) n''a pas écrit la ligne', ${lit(key)}; end if;`;
const updAbs = (adresse, aktiv) => `update public.ln_mail_absender set aktiv = ${aktiv ? "true" : "false"} where adresse = ${lit(adresse)};
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'LNM_REFUS absender : la porte (RLS) n''a pas écrit la ligne'; end if;`;

/** Les gestes de l'écran, pour le plan (CAS d'abord, toutes les lignes, puis les écritures). */
export function schreibTeile(plan, absenderAdresse) {
  const t = [casAbs(absenderAdresse, plan.absender.vorher), ...plan.einst.map((z) => casEinst(z.key, z.vorher))];
  if (plan.absender.art === "anlegen") t.push(`insert into public.ln_mail_absender (adresse) values (${lit(absenderAdresse)});`);
  if (plan.absender.art === "aktivieren") t.push(updAbs(absenderAdresse, true));
  for (const z of plan.einst) {
    t.push(`insert into public.ln_mail_einstellungen as e (projekt_key, aktiv, an, zustaendig) values (${lit(z.key)}, true, ${textArr(z.ziel.an)}, ${lit(absenderAdresse)})
    on conflict (projekt_key) do update set aktiv = excluded.aktiv, an = excluded.an, zustaendig = excluded.zustaendig;`);
  }
  return t;
}

async function ausfuehren(p, q, { probe = false } = {}) {
  try { await p.schreiben(q); }
  catch (e) {
    const m = String(e && e.message ? e.message : e);
    if (probe && m.includes("LNM_PROBE_OK")) return { ok: true };
    if (probe) return { ok: false, fehler: m.slice(0, 600) };
    refus(`REFUS du serveur — la transaction entière est annulée, RIEN n'est écrit : ${m.slice(0, 600)}`, 1);
  }
  if (probe) return { ok: false, fehler: "l'essai à blanc s'est terminé sans son exception d'annulation" };
  return { ok: true };
}

// ---------- lectures ----------
async function weltLesen(p, absenderAdresse, keys) {
  const t = await p.lesen("select to_regclass('public.ln_mail_einstellungen') is not null as einst, to_regclass('public.ln_mail_absender') is not null as abs");
  if (!t[0] || t[0].einst !== true || t[0].abs !== true) refus("REFUS : les tables d'OF-2 (20261203001200_ln_mail.sql) ne sont pas dans ce monde. Rien n'est touché.");
  const an = await p.lesen("select public.ln_mail_an() as an");
  const abs = absenderAdresse ? await p.lesen(`select to_jsonb(a) as r from public.ln_mail_absender a where a.adresse = ${lit(absenderAdresse)}`) : [];
  const ein = keys.length ? await p.lesen(`select e.projekt_key as k, to_jsonb(e) as r from public.ln_mail_einstellungen e where e.projekt_key in (${keys.map((k) => lit(k)).join(", ")})`) : [];
  const glob = await p.lesen("select to_jsonb(e) as r from public.ln_mail_einstellungen e where e.projekt_key = '*'");
  const uhr = await p.lesen("select edge_url is not null as url, letzter_grund, letzter_aufruf from public.ln_mail_uhr where id = 1");
  const vault = await p.lesen("select case when to_regclass('vault.secrets') is null then null else true end as da");
  let schluessel = null;
  if (vault[0] && vault[0].da === true) schluessel = (await p.lesen("select count(*)::int as n from vault.secrets where name = 'ln_mail_schluessel'"))[0].n > 0;
  const json = (x) => (typeof x === "string" ? JSON.parse(x) : x);
  return { an: !!(an[0] && an[0].an === true), absender: abs[0] ? json(abs[0].r) : null,
    einst: new Map(ein.map((r) => [r.k, json(r.r)])), global: glob[0] ? json(glob[0].r) : null,
    uhr: uhr[0] || null, schluessel };
}

function umfeldZeigen(w) {
  console.log(`  clé ${SCHALTER} : ${w.an ? "AN" : "AUS"}${w.an ? "" : " — la porte (RLS) refuse toute écriture des réglages, et la fonction de bord répond « aus » (Testmail compris)"}`);
  if (w.global) console.log(`  ligne globale '*' (NON touchée) : aktiv ${w.global.aktiv}, ${arr(w.global.an).length} destinataire(s) To, zuständig ${w.global.zustaendig ? "posé" : "vide"}, plan ${JSON.stringify(w.global.plan || {})}`);
  else console.log("  ligne globale '*' : absente");
  if (w.uhr) console.log(`  tic (ln_mail_uhr) : edge_url ${w.uhr.url ? "posée" : "VIDE (le tic ne part pas : url_fehlt)"}, dernier grund ${JSON.stringify(w.uhr.letzter_grund)}, dernier appel ${w.uhr.letzter_aufruf || "jamais"}`);
  console.log(`  secret Vault « ln_mail_schluessel » : ${w.schluessel == null ? "Vault absent de ce monde" : w.schluessel ? "présent" : "ABSENT (le tic s'arrête : schluessel_fehlt)"}`);
  console.log("  secrets de la fonction de bord MS_TENANT_ID / MS_CLIENT_ID / MS_CLIENT_SECRET : illisibles depuis la base (réponse « nicht_eingerichtet » du Testmail s'ils manquent)");
}

// ---------- retour ----------
async function wiederherstellen(p, e) {
  const photoKey = `${PHOTO_PREFIX}${e.zurueck}`;
  const photo = await photoLesen(p, photoKey);
  if (photo.werkzeug !== WERKZEUG || !photo.absender || !Array.isArray(photo.einst)) refus(`REFUS : ${photoKey} n'est pas une photo de ${WERKZEUG}.`);
  const adresse = photo.absender.adresse;
  const w = await weltLesen(p, adresse, photo.einst.map((z) => z.key));
  console.log(`\nRETOUR depuis ${photoKey} (monde « ${e.weltKurz} ») :`);
  umfeldZeigen(w);
  const geaendert = [], teile = [], zeilen = [];
  // Absender : il revient à son « aktiv » d'avant ; absent avant → désactivé (aucune porte DELETE).
  if (photo.absender.art !== "schon") {
    const soll = photo.absender.vorher ? photo.absender.vorher.aktiv === true : false;
    const ist = w.absender;
    if (!ist) geaendert.push("absender (absent)");
    else if (ist.aktiv === soll) { /* déjà */ }
    else if (ist.aktiv !== true) geaendert.push("absender (désactivé depuis)");
    else { teile.push(casAbs(adresse, ist), updAbs(adresse, soll)); zeilen.push(`  ↶ Absender : aktiv true → ${soll}${photo.absender.vorher ? "" : " (n'existait pas : désactivé, aucune porte de suppression)"}`); }
  }
  for (const z of photo.einst) {
    const istRoh = w.einst.get(z.key) || null;
    const ist = { ...EINST_LEER, ...(istRoh ? auswahl(istRoh, EINST_FELDER) : {}) };
    const zurueck = { ...ist, ...auswahl(z.vorher ? { ...EINST_LEER, ...auswahl(z.vorher, EINST_FELDER) } : EINST_LEER, ["aktiv", "an", "zustaendig"]) };
    if (gleich(ist, zurueck)) continue;
    if (!gleich(ist, z.ziel)) { geaendert.push(z.key); continue; }
    teile.push(casEinst(z.key, istRoh), updEinst(z.key, zurueck));
    zeilen.push(`  ↶ ${z.pnr} (${z.key}) : aktiv ${ist.aktiv} → ${zurueck.aktiv}, ${ist.an.length} → ${zurueck.an.length} destinataire(s), zuständig ${ist.zustaendig ? "posé" : "vide"} → ${zurueck.zustaendig ? "posé" : "vide"}${z.vorher ? "" : " (n'existait pas : neutralisée, aucune porte de suppression)"}`);
  }
  for (const l of zeilen) console.log(l);
  for (const g of geaendert) console.log(`  ! ${g} a changé depuis l'écriture : l'outil ne le remet pas`);
  if (geaendert.length) refus("REFUS : un réglage a été modifié depuis (Leitung ?) ; le retour écraserait ce travail. Rien n'est écrit.");
  if (!teile.length) refus("Rien à remettre : le monde est déjà à la photo.", 0);
  if (!w.an) refus(`REFUS : la clé ${SCHALTER} est AUS ; la porte (RLS) refuserait. Rien n'est écrit.`);
  if (!e.anwenden) {
    if (e.akteur) { await akteurPruefen(p, e.akteur); const r = await ausfuehren(p, blockSql(e.akteur, teile, { probe: true }), { probe: true }); console.log(r.ok ? "  essai à blanc du retour (transaction annulée) : la porte l'accepte" : `  essai à blanc du retour : REFUSÉ — ${r.fehler}`); }
    refus("\nRien n'a été écrit. Ajouter --akteur=<uuid> --anwenden pour appliquer le retour.", 0);
  }
  const akteur = await akteurPruefen(p, e.akteur);
  const spur = spurBauen({ werkzeug: WERKZEUG, domaene: "projekte", aktion: "ln_mail_einstellungen_zurueck",
    ref: { photo: photoKey, projekte: photo.einst.map((z) => z.key) },
    details: `Retour de ${WERKZEUG} : réglages LN-Versand de ${zeilen.length} ligne(s) remis à la photo`, grund: "Retour à la photo (--wiederherstellen)" });
  await spurProbe(p, akteur, spur);
  await ausfuehren(p, blockSql(akteur, teile));
  const n = await weltLesen(p, adresse, photo.einst.map((z) => z.key));
  const falsch = photo.einst.filter((z) => { const x = { ...EINST_LEER, ...auswahl(n.einst.get(z.key) || {}, EINST_FELDER) }; const v = z.vorher ? { ...EINST_LEER, ...auswahl(z.vorher, EINST_FELDER) } : EINST_LEER; return !gleich(auswahl(x, ["aktiv", "an", "zustaendig"]), auswahl(v, ["aktiv", "an", "zustaendig"])); });
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} ligne(s) pas à la photo après le retour.`, 1);
  console.log("  · réglages remis par la porte de l'écran (relus)");
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts: e.zurueck, werkzeug: WERKZEUG, photoKey });
  if (f) refus(`ÉCHEC : le retour EST fait, mais sa trace au Verlauf manque (${f}).`, 1);
  console.log("Retour fait.");
}

// ---------- l'outil ----------
export async function main(argv, { sql = null, jetzt = () => new Date() } = {}) {
  const e = eingangPruefen(argv);
  const p = porteOeffnen(e.welt, sql);
  if (e.zurueck) return wiederherstellen(p, e);
  const absenderAdresse = String(e.argOf("absender") || "").trim().toLowerCase();
  if (!emailGueltig(absenderAdresse)) refus("REFUS : --absender=<adresse> (la boîte d'envoi) est obligatoire et doit être une adresse valable. Rien n'est touché.");
  const an = adressenLesen(e.argOf("an"));
  if (!an.ok || !an.liste.length) refus(`REFUS : --an=<adresse>[,<adresse>] est obligatoire et valable${an.falsch.length ? ` (${an.falsch.length} invalide(s))` : ""}. Rien n'est touché.`);
  const ts = zeitstempel();
  const jetztIso = jetzt().toISOString();
  const kv = await kvLesen(p, KEY);
  if (!kv || !Array.isArray(kv.value)) refus(`REFUS : ${KEY} absent ou illisible — les projets n'existent pas. Rien n'est touché.`);
  const w = await weltLesen(p, absenderAdresse, PROJEKTE.map((x) => projektId(x.pnr)));
  const plan = testPlan({ projekte: kv.value, absender: w.absender, einst: w.einst, absenderAdresse, an: an.liste });

  console.log(`\nMONDE « ${e.weltKurz} » — LN-Versand TEST des 4 projets Offenbach (porte de l'écran LN-Versand)`);
  umfeldZeigen(w);
  const a = plan.absender;
  console.log(`  Absender (boîte d'envoi) : ${a.art === "anlegen" ? "+ à créer (aktiv, Testmail « ungeprueft » jusqu'au Testmail)" : a.art === "aktivieren" ? "~ existe, DÉSACTIVÉE → réactivée" : "= existe et active"}${a.vorher ? ` · Testmail ${a.vorher.testmail_status}${a.vorher.testmail_fehler ? ` (${a.vorher.testmail_fehler})` : ""}${a.vorher.abwesend ? " · ABWESEND (ne part pas)" : ""}` : ""}`);
  for (const z of plan.einst) console.log(`  ${z.art === "anlegen" ? "+" : "~"} ${z.pnr} « ${z.titel} » (${z.key}) : ${z.art === "anlegen" ? "ligne à créer" : `change ${z.felder.join(", ")}`} → aktiv true, ${z.ziel.an.length} destinataire(s) To, zuständig = la boîte d'envoi ; CC/BCC/Betreff/Text/Zeitplan inchangés (vides = défaut global)`);
  for (const z of plan.schon) console.log(`  = ${z.pnr} (${z.key}) : déjà réglé (aktiv, destinataires, zuständig)`);
  for (const s of plan.stop) console.log(`  ! STOP ${s}`);
  const zuTun = plan.einst.length + (a.art === "schon" ? 0 : 1);
  if (!zuTun) refus(plan.stop.length ? "\nREFUS : rien d'écrivable (projets arrêtés ci-dessus). Aucune écriture." : "\nRien à faire : la boîte d'envoi et les 4 projets sont déjà réglés. Aucune écriture.", plan.stop.length ? 2 : 0);
  if (!w.an) refus(`\nREFUS : la clé ${SCHALTER} est AUS ; l'écran ne peut pas écrire ces réglages et la porte (RLS) refuserait. Allumer la clé d'abord (geste de la coordination). Rien n'est écrit.`);
  const teile = schreibTeile(plan, absenderAdresse);
  if (!e.anwenden) {
    if (e.akteur) {
      await akteurPruefen(p, e.akteur);
      const r = await ausfuehren(p, blockSql(e.akteur, teile, { probe: true }), { probe: true });
      console.log(r.ok ? "  essai à blanc (transaction ANNULÉE) : la porte de l'écran accepte chaque geste" : `  essai à blanc (transaction annulée) : REFUSÉ — ${r.fehler}`);
      if (!r.ok) refus("\nRien n'a été écrit. La porte refuserait (voir ci-dessus).", 2);
    } else console.log("  (ajouter --akteur=<uuid> pour éprouver le plan dans une transaction annulée)");
    refus(`\nRien n'a été écrit (${zuTun} geste(s)${plan.stop.length ? `, ${plan.stop.length} projet(s) arrêté(s)` : ""}). Ajouter --akteur=<uuid> --anwenden pour appliquer.`, 0);
  }

  const akteur = await akteurPruefen(p, e.akteur);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const spur = spurBauen({ werkzeug: WERKZEUG, domaene: "projekte", aktion: "ln_mail_einstellungen_gesetzt",
    ref: { photo: photoKey, projekte: plan.einst.map((z) => z.key), absender: a.art, empfaenger: an.liste.length },
    details: `LN-Versand TEST : ${a.art === "anlegen" ? "1 Absender angelegt" : a.art === "aktivieren" ? "1 Absender aktiviert" : "Absender unverändert"} ; ${plan.einst.length} Projekt(e) aktiv mit ${an.liste.length} Empfänger(n) ; photo ${photoKey}`,
    grund: "Ordre de la propriétaire : LN-Versand des 4 chantiers Offenbach en test" });
  await spurProbe(p, akteur, spur);
  const datei = sicherungSchreiben(`LN-MAIL-TEST-SAUVEGARDE-${e.weltKurz}-${ts}.json`, { am: jetztIso, welt: e.weltKurz,
    absender: w.absender, einst: Object.fromEntries(w.einst), global: w.global });
  console.log(`  sauvegarde fichier : ${datei}`);
  await photoSchreiben(p, photoKey, { am: jetztIso, welt: e.weltKurz, werkzeug: WERKZEUG,
    absender: { adresse: absenderAdresse, art: a.art, vorher: a.vorher ? auswahl(a.vorher, ABS_FELDER) : null },
    einst: plan.einst.map((z) => ({ pnr: z.pnr, key: z.key, vorher: z.vorher ? auswahl(z.vorher, EINST_FELDER) : null, ziel: z.ziel })) });
  await ausfuehren(p, blockSql(akteur, teile));

  const n = await weltLesen(p, absenderAdresse, plan.einst.map((z) => z.key));
  const falsch = plan.einst.filter((z) => { const x = n.einst.get(z.key); return !x || !gleich({ ...EINST_LEER, ...auswahl(x, EINST_FELDER) }, z.ziel); });
  if (!n.absender || n.absender.aktiv !== true) falsch.push({ key: "absender" });
  if (falsch.length) refus(`ÉCHEC : ${falsch.length} ligne(s) pas comme voulu à la relecture (${falsch.map((x) => x.key).join(", ")}).`, 1);
  console.log(`  · Absender + ${plan.einst.length} réglage(s) projet écrits par la porte de l'écran (RLS, relus) ; Testmail : ${n.absender.testmail_status}`);
  const f = await spurSchreiben(p, akteur, spur, { weltKurz: e.weltKurz, ts, werkzeug: WERKZEUG, photoKey });
  console.log(`\nFait. Retour possible : node scripts/daten/${WERKZEUG}.mjs --welt=${e.weltKurz} --wiederherstellen=${ts} --akteur=${akteur} --anwenden`);
  if (n.absender.testmail_status !== "ok") console.log("PROCHAIN GESTE : « Testmail senden » sur la boîte d'envoi (écran Projekte › LN-Versand › Absender). Tant qu'il n'est pas « Testmail OK », aucun LN ne part (kein_absender).");
  if (f) refus(`ÉCHEC : les réglages SONT écrits, mais la trace au Verlauf manque (${f}).`, 1);
  if (plan.stop.length) refus(`ATTENTION : ${plan.stop.length} projet(s) arrêté(s), voir plus haut.`, 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await laufen(main, process.argv.slice(2)));
}
