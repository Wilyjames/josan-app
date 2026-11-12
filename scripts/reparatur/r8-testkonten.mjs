// ============================================================
//  R8 — ARCHIVER LES COMPTES TEST DE LA PROD (@josan-test.invalid).
//  JAMAIS DE DELETE : le geste « désactiver » de l'app (admin-accounts,
//  setActive : profiles.aktiv = false, trace « zugang_deaktiviert »).
//  Réversible : --zurueck=<ts> réactive les SEULS comptes de la photo <ts>.
//  Décision : src/lib/reparatur/r8Testkonten.js. Cadre : ./_rahmen.mjs.
//  Les comptes communs master et chefin n'y entrent jamais (geste de le propriétaire).
//
//  USAGE
//    node scripts/reparatur/r8-testkonten.mjs --abfragen
//    node scripts/reparatur/r8-testkonten.mjs --zaehlen            (la requête de comptage seule, lecture)
//    node scripts/reparatur/r8-testkonten.mjs --welt=prod --erwartet=N --lesen-aus=<f.json>   (essai à blanc)
//    node scripts/reparatur/r8-testkonten.mjs --welt=prod --erwartet=N                       (plan, lecture)
//    node scripts/reparatur/r8-testkonten.mjs --welt=prod --erwartet=N --anwenden --akteur=<uuid>   (VERROUILLÉ)
//    node scripts/reparatur/r8-testkonten.mjs --welt=prod --pruefen=<ts>
//    node scripts/reparatur/r8-testkonten.mjs --welt=prod --zurueck=<ts> --akteur=<uuid>             (VERROUILLÉ)
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, verlaufProbe, verlaufAnhaengen, laufen, refus, lit, zeitstempel, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { r8Plan, r8Pruefen, r8Eintrag, istTestMail, GEMEINSAME_ROLLEN } from "../../src/lib/reparatur/r8Testkonten.js";

const WERKZEUG = "r8-testkonten";
const TEST = "lower(btrim(coalesce(p.email, ''))) like '%@josan-test.invalid'";
//  coalesce : un drole NULL (compte MA) rendait toute la garde NULL, et « not NULL » excluait le compte en silence.
const GEMEINSAM = `(coalesce(p.drole, '') in (${GEMEINSAME_ROLLEN.map(lit).join(", ")}) or coalesce(p.droles, '{}') && array[${GEMEINSAME_ROLLEN.map(lit).join(", ")}]::text[])`;
//  Le lien profil → fiche, à l'identique de s2_profile_austritt_abgleichen (20261103180310).
const LIEN = `(p.mitarbeiter_uuid = m.id or (p.mitarbeiter_uuid is null and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
        and (btrim(p.mitarbeiter_id) = m.source_key or 'ma:' || btrim(p.mitarbeiter_id) = m.source_key or btrim(p.mitarbeiter_id) = m.id::text)))`;

/** Les lectures, toutes nommées et statiques. `zaehlen` ne rend QUE des nombres. */
export const R8_ABFRAGEN = {
  zaehlen: `select count(*) filter (where ${TEST} and p.aktiv is distinct from false) as test_aktiv,
       count(*) filter (where ${TEST} and p.aktiv = false) as test_inaktiv,
       count(*) filter (where ${TEST} and p.aktiv is distinct from false and ${GEMEINSAM}) as test_gemeinsam_aktiv,
       count(*) filter (where ${TEST} and p.aktiv is distinct from false and exists (select 1 from public.mitarbeiter m where m.deleted_at is null and ${LIEN})) as test_mit_fiche_aktiv,
       count(*) filter (where not ${TEST} and p.aktiv is distinct from false) as echte_aktiv
  from public.profiles p`,
  //  Relecture R8 (m-4) : un NOMBRE ne voit pas un échange (un réel désactivé, un autre réactivé).
  //  L'empreinte de la liste des ids réels actifs le voit ; elle ne rend qu'un md5.
  echte: `select md5(coalesce(string_agg(p.id::text, ',' order by p.id), '')) as sig from public.profiles p where not ${TEST} and p.aktiv is distinct from false`,
  konten: `select p.id::text as id, p.email, p.aktiv, p.role, p.drole, p.droles from public.profiles p where ${TEST} order by p.email, p.id`,
  bindungen: `select distinct p.id::text as id, m.id::text as fiche from public.profiles p join public.mitarbeiter m on ${LIEN} where ${TEST} and m.deleted_at is null order by 1, 2`,
};

