// ============================================================
//  SEPTEMBRE VIDÉ (06.11.2026) — UNE SEMAINE DU PLAN, OU CERTAINS DE SES
//  JOURS, VIDÉE PAR LE CHEMIN NORMAL. Outil frère de woche-ersetzen.mjs.
//
//  Ordre de le propriétaire, relayé par le coordinateur : « vider septembre dans
//  l'app », PAS le ramener au classeur. Jours : 01.09 → 30.09 (28-30.09
//  compris) ; octobre et novembre ne bougent pas. SEULEMENT LE PLAN : les
//  Kästen et les Schichten disparaissent de plan:week:<tag> ET des tables
//  plan_wochen / plan_bloecke (plan_woche_schreiben) ; state:ist, conf2, ln,
//  warueck, Tankbelege, Durchführung… restent tels quels, sans recalage ni
//  mise de côté. La forme vide est décidée dans src/lib/dispo/wocheLeeren.js
//  (sept jours : la semaine sans Kasten ; une partie : chaque Kasten garde son
//  rang, ses jours vidés deviennent des cases vides).
//
//  LE PATRON DE SÛRETÉ, celui de woche-ersetzen.mjs :
//    · argv imprimé, `--welt=prod|staging` obligatoire ;
//    · sans `--anwenden`, le plan s'imprime (avant → après par jour, ce que
//      portent les dimanches vidés, les clés dépendantes qui restent) ;
//    · `--anwenden` VERROUILLÉ dans le code (LEEREN_FREIGEGEBEN) jusqu'au
//      signal du coordinateur ;
//    · preuve que le rôle voit toute app_state ; ESSAI À BLANC côté serveur
//      (bloc DO annulé) ; sauvegarde fichier écrite puis relue ; PHOTO
//      backup:woche-ersetzen:<ts> insérée puis relue ; compare-and-swap ;
//      tables par plan_woche_schreiben ; trace « woche_geleert » au Verlauf ;
//    · `--pruefen=<ts>` relit (KV, tables, jours hors --tage) : 0 = 0 écart ;
//    · RETOUR par l'outil frère, même photo :
//        node scripts/dispo/woche-ersetzen.mjs --welt=… --wiederherstellen=<ts> [--probe|--anwenden]
//  Une semaine absente de plan:index ou du KV n'est PAS créée : c'est dit.
//  Jamais de DELETE : une semaine vide (ou des jours vides) s'ÉCRIT.
//
//  USAGE
//    node scripts/dispo/woche-leeren.mjs --welt=staging --montag=07.09
//    node scripts/dispo/woche-leeren.mjs --welt=staging --montag=31.08 --tage=1,2,3,4,5,6 [--anwenden]
//    node scripts/dispo/woche-leeren.mjs --welt=staging --pruefen=<ts>
//  Codes : 0 plan / écriture / 0 écart ; 1 le monde a bougé, un écart, une
//  écriture a échoué ; 2 arguments, accès, refus : rien n'est touché.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import process from "node:process";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";
import { secoursSchreiben, sicherungsOrdnerFehlt } from "../lib/verlaufSecours.mjs";   // relecture R6 tour 3 (m-5, m-6)
import { refs, sql } from "../v10/balayage/sql-mondes.mjs";
import { unpackWeek } from "../../src/lib/woche.js";
import { ohneStand } from "../../src/lib/planStand.js";
import { verlaufEintrag } from "../v10/balayage/excel-import-zuruecknehmen.mjs";
import { verlaufAnhaengen, verlaufPorte, verlaufProbe, akteurPruefen, Ende as RahmenEnde } from "../reparatur/_rahmen.mjs";
import { tageLesen, EINSATZ_FAMILIEN, PERSONEN_FAMILIEN, KASTEN_FAMILIEN, WERT_FAMILIEN } from "../../src/lib/dispo/wocheUmschluesseln.js";
import { wocheLeeren, tageZaehlen, tagInhalt, ausserhalbGleich, rohAbweichungen, ersterUnterschied, tagGeplant } from "../../src/lib/dispo/wocheLeeren.js";
import { planTabellenSchreiben, planTabellenSaetze } from "./plan-tabellen.mjs";
import { appStateCas, appStateAnlegen, sichtLesen, abweichungen } from "./woche-ersetzen.mjs";

