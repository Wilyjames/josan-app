// ============================================================
//  R6 — LES TRACES PERDUES (06.11.2026, demande du coordinateur après le
//  constat d'okt). Décision : src/lib/reparatur/r6Verlauf.js. Cadre : ./_rahmen.mjs.
//
//  En prod et au staging read_from.verlauf = tables : le Verlauf de l'app se
//  lit dans event_log. Des outils ont réécrit le TEXTE de state:eventlog
//  (woche-leeren, woche-ersetzen ; corrigés le 06.11) : ces traces n'existent
//  pas pour l'app. R6 les recopie dans event_log PAR LA PORTE DE L'APP
//  (verlauf_anhaengen, au nom du profil --akteur ; l'akteur d'origine reste
//  dans payload.akteur_client), une par entrée, relue. Idempotente par l'id :
//  une trace déjà présente (event_idempotenz « verlauf:<id> ») n'est jamais
//  recopiée. RIEN n'est supprimé ni réécrit dans state:eventlog.
//
//  Sources : state:eventlog, ses tranches (state:eventlog_tag_*) et ses
//  archives (state:eventlog_archiv, _archiv_tag_*) ; la base ne rend QUE les
//  entrées sans trace. La sortie n'imprime aucun contenu : id courte, aktion, jour.
//
//  USAGE
//    node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod                         (essai à blanc : le plan)
//    node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --erwartet=14 --akteur=<uuid> --anwenden   (VERROUILLÉ)
//    node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --pruefen=<ts>
//    node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --aus-secours=<VERLAUF-SECOURS-….json>   (essai à blanc)
//    node scripts/reparatur/r6-verlauf-nachtragen.mjs --welt=prod --aus-secours=<…> --erwartet=<n> --akteur=<uuid> --anwenden   (VERROUILLÉ)
//
//  --aus-secours (tour 3, m-5) : recopie les traces gardées dans un fichier de
//  secours de woche-ersetzen / woche-leeren (scripts/lib/verlaufSecours.mjs).
//  Le fichier n'a aucun nom : une fiche créée y est son id, et son nom est relu
//  dans app:stammdaten au moment de la recopie (jamais imprimé). Idempotent par
//  l'id (une trace déjà en base n'est pas recopiée) ; l'akteur doit être celui
//  de l'écriture (celui du fichier) ; essai à blanc de la porte avant la photo.
// ============================================================
import { resolve, basename } from "node:path";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { argvLesen, akteurArg, akteurPruefen, porteOeffnen, sichtBeweisen, vorDemSchreiben, photoFuerPruefen, laufen, refus, lit, jsonOderNull, zeitstempel, relecture, verlaufAnhaengen, verlaufProbe, PHOTO_PREFIX, REPARATUR_FREIGEGEBEN } from "./_rahmen.mjs";
import { r6Plan, r6Zaehlen, kurzId } from "../../src/lib/reparatur/r6Verlauf.js";
import { NAMENSFELDER } from "../lib/verlaufSecours.mjs";

