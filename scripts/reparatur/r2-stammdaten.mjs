// ============================================================
//  R2 — app:stammdaten FACE À LA TABLE mitarbeiter : le côté que le journal
//  dit le plus récent fait foi, l'autre le reçoit par la porte de l'app
//  (stammdaten_fiche_schreiben, CAS par fiche_version ; ou le blob, CAS sur
//  sa version). Indécidable : mis de côté pour Wilfrid. Les fiches sans nom
//  ne sont pas sautées. Décision : src/lib/reparatur/r2Stammdaten.js.
//  Les VALEURS ne s'impriment pas (données personnelles) : ids et champs.
//
//  USAGE
//    node scripts/reparatur/r2-stammdaten.mjs --abfragen
//    node scripts/reparatur/r2-stammdaten.mjs --welt=staging [--erwartet=7] --lesen-aus=<f.json>
//    node scripts/reparatur/r2-stammdaten.mjs --welt=staging [--erwartet=7]              (plan)
//    node scripts/reparatur/r2-stammdaten.mjs --welt=staging [--erwartet=7] --anwenden   (VERROUILLÉ)
//    node scripts/reparatur/r2-stammdaten.mjs --welt=staging --pruefen=<ts>
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { appStateCas } from "../dispo/woche-ersetzen.mjs";
import { createHash } from "node:crypto";
import { r2Plan, r2Entscheiden, entscheidungKern, blobMitZeilen, felderDiff } from "../../src/lib/reparatur/r2Stammdaten.js";

const WERKZEUG = "r2-stammdaten";
const KEY = "app:stammdaten";
//  La forme de stammdaten_fichen_lesen (20261103177100), lue directement :
//  le rôle de l'outil voit la table ; la fonction exige un compte connecté.
const ZEILE = `jsonb_build_object('id', m.id, 'source_key', m.source_key, 'fiche_version', m.fiche_version,
  'name', m.name, 'tel', m.tel, 'email', m.email, 'start_adresse', m.start_adresse, 'geo', m.geo,
  'funktionen', m.funktionen, 'eintritt', m.eintritt, 'austritt', m.austritt, 'aktiv', m.aktiv,
  'gesperrte_funktionen', m.gesperrte_funktionen, 'personalnr', m.personalnr,
  'geburtstag', m.geburtstag, 'sprache', m.sprache, 'vertrag', m.vertrag,
  'steuerklasse', m.steuerklasse, 'notfall_name', m.notfall_name, 'notfall_tel', m.notfall_tel,
  'urlaub_tage', m.urlaub_tage, 'pin', m.pin, 'setup_ok', m.setup_ok,
  'weitere', m.weitere, 'getragene_felder', m.getragene_felder)`;
//  Le texte que le journal de l'écran écrirait pour une valeur (alsJournalText), en SQL.
const JT = (v) => `case when ${v} is null or jsonb_typeof(${v}) = 'null' then '—'
  when jsonb_typeof(${v}) = 'string' then coalesce(nullif(${v} #>> '{}', ''), '—')
  when jsonb_typeof(${v}) = 'array' then case when jsonb_array_length(${v}) = 0 then '—' else (select string_agg(case jsonb_typeof(x) when 'null' then '' when 'string' then x #>> '{}' when 'object' then '[object Object]' else x::text end, ',' order by o) from jsonb_array_elements(${v}) with ordinality t(x, o)) end
  when jsonb_typeof(${v}) = 'object' then '[object Object]'
  else ${v}::text end`;