//  Le seul déverrouillage de --anwenden : ce booléen, changé par un commit
//  au signal du coordinateur. (Le banc passe `freigabe` à main.)
export const LEEREN_FREIGEGEBEN = false;
const WERKZEUG = "woche-leeren";
const PHOTO_PREFIX = "backup:woche-ersetzen:";
const REF_NAME = { prod: "production", staging: "staging" };
const GRUND = "ordre de le propriétaire du 06.11.2026 : vider septembre dans l'app (le plan seulement)";
/** Ce qui reste tel quel : relu pour le dire, jamais écrit. */
export const ABHAENGIG = Object.freeze([...new Set([...EINSATZ_FAMILIEN, ...PERSONEN_FAMILIEN, "state:warueck", ...KASTEN_FAMILIEN, ...WERT_FAMILIEN])]);
const TAGNAME = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;
const jsonOderNull = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };
class Ende extends Error { constructor(code, text) { super(text); this.code = code; } }
const halt = (code, text) => { throw new Ende(code, text); };

/** La sauvegarde fichier, écrite puis RELUE ; refus si elle ne se relit pas à l'identique. */
export function sicherungSchreiben(pfad, inhalt, { lesen = (f) => readFileSync(f, "utf8") } = {}) {
  mkdirSync(dirname(pfad), { recursive: true });
  const text = JSON.stringify(inhalt);
  writeFileSync(pfad, text, "utf8");
  let relu;
  try { relu = lesen(pfad); } catch (e) { halt(1, `REFUS : la sauvegarde ${pfad} ne se relit pas (${e && e.message ? e.message : e}). Rien n'est écrit.`); }
  if (relu !== text) halt(1, `REFUS : la sauvegarde ${pfad} ne se relit pas à l'identique. Rien n'est écrit.`);
}

/** Les deux faits que le plan doit pouvoir dire : aucune ligne supprimée en
 *  base (aucun Kasten retiré, aucun jour ni rang de ligne en moins), aucune
 *  Baustelle créée (le premier titre et l'adresse de chaque Kasten, qui font
 *  sa clé baustelle_schluessel, sont inchangés). */
export function strukturFakten(alt, neu) {
  const ab = (alt && alt.blocks) || [], nb = (neu && neu.blocks) || [];
  const erster = (b) => { const x = ((b && b.t) || []).find((y) => String(y == null ? "" : y).trim()); return String(x == null ? "" : x).trim(); };
  const weniger = ab.filter((b, i) => nb[i] && (((nb[i].d || []).length < (b.d || []).length) || ((nb[i].p || []).length < (b.p || []).length)
    || (b.p || []).some((row, pi) => (row || []).some((c, d) => Array.isArray(c) && !Array.isArray(((nb[i].p || [])[pi] || [])[d]))))).length;
  //  La clé baustelle_schluessel(titre, a) vient du premier titre, sinon de
  //  `a`. Option B (06.11) : un Kasten fantôme passe son titre dans `a` (titres
  //  vidés) — même source de clé, même Baustelle. Tout autre changement de `a`
  //  sous un titre reste compté (prudence ; le garde brut le refuse déjà).
  const quelle = (b) => erster(b) || String((b && b.a) || "").trim();
  const aAnders = (b, c) => String(b.a || "").trim() !== String(c.a || "").trim();
  const neueBaustellen = ab.filter((b, i) => nb[i] && (quelle(b) !== quelle(nb[i]) || (aAnders(b, nb[i]) && !!erster(nb[i])))).length;
  const adressen = ab.filter((b, i) => nb[i] && aAnders(b, nb[i]) && !erster(nb[i]) && quelle(b) === quelle(nb[i])).length;
  //  Le Papierkorb (enveloppe plan_woche_schreiben, ext21) : un ancien Kasten
  //  dont AUCUNE sid ne revient est déposé (copie récupérable, pas une
  //  suppression) ; un jour vidé n'a plus de sid, donc pas de dépôt « tag ».
  const sids = (b) => ((b && b.d) || []).map((x) => (Array.isArray(x) ? String(x[13] == null ? "" : x[13]).trim() : "")).filter(Boolean);
  const neuSids = new Set(nb.flatMap(sids));
  const neuTag = new Map(nb.flatMap((b) => ((b && b.d) || []).filter((x) => Array.isArray(x) && String(x[13] == null ? "" : x[13]).trim()).map((x) => [String(x[13]).trim(), x])));
  const kaesten = ab.filter((b) => sids(b).length && !sids(b).some((x) => neuSids.has(x))).length;
  //  Un jour planifié dont la sid revient non planifié : un dépôt « tag ».
  const tage = ab.flatMap((b) => ((b && b.d) || []).filter((x) => Array.isArray(x) && tagGeplant(x) && neuTag.has(String(x[13] == null ? "" : x[13]).trim()) && !tagGeplant(neuTag.get(String(x[13]).trim())))).length;
  const papierkorb = kaesten + tage;
  return { kaestenVorher: ab.length, kaestenNachher: nb.length, geloescht: (ab.length > nb.length ? ab.length - nb.length : 0) + weniger, neueBaustellen, adressen, papierkorb };
}