const WERKZEUG = "r6-verlauf-nachtragen";
//  Les clés du journal en texte (la même liste que verlauf_uebernahme_aus_kv).
const QUELLEN = `(a.key = 'state:eventlog' or a.key = 'state:eventlog_archiv' or a.key like 'state:eventlog\\_tag\\_%' or a.key like 'state:eventlog\\_archiv\\_tag\\_%')`;
const LISTE = "jsonb_array_elements(case when a.value ~ '^\\s*\\[' then a.value::jsonb else '[]'::jsonb end)";
const FEHLT = (x) => `not exists (select 1 from public.event_idempotenz i where i.idempotenz_key = 'verlauf:' || (${x} ->> 'id'))`;
//  Les MÊMES tests que verlauf_anhaengen (20261026200700), faits par la base.
export const R6_ABFRAGEN = {
  fehlend: `select a.key, x as e,
      coalesce((x ->> 'id') ~ '^[A-Za-z0-9_-]{4,64}$', false) as id_ok,
      coalesce((x ->> 'aktion') ~ '^[A-Za-z0-9_.:-]{1,120}$', false) as aktion_ok,
      (length(coalesce(x ->> 'ref', '')) > 500 or length(coalesce(x ->> 'vorher', '')) > 4000 or length(coalesce(x ->> 'nachher', '')) > 4000
        or length(coalesce(x ->> 'grund', '')) > 4000 or octet_length(coalesce(x -> 'details', 'null'::jsonb)::text) > 65536) as zu_lang,
      --  tour 3 (m-1) : la charge EXACTE envoyée — verlaufAnhaengen pose { demo: false, ...e } (x l'emporte), la porte mesure p_eintraege::text.
      octet_length(jsonb_build_array('{"demo":false}'::jsonb || x)::text) > 524288 as zu_gross
    from public.app_state a, ${LISTE} x
    where ${QUELLEN} and jsonb_typeof(x) = 'object' and ${FEHLT("x")}
    order by a.key`,
  //  06.11 (relecture R6, m-2) : les entrées qui ne sont pas des objets (comptées par clé, aucun contenu).
  nichtObjekt: `select a.key, count(*) as n from public.app_state a, ${LISTE} x where ${QUELLEN} and jsonb_typeof(x) <> 'object' group by a.key order by a.key`,
  //  Une entrée DÉJÀ présente (clé d'idempotence) mais dont la ligne event_log
  //  porte un autre ts ou un autre contenu : nommée, jamais recopiée.
  anders: `select a.key, x ->> 'id' as id, x ->> 'aktion' as aktion,
      case when l.id is null then 'clé d''idempotence sans ligne event_log'
        when l.aktion is distinct from x ->> 'aktion' then 'aktion'
        when l.ref_text is distinct from x ->> 'ref' or l.vorher is distinct from x ->> 'vorher' or l.nachher is distinct from x ->> 'nachher'
          or l.grund is distinct from x ->> 'grund' or coalesce(l.payload -> 'details', 'null'::jsonb) is distinct from coalesce(x -> 'details', 'null'::jsonb) then 'contenu'
        else 'ts' end as grund
    from public.app_state a, ${LISTE} x
    left join public.event_log l on l.quelle_key = 'verlauf' and l.idempotenz_key = 'verlauf:' || (x ->> 'id')
    where ${QUELLEN} and jsonb_typeof(x) = 'object' and not ${FEHLT("x")}
      and (l.id is null or l.aktion is distinct from x ->> 'aktion' or l.ref_text is distinct from x ->> 'ref'
        or l.vorher is distinct from x ->> 'vorher' or l.nachher is distinct from x ->> 'nachher' or l.grund is distinct from x ->> 'grund'
        or coalesce(l.payload -> 'details', 'null'::jsonb) is distinct from coalesce(x -> 'details', 'null'::jsonb)
        or ((x ->> 'ts') ~ '^\d{4}-\d{2}-\d{2}T' and coalesce(l.payload ->> 'ts_client', l.am::text)::timestamptz is distinct from (x ->> 'ts')::timestamptz))
    order by a.key, 2`,
  quellen: `select a.key, count(*) as n from public.app_state a, ${LISTE} x where ${QUELLEN} group by a.key order by a.key`,
  //  --aus-secours : les noms des fiches créées, relus au moment de la recopie (jamais imprimés).
  stammdaten: "select value from public.app_state where key = 'app:stammdaten'",
};
const DA = (id) => `select 1 from public.event_idempotenz where idempotenz_key = ${lit(`verlauf:${id}`)}`;
const SPUR = (id) => `select l.aktion, l.akteur::text as akteur from public.event_log l where l.idempotenz_key = ${lit(`verlauf:${id}`)}`;
const NOCH_DA = (key, id) => `select 1 from public.app_state a, ${LISTE} x where a.key = ${lit(key)} and x ->> 'id' = ${lit(id)}`;