const FELDER = (f) => `coalesce((select jsonb_object_agg(e.k, jsonb_build_object('h', md5(coalesce(e.v, 'null'::jsonb)::text), 'jt', md5(${JT("e.v")}))) from jsonb_each(${f}) e(k, v) where e.k <> 'id'), '{}'::jsonb)`;
const SPALTEN = [["name", "name"], ["tel", "tel"], ["email", "email"], ["start", "start_adresse"], ["geo", "geo"], ["funktionen", "funktionen"],
  ["eintritt", "eintritt"], ["austritt", "austritt"], ["aktiv", "aktiv"], ["gesperrteFunktionen", "gesperrte_funktionen"], ["personalnr", "personalnr"],
  ["geburtstag", "geburtstag"], ["sprache", "sprache"], ["vertrag", "vertrag"], ["steuerklasse", "steuerklasse"], ["notfallName", "notfall_name"],
  ["notfallTel", "notfall_tel"], ["urlaubTage", "urlaub_tage"], ["pin", "pin"], ["setupOk", "setup_ok"]];
//  La fiche d'une ligne telle que ficheAusZeile la rend (stammdatenTabellen.js:390), en SQL.
const FICHE_AUS_ZEILE = `coalesce((select jsonb_object_agg(c.feld, coalesce(z.r -> c.spalte, 'null'::jsonb)) from (values ${SPALTEN.map(([f, c]) => `(${lit(f)}, ${lit(c)})`).join(", ")}) c(feld, spalte)
    where case when jsonb_typeof(z.r -> 'getragene_felder') = 'array' then (z.r -> 'getragene_felder') ? c.feld else jsonb_typeof(z.r -> c.spalte) <> 'null' end), '{}'::jsonb)
  || case when jsonb_typeof(z.r -> 'weitere') = 'object' then (z.r -> 'weitere') - 'id' else '{}'::jsonb end`;
const BLOB_LISTE = "jsonb_array_elements(case when jsonb_typeof((s.value::jsonb) -> 'mitarbeiter') = 'array' then (s.value::jsonb) -> 'mitarbeiter' else '[]'::jsonb end)";
const JOURNAL_WO = "domaene = 'stammdaten' and aktion in ('mitarbeiter_geaendert', 'buero_fiche_geloescht', 'buero_fiche_wiederhergestellt')";
/** --abfragen : des EMPREINTES seulement, aucune valeur. */
export const R2_ABFRAGEN = {
  stand: `select s.version, jsonb_typeof((s.value::jsonb) -> 'mitarbeiter') = 'array' as liste from public.app_state s where s.key = ${lit(KEY)}`,
  blob: `select f ->> 'id' as id, not (jsonb_typeof(f -> 'name') = 'string' and btrim(f ->> 'name') <> '') as ohne_name, ${FELDER("f")} as felder from public.app_state s, ${BLOB_LISTE} f where s.key = ${lit(KEY)} and jsonb_typeof(f) = 'object' and jsonb_typeof(f -> 'id') in ('string', 'number') order by 1`,
  zeilen: `select z.source_key as id, z.fiche_version as version, ${FELDER(`(${FICHE_AUS_ZEILE})`)} as felder from (select m.source_key, m.fiche_version, ${ZEILE} as r from public.mitarbeiter m where m.source_key is not null) z order by z.source_key`,
  //  06.11 (essai prod) — LES COLONNES QUE LA FICHE NE PORTE PAS. Une ligne
  //  née d'une fiche sans `aktiv` ou sans `funktionen` garde quand même une
  //  valeur dans la colonne ; ficheAusZeile (comme l'écran) l'ignore, car le
  //  champ n'est pas dans getragene_felder : pour l'app, blob et ligne
  //  disent la même chose. Les lecteurs SQL de la colonne, eux, lisent autre
  //  chose. Listées par id et par champ, sans valeur, non réparées. Valeur
  //  neutre (= ce que l'écran suppose) : aktiv vrai, liste vide, setupOk faux.
  spalten: `select z.source_key as id, c.feld, c.spalte from (select m.source_key, ${ZEILE} as r from public.mitarbeiter m where m.source_key is not null) z
    cross join (values ${SPALTEN.map(([f, c]) => `(${lit(f)}, ${lit(c)})`).join(", ")}) c(feld, spalte)
    join lateral (select f from public.app_state s, ${BLOB_LISTE} f where s.key = ${lit(KEY)} and jsonb_typeof(f) = 'object' and f ->> 'id' = z.source_key limit 1) b on true
    where jsonb_typeof(z.r -> 'getragene_felder') = 'array' and not ((z.r -> 'getragene_felder') ? c.feld) and not (b.f ? c.feld)
      and jsonb_typeof(z.r -> c.spalte) <> 'null'
      and not (c.feld = 'aktiv' and z.r -> c.spalte = 'true'::jsonb)
      and not (c.feld = 'setupOk' and z.r -> c.spalte = 'false'::jsonb)
      and not (jsonb_typeof(z.r -> c.spalte) = 'array' and jsonb_array_length(z.r -> c.spalte) = 0)
    order by 1, 2`,
  journal: `select id::text as id, am, aktion, ref_text, coalesce(payload -> 'details' ->> 'feld', payload ->> 'feld') as feld, case aktion when 'buero_fiche_geloescht' then md5('false') when 'buero_fiche_wiederhergestellt' then md5('true') else md5(coalesce(nachher, '—')) end as nachher_t from public.event_log where ${JOURNAL_WO} order by am, id`,
};
/** Les VALEURS, lues en direct au seul moment d'écrire (jamais dans un fichier). */
export const R2_WERTE = {
  blob: `select value, version from public.app_state where key = ${lit(KEY)}`,
  zeilen: `select ${ZEILE} as r from public.mitarbeiter m where m.source_key is not null order by m.source_key`,
  journal: `select id::text as id, am, aktion, ref_text, nachher, payload from public.event_log where ${JOURNAL_WO} order by am, id`,
};
export const LEER_HASH = { h: createHash("md5").update("null").digest("hex"), jt: createHash("md5").update("—").digest("hex") };
export const ausHash = (blob, zeilen, journal) => ({
  blob: blob.map((b) => ({ id: String(b.id), ohneName: b.ohne_name === true, felder: jsonOderNull(b.felder) || {} })),
  zeilen: zeilen.map((z) => ({ id: String(z.id), version: Number(z.version || 0), felder: jsonOderNull(z.felder) || {} })),
  journal: journal.map((e) => ({ id: e.id, am: e.am, aktion: e.aktion, ref_text: e.ref_text, feld: e.feld, nachherT: e.nachher_t })),
  leer: LEER_HASH });