// ------------------------------------------------------------
//  06.11 (relecture du delta c6832cc97, BLOQUANT) — LES TABLES DES JOURS
//  GARDÉS. Le noyau plan_woche_schreiben réécrit TOUS les jours d'un Kasten
//  modifié dès qu'une valeur DÉRIVÉE diffère (id MA résolu, von/bis…) : un
//  jour gardé identique dans le KV peut changer dans les tables. L'essai à
//  blanc joue donc le KV ET plan_woche_schreiben dans UN bloc annulé, et
//  compare to_jsonb de chaque Schicht et de chaque ligne de personnel des
//  jours gardés avant/après. Tout écart = refus, premier écart nommé.
// ------------------------------------------------------------
export const TABELLEN_OK = "OKT_PROBE_OK", TABELLEN_DIFF = "OKT_PROBE_DIFF", TABELLEN_FEHLER = "OKT_PROBE_TABELLEN";
const ALLE_TAGE = [0, 1, 2, 3, 4, 5, 6];
/** L'expression SQL (jsonb) des tables des jours HORS `tage` : { schichten: {source_key: row}, zeilen: {…} }. */
export function tabellenStandSql(tag, tage) {
  const gardes = ALLE_TAGE.filter((d) => !tage.includes(d));
  const arr = gardes.length ? `array[${gardes.join(",")}]::int[]` : "'{}'::int[]";
  return `(select jsonb_build_object(
    'schichten', coalesce((select jsonb_object_agg(s.source_key, to_jsonb(s)) from public.schichten s join public.plan_wochen w on w.id = s.woche_id where w.tag = ${sqlText(tag)} and s.wochentag = any(${arr})), '{}'::jsonb),
    'zeilen', coalesce((select jsonb_object_agg(coalesce(z.source_key, z.id::text), to_jsonb(z)) from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id where w.tag = ${sqlText(tag)} and s.wochentag = any(${arr})), '{}'::jsonb)))`;
}
/** L'essai à blanc complet : CAS du KV, plan_woche_schreiben (claims de `akteurId`), comparaison des jours gardés, puis annulation. */
export function tabellenProbeSql({ key, wert, version, tag, tage, akteurId }) {
  const claims = sqlText(JSON.stringify({ sub: String(akteurId), role: "authenticated" }));
  const stand = tabellenStandSql(tag, tage);
  const body = `declare n int; v_vor jsonb; v_nach jsonb; v_g jsonb; v_r jsonb; v_teil text; v_k text; v_a jsonb; v_b jsonb; v_c text;
begin
  v_vor := ${stand};
  update public.app_state set value = ${sqlText(wert)}, version = ${Number(version) + 1}, updated_at = now() where key = ${sqlText(key)} and version = ${Number(version)};
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'OKT_PROBE_KOLLISION %', ${sqlText(key)}; end if;
  perform set_config('request.jwt.claims', ${claims}, true);
  v_g := public.plan_woche_lesen(${sqlText(tag)}) -> 'gelesen';
  v_r := public.plan_woche_schreiben(${sqlText(tag)}, ${sqlText(wert)}::jsonb, v_g);
  if coalesce((v_r ->> 'ok')::boolean, false) is not true then raise exception '${TABELLEN_FEHLER} %', coalesce(v_r ->> 'code', '?'); end if;
  v_nach := ${stand};
  foreach v_teil in array array['schichten', 'zeilen'] loop
    select coalesce(a.key, b.key), a.value, b.value into v_k, v_a, v_b
      from jsonb_each(v_vor -> v_teil) a full join jsonb_each(v_nach -> v_teil) b on a.key = b.key
     where a.value is distinct from b.value order by 1 limit 1;
    if v_k is not null then
      select string_agg(e.key, ',' order by e.key) into v_c
        from (select key from jsonb_each(coalesce(v_a, '{}'::jsonb)) union select key from jsonb_each(coalesce(v_b, '{}'::jsonb))) e
       where (v_a -> e.key) is distinct from (v_b -> e.key);
      raise exception '${TABELLEN_DIFF} % % · %', v_teil, v_k, coalesce(v_c, case when v_a is null then 'ligne nouvelle' else 'ligne disparue' end);
    end if;
  end loop;
  raise exception '${TABELLEN_OK}';
end`;
  if (body.includes("$okt_tab$")) throw new Error("une valeur contient le délimiteur de l'essai à blanc");
  return `do $okt_tab$\n${body}\n$okt_tab$`;
}
/** Rend { ok } | { ok:false, diff } | { ok:false, fehler }. */
export async function tabellenProbe(sqlFn, welt, args) {
  let q;
  try { q = tabellenProbeSql(args); } catch (e) { return { ok: false, fehler: e.message }; }
  try { await sqlFn(welt, q); }
  catch (e) {
    const m = e && e.message ? e.message : String(e);
    if (m.includes(TABELLEN_OK)) return { ok: true };
    const d = new RegExp(`${TABELLEN_DIFF} ([^"\\n]*)`).exec(m);
    return d ? { ok: false, diff: d[1].trim() } : { ok: false, fehler: m };
  }
  return { ok: false, fehler: "l'essai à blanc s'est terminé sans son exception d'annulation" };
}

