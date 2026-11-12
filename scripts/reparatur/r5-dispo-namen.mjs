// ============================================================
//  R5 — LES COMPTES DISPO SANS NOM (06.11.2026, demande de le propriétaire relayée
//  par le coordinateur). Décision : src/lib/reparatur/r5DispoNamen.js.
//  Cadre : ./_rahmen.mjs.
//
//  LE CHEMIN D'ÉCRITURE (mesuré en lecture seule, prod et staging, 06.11) :
//  state:dispoprofiles est un DOMAINE EN LIGNES (kv_zeilen, domaine
//  dispoprofile, schreib_zeile allumé) : le client (sSet, derrière
//  spiegelSchreiben) écrit par kv_zeilen_setzen ; le texte de app_state et
//  le miroir dispo_profile suivent DANS LA MÊME TRANSACTION (déclencheurs).
//  L'outil prend la même porte, avec les droits du profil --akteur : CAS par
//  entrée (`alt` = l'entrée lue) + contrôle *blob sur la version lue.
//
//  La sortie n'imprime JAMAIS un nom ni un e-mail : l'id court du profil.
//
//  USAGE (le fichier des noms est HORS dépôt : [{ profilId, email, name }])
//    node scripts/reparatur/r5-dispo-namen.mjs --welt=staging --namen=<f.json> --erwartet=7                (essai à blanc)
//    node scripts/reparatur/r5-dispo-namen.mjs --welt=staging --namen=<f.json> --erwartet=7 --akteur=<uuid> --anwenden   (VERROUILLÉ)
//    node scripts/reparatur/r5-dispo-namen.mjs --welt=staging --pruefen=<ts> [--nachlauf=<s>]
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, relecture, verlaufAnhaengen, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { namenLesen, r5Plan, kurz } from "../../src/lib/reparatur/r5DispoNamen.js";

const KEY = "state:dispoprofiles";
const WERKZEUG = "r5-dispo-namen";
const tri = (v) => (Array.isArray(v) ? v.map(tri) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, tri(v[k])])) : v);
const gleich = (a, b) => JSON.stringify(tri(a)) === JSON.stringify(tri(b));
const claims = (id) => `with c as materialized (select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(id), role: "authenticated" }))}, true) as x)`;
const BLOB = `select value, version from public.app_state where key = ${lit(KEY)}`;
const ZEILE = (key) => `select daten from public.kv_zeilen where schluessel = ${lit(KEY)} and eintrag_id = ${lit(key)}`;
const SPIEGEL = (key) => `select name, daten from public.dispo_profile where lower(email) = lower(${lit(key)})`;
const PROFILE = (liste) => `select id::text as id, email, aktiv, role, drole from public.profiles where id in (${liste.map((n) => `${lit(n.profilId)}::uuid`).join(", ") || "null"})`;
//  La clé du blob (casse d'origine) ; une photo d'avant le 06.11 n'a que l'e-mail.
const schl = (f) => f.key || f.email;
const warten = (s) => new Promise((r) => setTimeout(r, s * 1000));