async function r8(argv, { sqlTuer = null, freigabe = false } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  if (hatFlag("abfragen")) { console.log(JSON.stringify(R8_ABFRAGEN, null, 2)); return; }
  if (hatFlag("zaehlen")) { console.log(R8_ABFRAGEN.zaehlen); return; }
  const lesenAus = argOf("lesen-aus"), pruefen = argOf("pruefen"), zurueck = argOf("zurueck");
  const schreibt = hatFlag("anwenden") || !!zurueck;
  if (lesenAus && (schreibt || pruefen)) refus("REFUS : --lesen-aus est un essai à blanc ; --anwenden, --zurueck et --pruefen y sont interdits. Rien n'est lu ni écrit.");
  if ([hatFlag("anwenden"), !!pruefen, !!zurueck].filter(Boolean).length > 1) refus("REFUS : --anwenden, --pruefen et --zurueck s'excluent. Rien n'est lu ni écrit.");
  if (hatFlag("testkonto-erlaubt")) refus("REFUS : --testkonto-erlaubt n'a pas cours ici : un compte test ne porte pas l'archivage des comptes test. Rien n'est lu ni écrit.");
  if (schreibt && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : l'écriture est verrouillée dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = schreibt ? akteurArg(argOf) : null;
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const porte = porteOeffnen({ weltKurz, lesenAus, sqlTuer });
  if (lesenAus) console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);

  const lesen = async () => {
    const z = (await porte.abfrage("zaehlen", R8_ABFRAGEN.zaehlen))[0] || {};
    const konten = await porte.abfrage("konten", R8_ABFRAGEN.konten);
    const bindungen = await porte.abfrage("bindungen", R8_ABFRAGEN.bindungen);
    return { z, konten, bindungen };
  };

  if (pruefen) {
    const p = await photoFuerPruefen(porte, `${PHOTO_PREFIX}r8:${pruefen}`);
    const { z, konten } = await lesen();
    const echte = (await porte.abfrage("echte", R8_ABFRAGEN.echte))[0] || {};
    const ecarts = r8Pruefen(p, { konten, echteAktiv: z.echte_aktiv, echteSig: echte.sig });
    if (!p.echteSig) console.log("  (photo d'avant l'empreinte — staging du 06.11 : les comptes réels se comparent par NOMBRE seulement)");
    console.log(`PRÜFUNG r8:${pruefen} : ${ecarts.length} écart(s) (${(p.lot || []).length} compte(s) archivé(s), comptes réels actifs ${z.echte_aktiv})`);
    for (const e of ecarts) console.log(`  ✗ ${e}`);
    if (ecarts.length) refus("", 1);
    return;
  }

  if (zurueck) {
    //  LE RETOUR ARRIÈRE : seulement les comptes de la photo, seulement s'ils
    //  sont encore inactifs ET encore en @josan-test.invalid.
    await sichtBeweisen(porte, { freigabe });
    const ak = await akteurPruefen(porte, akteurId);
    const p = await photoFuerPruefen(porte, `${PHOTO_PREFIX}r8:${zurueck}`);
    const { konten } = await lesen();
    const jetzt = new Map(konten.map((k) => [String(k.id), k]));
    const lot = (p.lot || []).filter((z) => jetzt.has(z.id) && jetzt.get(z.id).aktiv === false);
    console.log(`RETOUR r8:${zurueck} : ${lot.length} compte(s) à réactiver sur ${(p.lot || []).length} de la photo`);
    const ts = zeitstempel(), eintraege = lot.map((z) => r8Eintrag({ ts: new Date().toISOString(), userId: z.id, aktivNachher: true, werkzeugTs: ts }));
    const probe = await verlaufProbe(porte, ak, eintraege);
    if (!probe.ok) refus(`REFUS : la trace « ${probe.aktion} » serait refusée par verlauf_anhaengen (${probe.fehler}). Rien n'est écrit.`);
    await vorDemSchreiben(porte, { hatFlag, freigabe }, `${PHOTO_PREFIX}r8-zurueck:${ts}`, { werkzeug: WERKZEUG, welt: weltKurz, am: new Date().toISOString(), von: zurueck, akteur: ak, lot });
    await schreibenLot(porte, ak, lot, eintraege, true, `${PHOTO_PREFIX}r8-zurueck:${ts}`);
    console.log(`\nFait : ${lot.length} compte(s) réactivé(s).`);
    return;
  }

  const { z, konten, bindungen } = await lesen();
  const plan = r8Plan({ konten, bindungen });
  console.log(`\nR8 · monde « ${weltKurz} » · comptes test : ${z.test_aktiv} actif(s), ${z.test_inaktiv} inactif(s) ; comptes réels actifs : ${z.echte_aktiv}`);
  console.log(`  à archiver : ${plan.lot.length} ; communs master/chefin (exclus, geste de le propriétaire) : ${plan.gemeinsam.length} ; liés à une fiche (exclus, décision de le propriétaire) : ${plan.gebunden.length} ; déjà inactifs : ${plan.schonInaktiv.length}`);
  for (const k of plan.lot) console.log(`  − ${k.id} · ${k.drole || "?"}`);
  for (const k of plan.gemeinsam) console.log(`  = ${k.id} · ${k.drole || "?"} · COMMUN, non touché`);
  for (const k of plan.gebunden) console.log(`  ! ${k.id} · lié à la fiche ${k.fichen.join(", ")} · non touché`);
  if (plan.fremd.length) refus(`REFUS : ${plan.fremd.length} profil(s) hors @josan-test.invalid dans la lecture des comptes test. Rien n'est écrit.`);
  const erwartet = argOf("erwartet");
  if (!erwartet) refus("REFUS : --erwartet=<nombre de comptes à archiver> est obligatoire (le chiffre du comptage). Rien n'est écrit.");
  if (Number(erwartet) !== plan.lot.length) refus(`REFUS : ${plan.lot.length} compte(s) à archiver, --erwartet=${erwartet}. Rien n'est écrit.`);
  if (!hatFlag("anwenden")) { console.log("\nRien n'a été écrit. Ajouter --anwenden --akteur=<uuid> pour appliquer."); return; }
  if (!plan.lot.length) { console.log("Rien à archiver."); return; }

  await sichtBeweisen(porte, { freigabe });
  const ak = await akteurPruefen(porte, akteurId);
  if (plan.lot.some((k) => k.id === ak)) refus("REFUS : le profil --akteur est dans le lot. Rien n'est écrit.");
  const echte = (await porte.abfrage("echte", R8_ABFRAGEN.echte))[0] || {};
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r8:${ts}`;
  const eintraege = plan.lot.map((k) => r8Eintrag({ ts: new Date().toISOString(), userId: k.id, aktivNachher: false, werkzeugTs: ts }));
  const probe = await verlaufProbe(porte, ak, eintraege);
  if (!probe.ok) refus(`REFUS : la trace « ${probe.aktion} » serait refusée par verlauf_anhaengen (${probe.fehler}). Rien n'est écrit.`);
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, welt: weltKurz, am: new Date().toISOString(),
    grund: "R8 : comptes test archivés (aktiv = false), jamais supprimés", akteur: ak, echteAktiv: Number(z.echte_aktiv), echteSig: echte.sig || null,
    lot: plan.lot.map((k) => ({ id: k.id, aktivVorher: k.aktiv, drole: k.drole })),
    gemeinsam: plan.gemeinsam.map((k) => ({ id: k.id, drole: k.drole })), gebunden: plan.gebunden.map((k) => ({ id: k.id, fichen: k.fichen })) });
  await schreibenLot(porte, ak, plan.lot, eintraege, false, photoKey);
  console.log(`\nFait : ${plan.lot.length} compte(s) archivé(s). Relecture : node scripts/reparatur/r8-testkonten.mjs --welt=${weltKurz} --pruefen=${ts}`);
  console.log(`Retour arrière : node scripts/reparatur/r8-testkonten.mjs --welt=${weltKurz} --zurueck=${ts} --akteur=${ak}`);
}