async function leeren(argv, { sqlTuer = null, freigabe = false, leerenTuer = null } = {}) {
  const argOf = (nom) => { const a = argv.find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };
  const hatFlag = (nom) => argv.includes(`--${nom}`);
  const pruefenTs = argOf("pruefen");
  if (pruefenTs && hatFlag("anwenden")) halt(2, "REFUS : --pruefen ne fait que lire ; --anwenden y est interdit. Rien n'est lu.");
  if (hatFlag("anwenden") && !(LEEREN_FREIGEGEBEN || freigabe)) halt(2, "REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (LEEREN_FREIGEGEBEN = false). Rien n'est lu ni écrit.");
  //  06.11 (relecture R6 tour 3, m-5) : la sauvegarde et le fichier de secours vont HORS du dépôt ; sans JOSAN_SICHERUNG_DIR, refus avant toute écriture.
  if (hatFlag("anwenden")) { const fehlt = sicherungsOrdnerFehlt(); if (fehlt) halt(2, fehlt); }
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) halt(2, "REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const welt = REF_NAME[weltKurz];
  const SQL = sqlTuer || sql;
  if (!sqlTuer && !refs[welt]) halt(2, `REFUS : aucune référence pour « ${welt} » dans le .env du dépôt.`);
  const lesen = async (key) => {
    let l;
    try { l = await SQL(welt, `select value, version from public.app_state where key = ${sqlText(key)}`); }
    catch (e) { halt(2, `REFUS : lecture de ${key} impossible (${e && e.message ? e.message : e}). Rien n'est écrit.`); }
    if (!Array.isArray(l)) halt(2, `REFUS : lecture de ${key} illisible. Rien n'est écrit.`);
    return l.length ? { value: l[0].value, version: l[0].version } : null;
  };
  if (pruefenTs) return pruefen({ SQL, welt, lesen, ts: pruefenTs, akteurAusArgv: argOf("akteur") });

  const montag = argOf("montag");
  if (!/^\d{2}\.\d{2}$/.test(montag)) halt(2, "REFUS : --montag=JJ.MM (le lundi de la semaine, par ex. 07.09).");
  let tage;
  try { tage = argOf("tage") ? [...tageLesen(argOf("tage"))].sort() : [0, 1, 2, 3, 4, 5, 6]; }
  catch (e) { halt(2, `REFUS : --tage=<liste de 0..6, lundi = 0> : ${e.message}`); }

  //  L'ÉTIQUETTE se LIT dans l'index ; une semaine absente n'est pas créée.
  const index = await lesen("plan:index");
  const idx = jsonOderNull(index && index.value);
  const tags = Array.isArray(idx) ? idx : (idx && Array.isArray(idx.tags) ? idx.tags : []);
  const treffer = tags.map(String).filter((x) => x.startsWith(`${montag}-`));
  if (treffer.length > 1) halt(2, `REFUS : ${treffer.length} étiquettes commencent par « ${montag}- » dans plan:index (${treffer.join(", ")}).`);
  if (!treffer.length) { console.log(`SEMAINE ABSENTE : aucune étiquette « ${montag}-… » dans plan:index. Rien n'est créé, rien n'est écrit.`); return; }
  const tag = treffer[0], key = `plan:week:${tag}`;
  const jetzt = await lesen(key);
  if (!jetzt || jsonOderNull(jetzt.value) == null) { console.log(`SEMAINE ABSENTE : ${key} n'existe pas dans le KV (l'index la nomme). Rien n'est créé, rien n'est écrit.`); return; }
  const altGepackt = jsonOderNull(jetzt.value);
  //  `leerenTuer` : la porte du banc seulement (une forme fautive, pour prouver les gardes).
  const neu = (leerenTuer || wocheLeeren)(altGepackt, tage);
  const T = new Set(tage);

  //  LE PLAN.
  console.log(`\nVIDER ${key} · monde « ${weltKurz} » · version ${jetzt.version} · jours ${tage.map((d) => TAGNAME[d]).join(", ")}${T.size === 7 ? " (la semaine entière : chaque Kasten reste, vidé sur place)" : " (chaque Kasten garde son rang)"}`);
  const vor = tageZaehlen(altGepackt), nach = tageZaehlen(neu);
  for (const d of [0, 1, 2, 3, 4, 5, 6]) {
    console.log(`  ${T.has(d) ? "×" : "="} ${TAGNAME[d].padEnd(9)} Schichten ${vor[d].schichten} → ${nach[d].schichten} · affectations ${vor[d].personen} → ${nach[d].personen} · matériel ${vor[d].material} → ${nach[d].material}${T.has(d) ? "" : " (hors --tage : inchangé)"}`);
  }
  if (T.has(6)) {
    const so = tagInhalt(altGepackt, 6);
    console.log(`  CE QUE PORTE LE DIMANCHE (vidé) : ${so.length ? "" : "rien"}`);
    for (const x of so) console.log(`    · Kasten ${x.bi} « ${x.titel || "—"} » ${x.uhrzeit || "sans heure"} · ${x.personen} affectation(s)${x.aktiv ? "" : " (sans Schicht)"}`);
  }
  //  Deux gardes : la forme stockée identique À L'OCTET hors des jours vidés
  //  (premier chemin JSON imprimé), et la lecture case par case.
  const roh = rohAbweichungen(altGepackt, neu, tage);
  if (roh.length) halt(2, `REFUS : la forme vidée change la forme stockée hors des jours vidés ; premier écart : ${roh[0]}${roh.length > 1 ? ` (+${roh.length - 1} : ${roh.slice(1, 6).join(", ")}${roh.length > 6 ? ", …" : ""})` : ""}. Rien n'est écrit.`);
  const fehler = ausserhalbGleich(altGepackt, neu, tage);
  if (fehler.length) halt(2, `REFUS : la forme vidée change des jours hors --tage (${fehler.join(" ; ")}). Rien n'est écrit.`);
  console.log(`  hors des jours vidés : forme stockée identique à l'octet (${T.size === 7 ? "semaine entière : tag, monday, a, rn, Kästen" : "t, d, p, m gardé, a, rn"} ; seul écart admis : \`a\` vide → premier titre, sur les Kästen fantômes)`);
  const fakt = strukturFakten(altGepackt, neu);
  console.log(`  tables : ${fakt.geloescht} ligne(s) supprimée(s) (Kästen ${fakt.kaestenVorher} → ${fakt.kaestenNachher}, jours et lignes mis à jour sur place) · ${fakt.neueBaustellen} Baustelle(s) créée(s) (source de la clé de chaque Kasten inchangée) · ${fakt.adressen} Kasten(s) fantôme(s) dont le titre passe dans l'adresse (même Baustelle ; la matrice des distances, bouton Start, peut géocoder ce nom ; le retour remet l'adresse vide)`);
  console.log(`  Papierkorb : ${fakt.papierkorb} dépôt(s) prévu(s) par le serveur (Kasten dont aucune sid ne revient, jour planifié revenu non planifié ; copie récupérable, le retour ne les retire pas)`);
  if (fakt.papierkorb) halt(2, `REFUS : le serveur déposerait ${fakt.papierkorb} élément(s) au Papierkorb (la forme de cette semaine n'est pas celle de la prod mesurée). Rien n'est écrit.`);
  if (fakt.geloescht || fakt.neueBaustellen) halt(2, `REFUS : la forme vidée ferait supprimer ${fakt.geloescht} ligne(s) ou créer ${fakt.neueBaustellen} Baustelle(s). Rien n'est écrit.`);
  //  Les clés dépendantes : relues pour être DITES, jamais écrites.
  const abh = {};
  const motif = new RegExp(`^${tag.replace(/\./g, "\\.")}_\\d+_(\\d)_`);
  for (const k of ABHAENGIG) {
    const r = await lesen(k);
    abh[k] = r ? r.version : null;
    const v = jsonOderNull(r && r.value);
    const n = v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).filter((x) => { const m = motif.exec(x); return m && T.has(Number(m[1])); }).length : 0;
    if (n) console.log(`  ⓘ ${k} : ${n} entrée(s) des jours vidés RESTENT telles quelles (ordre : le plan seulement)`);
  }
  if (JSON.stringify(neu) === JSON.stringify(altGepackt)) { console.log("\nDéjà vide sur ces jours : rien à écrire."); return; }
  //  L'essai à blanc des TABLES (KV + plan_woche_schreiben, annulés) : avec
  //  --probe dans le plan, toujours avant --anwenden.
  const wert = JSON.stringify(neu);
  let akteurId = null;
  //  06.11 (relecture R6, « A/B/C ») : la trace, construite AVANT toute
  //  écriture et éprouvée à blanc par la porte ; et sa variante qui dit
  //  l'échec des tables (posée à sa place si les tables échouent).
  const schichtenVor = vor.reduce((n, x) => n + x.schichten, 0), schichtenNach = nach.reduce((n, x) => n + x.schichten, 0);
  const spurBasis = { ref: { tags: [tag], tage }, grund: GRUND, vorher: `${tag}:${schichtenVor}`, nachher: `${tag}:${schichtenNach}` };
  const spurDetails = `${tag} vidée (${tage.map((d) => TAGNAME[d]).join(", ")}) : ${schichtenVor} → ${schichtenNach} Schichten ; le plan seulement`;
  let spurOk = null, spurFehl = null;
  if (hatFlag("probe") || hatFlag("anwenden")) {
    //  L'akteur est NOMMÉ (--akteur), vérifié (existe, actif, pas un compte de test) — jamais « le premier master ».
    akteurId = await akteurGenannt(argOf("akteur"), SQL, welt);
    const pr = await tabellenProbe(SQL, welt, { key, wert, version: jetzt.version, tag, tage, akteurId });
    if (pr.diff) halt(2, `REFUS : tables hors jours : le noyau réécrirait un jour gardé ; premier écart : ${pr.diff}. Rien n'est écrit.`);
    if (!pr.ok) halt(2, `REFUS : l'essai à blanc est refusé par la base : ${pr.fehler}\n  Rien n'est écrit, aucune photo n'est posée.`);
    console.log(`  essai à blanc (KV + plan_woche_schreiben, annulés) : accepté · tables hors jours : identiques (to_jsonb des schichten et schicht_zeilen des jours gardés)`);
    spurOk = verlaufEintrag({ aktion: "woche_geleert", ...spurBasis, details: `${spurDetails} ; photo à venir` });
    spurFehl = verlaufEintrag({ aktion: "woche_geleert_tabellen_nicht", ...spurBasis, details: `${spurDetails} : le KV EST vidé, les tables NE le sont PAS ; photo à venir` });
    const vp = await verlaufProbe(verlaufPorte(SQL, welt), akteurId, [spurOk, spurFehl]);
    if (!vp.ok) halt(2, `REFUS : la trace « ${vp.aktion} » serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}\n  Rien n'est écrit, aucune photo n'est posée.`);
    console.log("  essai à blanc de la trace (verlauf_anhaengen, annulé) : acceptée");
  } else console.log("  tables hors jours : NON éprouvées sans --probe (essai à blanc côté serveur : KV + plan_woche_schreiben, annulés)");
  if (!hatFlag("anwenden")) { console.log("\nRien n'a été écrit. Ajouter --anwenden pour appliquer."); return; }

  //  L'ÉCRITURE.
  const nochmal = await lesen(key);
  if (!nochmal || Number(nochmal.version) !== Number(jetzt.version)) halt(1, `REFUS : ${key} a bougé pendant le plan (version ${jetzt.version} → ${nochmal && nochmal.version}). Rien n'est écrit.`);
  const sicht = await sichtLesen(SQL, welt);
  if (!sicht.beweis) halt(2, `REFUS : le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la table app_state${sicht.fehler ? ` (${sicht.fehler})` : ""}. Rien n'est écrit.`);
  //  Les tables des jours gardés, telles qu'avant : dans la photo, pour --pruefen.
  const tabellenVorher = jsonOderNull(((await SQL(welt, `select ${tabellenStandSql(tag, tage)} as j`))[0] || {}).j);
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const sicherung = sicherungZiel(`WOCHE-LEEREN-SAUVEGARDE-${weltKurz}-${ts}.json`);
  sicherungSchreiben(sicherung, { am: new Date().toISOString(), welt: weltKurz, key, version: jetzt.version, value: jetzt.value });
  console.log(`  sauvegarde fichier : ${sicherung}`);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const photo = { am: new Date().toISOString(), welt: weltKurz, werkzeug: WERKZEUG, grund: GRUND, tags: [tag], von: akteurId,
    pruefung: { montag, tage: tage.join(","), versionen: { [key]: jetzt.version, ...abh }, tabellenVorher },
    schluessel: { [key]: { value: jetzt.value, version: jetzt.version } } };
  await appStateAnlegen(SQL, welt, photoKey, JSON.stringify(photo));
  const rp = jsonOderNull((await lesen(photoKey) || {}).value);
  if (!rp || !rp.schluessel || !rp.schluessel[key] || rp.schluessel[key].value !== jetzt.value) halt(1, `REFUS : la photo ${photoKey} ne se relit pas. AUCUNE écriture.`);
  console.log(`  Photo ${photoKey} écrite ET relue.`);
  try { await appStateCas(SQL, welt, key, wert, jetzt.version); }
  catch (e) { halt(1, `ÉCHEC : ${e && e.message ? e.message : e}. Rien d'autre n'est écrit ; photo ${photoKey}.`); }
  //  Le compare-and-swap RELU : la valeur écrite, à la version suivante.
  //  06.11 (relecture R6 tour 3, n-1) : le CAS a répondu « écrit » — à partir
  //  d'ici, AUCUNE sortie avant la trace. Une relecture qui échoue ou ne colle
  //  pas (l'app a réécrit la clé, ou le réseau est tombé) : les tables ne sont
  //  PAS touchées, la trace dit « woche_geleert_tabellen_nicht », sinon le
  //  secours, puis rc 1 avec un message qui dit que le KV EST vidé.
  let relFehler = null;
  try {
    const l = await SQL(welt, `select value, version from public.app_state where key = ${sqlText(key)}`);
    const nachCas = Array.isArray(l) && l.length ? { value: l[0].value, version: l[0].version } : null;
    if (!nachCas || nachCas.value !== wert || Number(nachCas.version) !== Number(jetzt.version) + 1) relFehler = `${key} ne se relit pas comme écrite (version ${nachCas ? nachCas.version : "absente"}, attendue ${Number(jetzt.version) + 1})`;
    else console.log(`  · ${key} vidée (relue, version ${nachCas.version})`);
  } catch (e) { relFehler = `relecture de ${key} impossible (${e && e.message ? e.message : e})`; }
  if (relFehler) console.error(`ATTENTION : ${relFehler}. Le compare-and-swap a répondu « écrit » : le KV EST vidé (ou réécrit depuis par l'app) ; les tables ne sont PAS touchées.`);
  let tabellenOk = false;
  if (!relFehler) try {
    const r = await planTabellenSchreiben(SQL, welt, tag, neu, akteurId);
    tabellenOk = r.ok;
    if (r.ok) console.log(`  · plan_wochen/plan_bloecke ${tag} : écrites (plan_woche_schreiben)`);
    else console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${r.code}). Le KV l'est.`);
  } catch (e) { console.error(`ATTENTION : les tables de ${tag} ne sont PAS écrites (${e && e.message ? e.message : e}). Le KV l'est.`); }
  //  La trace PAR LA PORTE DE L'APP (read_from.verlauf = tables : le Verlauf se
  //  lit dans event_log), éprouvée avant l'écriture. Tables en échec : PAS de
  //  « woche_geleert » — la trace dit l'échec (« woche_geleert_tabellen_nicht »),
  //  et rc 1. Une trace qui manque : ÉCHEC rc 1, avec relecture et retour.
  const relecture = `Relecture : node scripts/dispo/woche-leeren.mjs --welt=${weltKurz} --pruefen=${ts}`;
  const retour = `Retour possible : node scripts/dispo/woche-ersetzen.mjs --welt=${weltKurz} --wiederherstellen=${ts} --anwenden --akteur=${akteurId}`;
  const spur0 = tabellenOk ? spurOk : spurFehl;
  const spur = { ...spur0, details: spur0.details.replace("photo à venir", `photo ${photoKey}${relFehler ? ` ; relecture du KV non conforme : ${relFehler}` : ""}`) };
  try {
    await verlaufAnhaengen(verlaufPorte(SQL, welt), akteurId, spur,
      { schonGetan: `La semaine EST vidée${tabellenOk ? "" : " (KV seulement, les tables NE le sont PAS)"} ; photo ${photoKey}. ${relecture}. ${retour}` });
  } catch (e) {
    //  06.11 (relecture R6 tour 3, m-6) : le même fichier de secours que woche-ersetzen (hors du dépôt, recopié par R6 --aus-secours).
    const fehler = e && e.message ? e.message : String(e);
    try { secoursSchreiben({ weltKurz, ts, werkzeug: WERKZEUG, akteur: akteurId, photo: photoKey, fehler, spuren: [spur] }); }
    catch (x) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${x && x.message ? x.message : x}). Trace attendue : ${spur.id} ${spur.aktion}`); }
    halt(1, `ÉCHEC : la semaine EST vidée, mais sa trace au Verlauf manque (fichier de secours ci-dessus). ${relecture}. ${retour}`);
  }
  console.log(`\nFait. ${relecture}`);
  console.log(retour);
  if (relFehler) halt(1, `ÉCHEC : ${relFehler}. Le KV EST vidé (le compare-and-swap a répondu « écrit »), les tables ne sont PAS touchées ; la trace posée au Verlauf le dit (woche_geleert_tabellen_nicht). Photo ${photoKey}. ${retour}`);
  if (!tabellenOk) halt(1, "Les tables ne suivent pas le KV : voir ATTENTION ci-dessus. La trace posée au Verlauf le dit (woche_geleert_tabellen_nicht).");
}

/** 06.11 (relecture R6, « C ») : l'akteur NOMMÉ, vérifié par akteurPruefen (existe,
 *  actif, pas un compte de test) ; un refus du cadre devient un refus de l'outil. */
async function akteurGenannt(id, SQL, welt) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || ""))) halt(2, "REFUS : --akteur=<uuid> est obligatoire pour écrire ou éprouver les tables (le profil qui porte l'écriture, nommé — plus de « premier master »). Rien n'est écrit.");
  try { return await akteurPruefen(verlaufPorte(SQL, welt), String(id).toLowerCase()); }
  catch (e) { if (e instanceof RahmenEnde) halt(e.code || 2, e.message); throw e; }
}

/** --pruefen=<ts> : LECTURE SEULE. KV, tables (plan_woche_lesen), jours hors --tage. */
async function pruefen({ SQL, welt, lesen, ts, akteurAusArgv = "" }) {
  const sicht = await sichtLesen(SQL, welt);
  if (!sicht.beweis) halt(2, `REFUS : le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la base. Rien n'est comparé.`);
  const photoKey = `${PHOTO_PREFIX}${ts}`;
  const p = jsonOderNull((await lesen(photoKey) || {}).value);
  if (!p || p.werkzeug !== WERKZEUG || !p.schluessel || !p.pruefung) halt(2, `REFUS : ${photoKey} est absente ou n'est pas une photo de ${WERKZEUG}. Rien n'est comparé.`);
  const [key] = Object.keys(p.schluessel), tag = key.slice("plan:week:".length);
  const vorher = jsonOderNull(p.schluessel[key].value), tage = p.pruefung.tage;
  const soll = wocheLeeren(vorher, tage);
  const ecarts = [];
  const woche = (v) => ohneStand(unpackWeek(jsonOderNull(v) || {}));
  const diff = (wo, a, b) => { for (const x of abweichungen(a, b)) ecarts.push(`${wo} ${x.pfad} : attendu ${JSON.stringify(x.soll)}, lu ${JSON.stringify(x.ist)}`); };
  const wk = await lesen(key);
  if (!wk || Number(wk.version) !== Number(p.schluessel[key].version) + 1) ecarts.push(`${key} : version ${wk ? wk.version : "absente"}, attendue ${Number(p.schluessel[key].version) + 1} (une seule écriture, celle de l'outil)`);
  const kv = wk ? jsonOderNull(wk.value) : null;
  diff(`${key} (KV)`, woche(soll), kv ? woche(kv) : null);
  for (const f of ausserhalbGleich(vorher, kv, tage)) ecarts.push(`${key} (KV) hors --tage : ${f}`);
  const brut = ersterUnterschied(soll, kv);
  if (brut) ecarts.push(`${key} (KV, forme stockée) : premier écart à ${brut}`);
  //  Les tables relues au nom du profil qui a écrit (nommé dans la photo), ou de --akteur.
  const ak = { id: p.von || akteurAusArgv };
  if (!ak.id) ecarts.push(`${key} (plan_woche_lesen) : la photo ne nomme pas son akteur ; ajouter --akteur=<uuid> pour lire les tables`);
  else {
    const r = jsonOderNull(((await SQL(welt, planTabellenSaetze(tag, soll, ak.id).lesen))[0] || {}).r);
    diff(`${key} (plan_woche_lesen)`, woche(soll), r && r.woche ? woche(r.woche) : null);
  }
  //  Les tables des jours gardés : to_jsonb identiques à celles de la photo.
  if (p.pruefung.tabellenVorher) {
    const jetztTab = jsonOderNull(((await SQL(welt, `select ${tabellenStandSql(tag, String(tage).split(",").filter(Boolean).map(Number))} as j`))[0] || {}).j);
    const u = ersterUnterschied(p.pruefung.tabellenVorher, jetztTab);
    if (u) ecarts.push(`tables hors jours : premier écart à ${u}`);
  } else ecarts.push("tables hors jours : la photo ne porte pas leur état d'avant");
  console.log(`PRÜFUNG ${photoKey} : ${key}, jours ${tage}`);
  //  Les clés dépendantes : l'outil ne les écrit pas. Une version qui a bougé
  //  est une écriture de l'app depuis : DITE, pas comptée.
  for (const [k, v] of Object.entries(p.pruefung.versionen || {})) {
    if (k === key) continue;
    const j = await lesen(k);
    if ((j ? j.version : null) !== v) console.log(`  ⓘ ${k} : version ${v ?? "absente"} → ${j ? j.version : "absente"} (écrite depuis par l'app ; l'outil ne l'écrit pas)`);
  }
  console.log(`  ${ecarts.length} écart(s)`);
  for (const e of ecarts) console.log(`  ✗ ${e}`);
  if (ecarts.length) halt(1, "");
}

/** Lance l'outil : argv imprimé, `Ende` traduit en code de sortie. */
export async function main(argv = process.argv.slice(2), opts = {}) {
  console.log(`argv : ${argv.join(" ")}`);
  try { await leeren(argv, opts); return 0; }
  catch (e) {
    if (e instanceof Ende) { if (e.message) (e.code === 0 ? console.log : console.error)(e.message); return e.code; }
    console.error(`ÉCHEC : ${e && e.message ? e.message : e}`); return 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