async function r5(argv, { sqlTuer = null, freigabe = false, schlaf = warten } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  const pruefen = argOf("pruefen");
  if (argOf("lesen-aus")) refus("REFUS : R5 n'a pas de --lesen-aus : l'essai à blanc est le plan par défaut, en lecture seule. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = hatFlag("anwenden") ? akteurArg(argOf) : null;
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const porte = porteOeffnen({ weltKurz, lesenAus: null, sqlTuer });
  if (pruefen) return r5Pruefen(porte, pruefen, Number(argOf("nachlauf") || 20), schlaf);

  const datei = argOf("namen");
  if (!datei) refus("REFUS : --namen=<fichier json, hors dépôt> est obligatoire. Rien n'est lu.");
  let roh;
  //  Jamais le contenu (ni un bout dans le message de JSON.parse) : refus générique.
  try { roh = JSON.parse(readFileSync(datei, "utf8")); } catch { refus("REFUS : fichier --namen illisible (JSON). Rien n'est lu."); }
  const { liste, fehler: dateiFehler } = namenLesen(roh);
  if (dateiFehler.length) refus(`REFUS : fichier des noms : ${dateiFehler.join(" ; ")}. Rien n'est lu.`);
  const b = await porte.abfrage("blob", BLOB);
  if (b.length !== 1) refus(`REFUS : ${KEY} est absente. Rien n'est écrit.`);
  const blob = jsonOderNull(b[0].value);
  if (!blob || typeof blob !== "object" || Array.isArray(blob)) refus(`REFUS : ${KEY} n'est pas un objet. Rien n'est écrit.`);
  const profile = await porte.abfrage("profile", PROFILE(liste));
  const plan = r5Plan({ namen: liste, profile, blob });
  const zu = plan.faelle.filter((f) => f.art !== "schon");
  console.log(`\nR5 · monde « ${weltKurz} » · ${KEY} version ${b[0].version} · ${Object.keys(blob).length} entrée(s) · ${liste.length} profil(s) dans le fichier (aucun nom ni e-mail imprimé)`);
  for (const f of plan.faelle) console.log(`  ${{ setzen: "+ posé    ", neu: "+ créé    ", schon: "= déjà rempli" }[f.art]} ${f.kurz}${f.art === "neu" ? " (entrée absente du blob : créée comme le serveur, email + drole + id du profil, et name)" : f.art === "schon" ? " (un nom est déjà saisi : jamais écrasé, sauté)" : ""}`);
  for (const e of plan.fehler) console.log(`  ! ${e}`);
  if (plan.fehler.length) refus(`REFUS : ${plan.fehler.length} profil(s) refusé(s) (voir « ! »). Rien n'est écrit.`);
  const erwartet = argOf("erwartet");
  if (!erwartet) refus(`REFUS : --erwartet=<n> est obligatoire (${zu.length} nom(s) à poser). Rien n'est écrit.`);
  if (Number(erwartet) !== zu.length) refus(`REFUS : ${zu.length} nom(s) à poser, --erwartet=${erwartet}. Rien n'est écrit.`);
  if (!hatFlag("anwenden")) { console.log(`\n${zu.length} nom(s) à poser ; aucun autre champ. Rien n'a été écrit (essai à blanc). Ajouter --akteur=<uuid> --anwenden pour appliquer.`); return; }
  if (!zu.length) { console.log("Rien à poser."); return; }

  await sichtBeweisen(porte, { freigabe });
  await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") });
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r5:${ts}`;
  const am = new Date().toISOString();
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am, welt: weltKurz, von: akteurId, version: Number(b[0].version),
    grund: "R5 : comptes Dispo sans nom, name posé seulement s'il est vide (demande de le propriétaire, 06.11)",
    faelle: zu.map((f) => ({ profilId: f.profilId, email: f.email, key: f.key, art: f.art, vorher: f.vorher, nachher: f.nachher })) });
  //  Le blob n'a pas bougé depuis le plan : sinon arrêt (la porte le revérifie par entrée).
  const jetzt = await porte.abfrage("jetzt", BLOB);
  if (!jetzt.length || Number(jetzt[0].version) !== Number(b[0].version)) refus(`ARRÊT : ${KEY} a bougé depuis le plan (version ${b[0].version} → ${jetzt[0] ? jetzt[0].version : "absente"}). Rien n'est écrit. Photo ${photoKey}.`, 1);
  //  Chaque profil RELU juste avant l'écriture (une seule écriture, atomique,
  //  pour tous) : toujours actif, disposition, même e-mail (et même drole pour
  //  une entrée créée) — sinon arrêt, rien n'est écrit.
  const pJetzt = new Map((await porte.abfrage("profile:jetzt", PROFILE(zu))).map((p) => [String(p.id).toLowerCase(), p]));
  const pDavor = new Map(profile.map((p) => [String(p.id).toLowerCase(), p]));
  const bewegt = zu.filter((f) => { const p = pJetzt.get(f.profilId), a = pDavor.get(f.profilId);
    return !p || p.aktiv !== true || String(p.role || "").trim() !== "disposition" || String(p.email || "").trim().toLowerCase() !== f.email || (f.art === "neu" && (p.drole !== a.drole || p.email !== a.email)); });
  if (bewegt.length) refus(`ARRÊT : profil(s) changé(s) depuis le plan (actif, rôle, e-mail ou drole) : ${bewegt.map((f) => f.kurz).join(", ")}. Rien n'est écrit. Photo ${photoKey}.`, 1);
  const aenderungen = [{ teil: "*blob", pruefen: true, basis_v: Number(b[0].version) },
    ...zu.map((f) => ({ teil: "", id: schl(f), ...(f.vorher ? { alt: f.vorher } : {}), neu: JSON.stringify(f.nachher), basis_v: Number(b[0].version) }))];
  let antwort;
  try {
    const r = await porte.schreiben(`${claims(akteurId)} select public.kv_zeilen_setzen(${lit(KEY)}, ${lit(JSON.stringify(aenderungen))}::jsonb) as r from c`);
    antwort = jsonOderNull(r && r[0] ? r[0].r : null) || {};
  } catch (e) { refus(`ARRÊT : kv_zeilen_setzen a échoué (${String(e && e.message ? e.message : e).slice(0, 200)}). Rien n'est écrit. Photo ${photoKey}.`, 1); }
  if (!antwort.ok) refus(`ARRÊT : kv_zeilen_setzen refuse (grund ${antwort.grund || "?"}${antwort.id ? `, entrée ${kurz(zu.find((f) => schl(f) === antwort.id)?.profilId)}` : ""}). Rien n'est écrit. Photo ${photoKey}.`, 1);
  //  Relu : le texte (version + 1), chaque ligne kv_zeilen, le miroir dispo_profile.
  const relu = await porte.abfrage("relu", BLOB);
  const reluBlob = jsonOderNull(relu[0] ? relu[0].value : null) || {};
  //  ÉCHEC seulement si rien n'est posé (version pas avancée) ou si une entrée
  //  relue ne porte pas la valeur posée ; une écriture APRÈS la nôtre (version
  //  au-delà de +1) n'est pas un échec : c'est dit.
  const rv = Number(relu[0] && relu[0].version), sollV = Number(b[0].version) + 1;
  if (!(rv >= sollV)) refus(`ÉCHEC : ${KEY} ne se relit pas comme écrite (version ${relu[0] && relu[0].version}, attendue ${sollV}). Photo ${photoKey}.`, 1);
  for (const f of zu) {
    const z = await porte.abfrage(`relu:zeile:${f.kurz}`, ZEILE(schl(f)));
    const s = await porte.abfrage(`relu:spiegel:${f.kurz}`, SPIEGEL(schl(f)));
    if (!gleich(reluBlob[schl(f)], f.nachher)) refus(`ÉCHEC : ${f.kurz} : le texte ne porte pas l'entrée écrite. Photo ${photoKey}.`, 1);
    if (z.length !== 1 || !gleich(jsonOderNull(z[0].daten), f.nachher)) refus(`ÉCHEC : ${f.kurz} : la ligne kv_zeilen ne porte pas l'entrée écrite. Photo ${photoKey}.`, 1);
    if (s.length !== 1 || !gleich(jsonOderNull(s[0].daten), f.nachher)) refus(`ÉCHEC : ${f.kurz} : le miroir dispo_profile ne suit pas. Photo ${photoKey}.`, 1);
    console.log(`  · ${f.kurz} : ${f.art === "neu" ? "créé" : "posé"} (texte, ligne et miroir relus)`);
  }
  if (rv > sollV) console.log(`  · une autre écriture a suivi la nôtre (${KEY} version ${rv}, la nôtre ${sollV}) : les entrées relues portent bien les valeurs posées`);
  //  Le Verlauf PAR LA PORTE DE L'APP (06.11, relecture du coordinateur) : en prod
  //  et au staging read_from.verlauf = tables — le Verlauf se lit dans event_log ;
  //  verlauf_anhaengen, au nom du profil --akteur, la ligne relue. Manque : ÉCHEC rc 1.
  await verlaufAnhaengen(porte, akteurId, { id: `r5-dispo-namen-${Date.parse(am)}`, ts: am, domaene: "zugaenge", aktion: "dispo_namen_gesetzt",
    rolle: "Werkzeug · r5-dispo-namen", grund: "comptes Dispo sans nom (demande de le propriétaire, 06.11)", ref: JSON.stringify({ profile: zu.map((f) => f.profilId) }),
    details: `${zu.length} nom(s) posé(s) là où le nom était vide ; aucun autre champ ; photo ${photoKey}` },
  { schonGetan: `Les noms SONT posés. Photo ${photoKey}.` });
  console.log(`\nFait : ${zu.length} nom(s). Relecture : ${relecture("r5-dispo-namen.mjs", weltKurz, ts)}`);
}

//  --pruefen : la VRAIE source est la ligne kv_zeilen ; le texte et le miroir
//  doivent la suivre. S'ils sont en retard (un rattrapage), on relit jusqu'à
//  trois fois (--nachlauf secondes entre deux), et c'est dit.
async function r5Pruefen(porte, ts, nachlauf, schlaf) {
  const photoKey = `${PHOTO_PREFIX}r5:${ts}`;
  const p = await photoFuerPruefen(porte, photoKey);
  let ecarts = [], rueckstand = [];
  for (let versuch = 1; versuch <= 3; versuch += 1) {
    ecarts = []; rueckstand = [];
    const b = await porte.abfrage("blob", BLOB);
    const blob = jsonOderNull(b[0] ? b[0].value : null) || {};
    for (const f of p.faelle || []) {
      const k = kurz(f.profilId);
      const z = await porte.abfrage(`zeile:${k}`, ZEILE(schl(f)));
      const s = await porte.abfrage(`spiegel:${k}`, SPIEGEL(schl(f)));
      const zeile = z.length === 1 ? jsonOderNull(z[0].daten) : null;
      if (!zeile) { ecarts.push(`${k} : aucune ligne kv_zeilen`); continue; }
      if (!String(zeile.name || "").trim()) { ecarts.push(`${k} : la ligne n'a pas de nom`); continue; }
      //  Un nom saisi DEPUIS par la personne n'est pas un écart : on ne compare
      //  le nom que s'il est encore celui posé ; les autres champs, eux, comptent.
      const ohneName = (o) => { const x = { ...(o || {}) }; delete x.name; return x; };
      if (!gleich(ohneName(zeile), ohneName(f.nachher))) ecarts.push(`${k} : un autre champ que le nom a changé depuis l'écriture`);
      if (!gleich(blob[schl(f)], zeile)) rueckstand.push(`${k} : le texte de ${KEY}`);
      if (s.length !== 1 || !gleich(jsonOderNull(s[0].daten), zeile)) rueckstand.push(`${k} : le miroir dispo_profile`);
    }
    if (ecarts.length || !rueckstand.length || versuch === 3) break;
    console.log(`  ⏳ essai ${versuch} : ${rueckstand.length} copie(s) en retard sur kv_zeilen (${rueckstand.join(" ; ")}) ; nouvelle lecture dans ${nachlauf} s`);
    await schlaf(nachlauf);
  }
  for (const r of rueckstand) ecarts.push(`${r} ne suit pas la ligne kv_zeilen (après 3 lectures)`);
  console.log(`PRÜFUNG ${photoKey} : ${ecarts.length} écart(s) (${(p.faelle || []).length} profil(s), source : kv_zeilen ; texte et miroir comparés)`);
  for (const e of ecarts) console.log(`  ✗ ${e}`);
  if (ecarts.length) refus("", 1);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r5, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