const claims = (id) => `with c as materialized (select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(id), role: "authenticated" }))}, true) as x)`;
const zeilenAus = (l) => l.map((x) => jsonOderNull(x.r)).filter(Boolean);

async function r2(argv, { sqlTuer = null, freigabe = false } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  if (hatFlag("abfragen")) { console.log(JSON.stringify(R2_ABFRAGEN, null, 2)); return; }
  const lesenAus = argOf("lesen-aus"), pruefen = argOf("pruefen");
  if (lesenAus && (hatFlag("anwenden") || pruefen)) refus("REFUS : --lesen-aus est un essai à blanc ; --anwenden et --pruefen y sont interdits. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = hatFlag("anwenden") ? akteurArg(argOf) : null;
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const porte = porteOeffnen({ weltKurz, lesenAus, sqlTuer });
  if (lesenAus) console.log(`ESSAI À BLANC : toute lecture vient de ${lesenAus} ; aucune base n'est touchée.`);

  //  Les empreintes : ce que l'essai à blanc, le plan et --pruefen lisent.
  const hashLesen = async () => {
    const stand = await porte.abfrage("stand", R2_ABFRAGEN.stand);
    const h = ausHash(await porte.abfrage("blob", R2_ABFRAGEN.blob), await porte.abfrage("zeilen", R2_ABFRAGEN.zeilen), await porte.abfrage("journal", R2_ABFRAGEN.journal));
    return { stand, h };
  };

  if (pruefen) {
    const photoKey = `${PHOTO_PREFIX}r2:${pruefen}`;
    const p = await photoFuerPruefen(porte, photoKey);
    const { h } = await hashLesen();
    const B = new Map(h.blob.map((b) => [b.id, b])), Z = new Map(h.zeilen.map((z) => [z.id, z]));
    const ecarts = [];
    for (const f of (p.faelle || []).filter((x) => x.art !== "beiseite")) {
      if (!B.get(f.id)) ecarts.push(`${f.id} : plus dans le blob`);
      else if (!Z.get(f.id)) ecarts.push(`${f.id} : aucune ligne`);
      else { const rest = felderDiff(B.get(f.id).felder, Z.get(f.id).felder, LEER_HASH); if (rest.length) ecarts.push(`${f.id} : blob et ligne divergent encore [${rest.join(", ")}]`); }
    }
    console.log(`PRÜFUNG ${photoKey} : ${ecarts.length} écart(s) (${(p.faelle || []).filter((x) => x.art !== "beiseite").length} fiche(s) réparée(s))`);
    for (const e of ecarts) console.log(`  ✗ ${e}`);
    if (ecarts.length) refus("", 1);
    return;
  }

  const { stand, h } = await hashLesen();
  if (!stand[0]) refus(`REFUS : ${KEY} est absente.`);
  if (stand[0].liste !== true) refus(`REFUS : ${KEY} ne porte pas de liste mitarbeiter. Rien n'est écrit.`);
  const faelle = r2Entscheiden(h);
  const divergent = faelle.filter((f) => f.felder.length);
  console.log(`\nR2 · monde « ${weltKurz} » · ${KEY} version ${stand[0].version} : ${h.blob.length} fiche(s) ; table : ${h.zeilen.length} ligne(s) ; journal : ${h.journal.length} ligne(s) · décision sur EMPREINTES`);
  console.log(`  FICHES QUI DIVERGENT : ${divergent.length}${divergent.some((f) => f.ohneName) ? ` (dont ${divergent.filter((f) => f.ohneName).length} sans nom au blob, comptées)` : ""}`);
  for (const f of faelle) {
    const zeichen = { zeile_schreiben: "→ ligne", blob_schreiben: "→ blob", beiseite: "! de côté" }[f.art];
    console.log(`  ${zeichen.padEnd(9)} ${f.id}${f.felder.length ? ` [${f.felder.join(", ")}]` : ""}${f.ohneName ? " (sans nom au blob)" : ""} : ${f.grund}`);
    for (const u of f.urteile || []) console.log(`      ${u.feld} : ${u.seite ? `fait foi : ${u.seite} (journal ${new Date(u.am).toISOString()})` : u.grund}`);
  }
  const spalten = await porte.abfrage("spalten", R2_ABFRAGEN.spalten);
  const spaltenJe = new Map();
  for (const x of spalten) { if (!spaltenJe.has(x.id)) spaltenJe.set(x.id, []); spaltenJe.get(x.id).push(`${x.feld} (colonne ${x.spalte})`); }
  console.log(`  COLONNES QUE LA FICHE NE PORTE PAS (hors getragene_felder, valeur non neutre) : ${spaltenJe.size} fiche(s)`);
  for (const [id, l] of spaltenJe) console.log(`  ? ${id} [${l.join(", ")}] : l'app (ficheAusZeile, l'écran) lit la fiche SANS ce champ, comme le blob — pas de divergence pour l'app ; la colonne dit autre chose aux lecteurs SQL. Non réparée : décision (colonne à aligner, ou champ à porter au blob)`);
  const erwartet = argOf("erwartet");
  const gezaehlt = new Set([...divergent.map((f) => f.id), ...spaltenJe.keys()]).size;
  console.log(`  TOTAL (fiches qui divergent ∪ colonnes hors fiche) : ${gezaehlt}`);
  if (erwartet && Number(erwartet) !== gezaehlt) refus(`REFUS : ${gezaehlt} fiche(s) au total (${divergent.length} divergent, ${spaltenJe.size} par colonne hors fiche), --erwartet=${erwartet}. Rien n'est écrit.`);
  const nZeile = faelle.filter((f) => f.art === "zeile_schreiben").length, nBlob = faelle.filter((f) => f.art === "blob_schreiben").length;
  if (!hatFlag("anwenden")) { console.log(`\n${nZeile} ligne(s) et ${nBlob} fiche(s) du blob à réécrire ; ${faelle.filter((f) => f.art === "beiseite").length} de côté. Rien n'a été écrit. Ajouter --anwenden pour appliquer.`); return; }
  if (!nZeile && !nBlob) { console.log("Rien à réécrire."); return; }

  await sichtBeweisen(porte, { freigabe });
  const ak = [{ id: await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") }) }];
  //  LES VALEURS, relues maintenant par la même porte ; la décision sur
  //  valeurs doit être celle des empreintes, sinon rien n'est écrit.
  const b = await porte.abfrage("werte:blob", R2_WERTE.blob);
  const sd = jsonOderNull(b[0] ? b[0].value : null);
  if (!sd || !Array.isArray(sd.mitarbeiter)) refus(`REFUS : ${KEY} ne porte pas de liste mitarbeiter. Rien n'est écrit.`);
  if (Number(b[0].version) !== Number(stand[0].version)) refus(`REFUS : ${KEY} a bougé depuis le plan (version ${stand[0].version} → ${b[0].version}). Rien n'est écrit.`, 1);
  const werteFaelle = r2Plan({ blob: sd.mitarbeiter, zeilen: zeilenAus(await porte.abfrage("werte:zeilen", R2_WERTE.zeilen)), journal: await porte.abfrage("werte:journal", R2_WERTE.journal) });
  if (JSON.stringify(entscheidungKern(werteFaelle)) !== JSON.stringify(entscheidungKern(faelle))) refus("REFUS : la décision sur les valeurs n'est pas celle des empreintes (le monde a bougé, ou une valeur s'écrit autrement en jsonb). Rien n'est écrit.", 1);
  const zuZeile = werteFaelle.filter((f) => f.art === "zeile_schreiben"), zuBlob = werteFaelle.filter((f) => f.art === "blob_schreiben");
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r2:${ts}`;
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am: new Date().toISOString(), welt: weltKurz,
    grund: "R2 : app:stammdaten face à mitarbeiter, le côté le plus récent d'après le journal fait foi", blobVersion: b[0].version,
    faelle: werteFaelle.map(({ urteile: _u, ...f }) => f) });
  //  ① les lignes, une par appel (CAS par fiche_version)
  for (const f of zuZeile) {
    const r = await porte.schreiben(`${claims(ak[0].id)} select public.stammdaten_fiche_schreiben(${lit(JSON.stringify([{ fiche: f.blobFiche, version: f.zeileVersion }]))}::jsonb) as r from c`);
    const e = jsonOderNull(r && r[0] ? r[0].r : null) || {};
    if (!e.ok) refus(`ARRÊT : stammdaten_fiche_schreiben a refusé ${f.id} (${JSON.stringify(e)}). Photo ${photoKey}.`, 1);
    console.log(`  · ligne ${f.id} réécrite (fiche_version ${(e.fichen && e.fichen[0] && e.fichen[0].version) ?? "?"})`);
  }
  //  ② le blob, une fois, sur la version lue (CAS)
  if (zuBlob.length) {
    try { await appStateCas(porte.roh, porte.welt, KEY, JSON.stringify(blobMitZeilen(sd, zuBlob.map((f) => f.zeileFiche))), b[0].version); }
    catch (e) { refus(`ARRÊT : ${KEY} : ${e && e.message ? e.message : e}. Lignes déjà réécrites : ${zuZeile.map((f) => f.id).join(", ") || "aucune"}. Photo ${photoKey}.`, 1); }
    console.log(`  · ${KEY} : ${zuBlob.length} fiche(s) reprise(s) de la ligne`);
  }
  console.log(`\nFait. Relecture : node scripts/reparatur/r2-stammdaten.mjs --welt=${weltKurz} --pruefen=${ts}`);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r2, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