async function r6(argv, { sqlTuer = null, freigabe = false, jetzt = () => new Date() } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  const pruefen = argOf("pruefen");
  if (argOf("lesen-aus")) refus("REFUS : R6 n'a pas de --lesen-aus : l'essai à blanc est le plan par défaut, en lecture seule. Rien n'est lu ni écrit.");
  if (pruefen && hatFlag("anwenden")) refus("REFUS : --pruefen ne fait que lire.");
  if (hatFlag("anwenden") && !(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  const akteurId = hatFlag("anwenden") ? akteurArg(argOf) : null;
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const ausSecours = argOf("aus-secours");
  if (ausSecours && pruefen) refus("REFUS : --aus-secours et --pruefen ne vont pas ensemble. Rien n'est lu.");
  const porte = porteOeffnen({ weltKurz, lesenAus: null, sqlTuer });
  if (pruefen) return r6Pruefen(porte, pruefen);
  if (ausSecours) return r6AusSecours(porte, { datei: ausSecours, weltKurz, argOf, hatFlag, freigabe, akteurId });

  const quellen = await porte.abfrage("quellen", R6_ABFRAGEN.quellen);
  const roh = (await porte.abfrage("fehlend", R6_ABFRAGEN.fehlend)).map((z) => ({ ...z, e: jsonOderNull(z.e) }));
  const plan = r6Plan(roh, { jetzt: jetzt() });
  const nichtObjekt = await porte.abfrage("nichtObjekt", R6_ABFRAGEN.nichtObjekt);
  const anders = await porte.abfrage("anders", R6_ABFRAGEN.anders);
  const gesamt = quellen.reduce((n, q) => n + Number(q.n || 0), 0);
  console.log(`\nR6 · monde « ${weltKurz} » · ${quellen.length} clé(s) du journal en texte, ${gesamt} entrée(s) · SANS trace dans event_log : ${roh.length} (aucun contenu imprimé)`);
  for (const [k, n] of r6Zaehlen(plan.zu)) console.log(`  + ${String(n).padStart(4)} × ${k}`);
  const jeKey = {};
  for (const x of plan.zu) jeKey[x.key] = (jeKey[x.key] || 0) + 1;
  for (const [k, n] of Object.entries(jeKey)) console.log(`    dans ${k} : ${n}`);
  const alt = plan.zu.filter((x) => x.alt);
  if (alt.length) console.log(`  ⓘ ${alt.length} entrée(s) de plus de 35 jours : la porte les date de maintenant (am), le ts d'origine reste dans payload.ts_client`);
  for (const b of plan.beiseite) console.log(`  ! de côté ${kurzId(b.id)} (${b.aktion ?? "?"}, ${b.key}) : ${b.grund}`);
  for (const f of plan.fehler) console.log(`  ! ${f}`);
  for (const z of nichtObjekt) console.log(`  ! de côté dans ${z.key} : ${z.n} entrée(s) qui ne sont pas des objets (ni recopiées ni montrées)`);
  //  Déjà présentes, autre contenu : nommées (id courte, aktion, ce qui diffère), jamais recopiées.
  //  En prod, des milliers dans les archives (une même id journalisée plusieurs fois) : un résumé par clé et motif, puis les 10 premières.
  if (anders.length) {
    const jeKeyGrund = {};
    for (const a of anders) { const k = `${a.key} · ${a.grund}`; jeKeyGrund[k] = (jeKeyGrund[k] || 0) + 1; }
    console.log(`  ! déjà présentes, contenu différent : ${anders.length} entrée(s), ${new Set(anders.map((a) => a.id)).size} id(s) — non recopiées`);
    for (const [k, n] of Object.entries(jeKeyGrund).sort()) console.log(`      ${String(n).padStart(6)} × ${k}`);
    for (const a of anders.slice(0, 10)) console.log(`  ! déjà présente, contenu différent ${kurzId(a.id)} (${a.aktion}, ${a.key}) : ${a.grund} — non recopiée`);
    if (anders.length > 10) console.log(`  ! … et ${anders.length - 10} autre(s) (comptées ci-dessus)`);
  }
  if (plan.fehler.length) refus(`REFUS : ${plan.fehler.length} id(s) à deux contenus (voir « ! »). Rien n'est écrit.`);
  const erwartet = argOf("erwartet");
  if (erwartet && !/^\d+$/.test(erwartet)) refus(`REFUS : --erwartet=${erwartet} n'est pas un entier (chiffres seulement). Rien n'est écrit.`);
  if (!erwartet) { if (hatFlag("anwenden")) refus(`REFUS : --erwartet=<n> est obligatoire pour écrire (${plan.zu.length} trace(s) à recopier). Rien n'est écrit.`); }
  else if (Number(erwartet) !== plan.zu.length) refus(`REFUS : ${plan.zu.length} trace(s) à recopier, --erwartet=${erwartet}. Rien n'est écrit.`);
  if (!hatFlag("anwenden")) { console.log(`\n${plan.zu.length} trace(s) à recopier dans event_log ; ${plan.beiseite.length} de côté. Rien n'a été écrit (essai à blanc). Ajouter --erwartet=${plan.zu.length} --akteur=<uuid> --anwenden pour appliquer.`); return; }
  if (!plan.zu.length) { console.log("Rien à recopier."); return; }

  await sichtBeweisen(porte, { freigabe });
  await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") });
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r6:${ts}`;
  //  La photo : QUELLES traces, d'où (le contenu reste dans sa clé : rien n'y est retiré).
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am: new Date().toISOString(), welt: weltKurz, von: akteurId,
    grund: "R6 : traces écrites dans le texte de state:eventlog, absentes de event_log (que l'app lit) ; recopiées par verlauf_anhaengen",
    eintraege: plan.zu.map((x) => ({ id: x.id, aktion: x.aktion, ts: x.ts, key: x.key, keys: x.keys })), beiseite: plan.beiseite.map((b) => ({ id: b.id, key: b.key, grund: b.grund })) });
  let neu = 0, bereits = 0;
  const fertig = [];
  for (const x of plan.zu) {
    const d = await verlaufAnhaengen(porte, akteurId, x.e, { schonGetan: `Recopiées : ${fertig.length}/${plan.zu.length}. Photo ${photoKey}. Rejouer est sans risque (idempotent par l'id).` });
    neu += Number(d.neu || 0); bereits += Number(d.bereits || 0);
    fertig.push(x.id);
  }
  console.log(`\nFait : ${neu} trace(s) recopiée(s)${bereits ? `, ${bereits} déjà présente(s) entre-temps (non recopiées)` : ""} ; state:eventlog n'est pas touché. Relecture : ${relecture("r6-verlauf-nachtragen.mjs", weltKurz, ts)}`);
}

//  --aus-secours=<fichier> : les traces d'un fichier de secours, recopiées par
//  la porte. Le plan d'abord (essai à blanc, lecture seule) ; --anwenden exige
//  --erwartet exact et l'akteur du fichier.
function erwartetPruefen(argOf, hatFlag, n) {
  const erwartet = argOf("erwartet");
  if (erwartet && !/^\d+$/.test(erwartet)) refus(`REFUS : --erwartet=${erwartet} n'est pas un entier (chiffres seulement). Rien n'est écrit.`);
  if (!erwartet) { if (hatFlag("anwenden")) refus(`REFUS : --erwartet=<n> est obligatoire pour écrire (${n} trace(s) à recopier). Rien n'est écrit.`); }
  else if (Number(erwartet) !== n) refus(`REFUS : ${n} trace(s) à recopier, --erwartet=${erwartet}. Rien n'est écrit.`);
}
async function r6AusSecours(porte, { datei, weltKurz, argOf, hatFlag, freigabe, akteurId }) {
  let s;
  try { s = JSON.parse(readFileSync(datei, "utf8")); } catch (e) { refus(`REFUS : le fichier de secours ${basename(String(datei))} ne se lit pas (${String(e && e.message ? e.message : e).slice(0, 120)}). Rien n'est écrit.`); }
  if (!s || typeof s !== "object" || !Array.isArray(s.spuren)) refus(`REFUS : ${basename(String(datei))} n'est pas un fichier de secours du Verlauf (pas de « spuren »). Rien n'est écrit.`);
  if (s.welt !== weltKurz) refus(`REFUS : le fichier de secours est du monde « ${s.welt} », --welt=${weltKurz}. Rien n'est écrit.`);
  //  tour 4 (n-3) : le fichier n'est pas cru sur parole. Sans akteur (uuid), on refuse plutôt que de deviner ;
  //  un champ à relire hors de la liste de l'outil (NAMENSFELDER) : le fichier a été retouché, refus.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s.akteur || ""))) refus(`REFUS : le fichier de secours ne nomme pas l'akteur de l'écriture (uuid) : refuser plutôt que deviner. Rien n'est écrit.`);
  for (const e of s.spuren) {
    const felder = e && e.namenAus ? e.namenAus.felder : null;
    if (felder == null) continue;
    const erlaubt = NAMENSFELDER[e.aktion] || [];
    if (!Array.isArray(felder) || !felder.length || felder.some((f) => !erlaubt.includes(f))) refus(`REFUS : ${kurzId(e.id)} (${e.aktion}) : namenAus.felder hors de la liste de l'outil (${erlaubt.join(", ") || "aucun"}) — fichier retouché. Rien n'est écrit.`);
  }
  const fiches = new Map();
  if (s.spuren.some((e) => e && e.namenAus)) {
    const z = await porte.abfrage("stammdaten", R6_ABFRAGEN.stammdaten);
    const sd = jsonOderNull(z[0] ? z[0].value : null);
    for (const m of (sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [])) if (m && m.id != null) fiches.set(String(m.id), m);
  }
  const zu = [], beiseite = [], schon = [];
  for (const e of s.spuren) {
    if (!e || typeof e !== "object" || Array.isArray(e) || !e.id || !e.aktion) { beiseite.push({ id: e && e.id, grund: "entrée illisible (ni id ni aktion)" }); continue; }
    const { namenAus, ...x } = e;
    if (namenAus) {
      const m = fiches.get(String(namenAus.fiche));
      if (!m || !String(m.name || "").trim()) { beiseite.push({ id: e.id, aktion: e.aktion, grund: `fiche ${namenAus.fiche} absente de app:stammdaten (le nom ne se relit pas)` }); continue; }
      for (const f of namenAus.felder || []) x[f] = m.name;
    }
    if ((await porte.abfrage(`da:${kurzId(e.id)}`, DA(e.id))).length) { schon.push(e); continue; }
    zu.push(x);
  }
  console.log(`\nR6 --aus-secours · monde « ${weltKurz} » · ${basename(String(datei))} (outil ${s.werkzeug || "?"}, photo ${s.photo || "?"}) : ${s.spuren.length} trace(s) ; à recopier ${zu.length}, déjà en base ${schon.length}, de côté ${beiseite.length} (aucun contenu imprimé)`);
  for (const x of zu) console.log(`  + ${kurzId(x.id)} ${x.aktion}`);
  for (const x of schon) console.log(`  = ${kurzId(x.id)} ${x.aktion} : déjà en base (non recopiée)`);
  for (const b of beiseite) console.log(`  ! de côté ${kurzId(b.id)} (${b.aktion ?? "?"}) : ${b.grund}`);
  erwartetPruefen(argOf, hatFlag, zu.length);
  if (!hatFlag("anwenden")) { console.log(`\n${zu.length} trace(s) à recopier. Rien n'a été écrit (essai à blanc). Ajouter --erwartet=${zu.length} --akteur=${s.akteur} --anwenden pour appliquer.`); return; }
  if (!zu.length) { console.log("Rien à recopier."); return; }
  if (String(s.akteur).toLowerCase() !== String(akteurId).toLowerCase()) refus(`REFUS : la trace porte l'akteur de l'écriture (${s.akteur}) ; --akteur=${akteurId} diffère. Rien n'est écrit.`);
  await sichtBeweisen(porte, { freigabe });
  await akteurPruefen(porte, akteurId, { testErlaubt: hatFlag("testkonto-erlaubt") });
  const vp = await verlaufProbe(porte, akteurId, zu);
  if (!vp.ok) refus(`REFUS : la trace « ${vp.aktion} » serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}. Rien n'est écrit, aucune photo n'est posée.`);
  const ts = zeitstempel(), photoKey = `${PHOTO_PREFIX}r6:${ts}`;
  await vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, { werkzeug: WERKZEUG, am: new Date().toISOString(), welt: weltKurz, von: akteurId,
    grund: `R6 --aus-secours : traces gardées dans ${basename(String(datei))} (photo de l'écriture ${s.photo || "?"}), recopiées par verlauf_anhaengen`,
    quelle: "secours", datei: basename(String(datei)),
    eintraege: zu.map((x) => ({ id: x.id, aktion: x.aktion, ts: x.ts ?? null, key: null, quelle: "secours" })), beiseite: beiseite.map((b) => ({ id: b.id ?? null, grund: b.grund })) });
  let neu = 0, bereits = 0;
  const fertig = [];
  for (const x of zu) {
    const d = await verlaufAnhaengen(porte, akteurId, x, { schonGetan: `Recopiées : ${fertig.length}/${zu.length}. Photo ${photoKey}. Rejouer est sans risque (idempotent par l'id).` });
    neu += Number(d.neu || 0); bereits += Number(d.bereits || 0);
    fertig.push(x.id);
  }
  console.log(`\nFait : ${neu} trace(s) recopiée(s) depuis le fichier de secours${bereits ? `, ${bereits} déjà présente(s) entre-temps` : ""} ; state:eventlog n'est pas touché. Relecture : ${relecture("r6-verlauf-nachtragen.mjs", weltKurz, ts)}`);
}

//  --pruefen : chaque trace de la photo existe dans event_log (par sa clé
//  d'idempotence) ; la source n'a pas été retirée (dit, pas un écart : la
//  rotation du journal en texte peut la déplacer).
async function r6Pruefen(porte, ts) {
  const photoKey = `${PHOTO_PREFIX}r6:${ts}`;
  const p = await photoFuerPruefen(porte, photoKey);
  const ecarts = [];
  let weg = 0;
  for (const x of p.eintraege || []) {
    const l = await porte.abfrage(`spur:${kurzId(x.id)}`, SPUR(x.id));
    if (l.length !== 1) ecarts.push(`${kurzId(x.id)} (${x.aktion}) : ${l.length} ligne(s) event_log, attendue 1`);
    else if (l[0].aktion !== x.aktion) ecarts.push(`${kurzId(x.id)} : la ligne event_log porte une autre aktion`);
    if (x.quelle !== "secours" && !(await porte.abfrage(`quelle:${kurzId(x.id)}`, NOCH_DA(x.key, x.id))).length) weg += 1;
  }
  if (weg) console.log(`  ⓘ ${weg} entrée(s) ne sont plus dans leur clé d'origine (rotation du journal en texte ; R6 n'y retire rien) — pas un écart`);
  console.log(`PRÜFUNG ${photoKey} : ${ecarts.length} écart(s) (${(p.eintraege || []).length} trace(s) recopiée(s))`);
  for (const e of ecarts) console.log(`  ✗ ${e}`);
  if (ecarts.length) refus("", 1);
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r6, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