/** Un compte par énoncé ; la clause WHERE répète les gardes : test, pas commun, pas lié à une
 *  fiche vivante (relecture R8, m-5), état attendu. Le monde qui bouge entre le plan et l'écriture
 *  arrête l'outil (ARRÊT, rc 1) au lieu de toucher le compte. */
async function schreibenLot(porte, ak, lot, eintraege, aktivNachher, photoKey) {
  const fertig = [];
  for (let i = 0; i < lot.length; i++) {
    const k = lot[i];
    const r = await porte.schreiben(`update public.profiles p set aktiv = ${aktivNachher} where p.id = ${lit(k.id)}::uuid and ${TEST} and not ${GEMEINSAM}
      and not exists (select 1 from public.mitarbeiter m where m.deleted_at is null and ${LIEN})
      and ${aktivNachher ? "p.aktiv = false" : "p.aktiv is distinct from false"} returning p.id::text as id, p.email`);
    if (!Array.isArray(r) || r.length !== 1 || !istTestMail(r[0].email))
      refus(`ARRÊT : ${k.id} n'a pas été ${aktivNachher ? "réactivé" : "archivé"} (le monde a bougé). Faits : ${fertig.join(", ") || "aucun"}. Photo ${photoKey}.`, 1);
    fertig.push(k.id);
    await verlaufAnhaengen(porte, ak, eintraege[i], { schonGetan: `Faits : ${fertig.join(", ")}. Photo ${photoKey}.` });
  }
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r8, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
