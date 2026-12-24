// ============================================================
//  V2-RECETTE · LOT 2 (18.12.2026) — R33 (concept §18.3) dans un ENVIRONNEMENT DE RECETTE : la base entière (arbre
//  complet des migrations, PGlite, monde de banc m2-s-droits/_welt.js), `app_config.read_from` simulé.
//  « Désactiver le module V2 pendant un exercice puis tester les clés de domaine indisponibles → parcours historique
//    préservé ; aucun nouveau geste automatique non autorisé ; opérations déjà parties encore vérifiables. »
//   ① exercice en cours, V2 et domaines AN : une alarme automatique part (verw), le tic komm tourne ;
//   ② V2 coupé au milieu (toutes les clés concept:v2_* AUS) : le serveur ne lit aucune clé V2, sauf la LISTE NOMMÉE des
//      migrations qui ne ferment que leurs RPC neuves (55000) avec leur clé (ERLAUBT ; décisions coordination 18.12 21:31 et 21:55),
//      toutes AUS → même parcours ;
//   ③ clés de domaine indisponibles (absentes, AUS, maîtresse seule, ligne read_from illisible) : aucun geste
//      automatique nouveau (55000 / { an: false }), rien écrit ;
//   ④ ce qui est déjà parti reste vérifiable par la GF : fait, cloches, trace « automatisch ».
//  DONNÉES INVENTÉES (comptes de banc). À lancer en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const VW = "autopilot:verw_1214", KOMM = "autopilot:komm_1214", MASTER = "zwilling:autopilot_1214", ZU = "zwilling:ein_zustand_1213";
const V2 = ["concept:v2_ausfuehrung_1216", "concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216",
  "concept:v2_propagation_1216", "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216",
  "concept:v2_ziel_1216", "concept:v2_ecran_lage_1217", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
  "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217", "concept:v2_ecran_selbst_1217"];
const alle = (wert) => Object.fromEntries(V2.map((k) => [k, wert]));
// Décision de la coordination (18.12 21:31, élargie 21:55 pour la pose m) : LISTE NOMMÉE des migrations V2 admises au serveur.
// Chacune ne fait que FERMER ses propres RPC neuves (55000) avec SA propre clé. Tout autre lecteur concept:v2_ reste rouge.
const ERLAUBT = [
  // V2-TERRAIN R8-1 : ferme sa RPC neuve zwilling_ueberwachung_stand (55000) MAIS redéfinit aussi zwilling_fakten_melden (le chemin
  // d'alarme) sous sa clé — exception NOMMÉE ; clé AUS = parcours identique, prouvé par ② (même id, profils, trace) et ④.
  { datei: "20261218200000_v2_ueberwachung.sql", schluessel: "concept:v2_ueberwachung_1218", aendert: ["zwilling_fakten_melden"] },
  { datei: "20261218490000_v2_entscheidungsdossier.sql", schluessel: "concept:v2_dossier_1218",
    ohneTor: { v2_dossier_paie: "ne juge qu'un mot", v2_dossier_verbotene_schluessel: "ne juge que le json reçu", v2_dossier_zeile: "met en forme la ligne reçue et son ordre ; fermée à tous, appelée par les seules RPC" } },         // dossier R6 (pose m)
  { datei: "20261218510000_v2_buero_offen.sql", schluessel: "concept:v2_zwilling_echt_1218" },          // P Büro B1 (pose m)
  // WÄCHTER (pose m, à accepter par COORD) : pas de RPC, des tâches service_role (pg_cron / déclencheur) dont la PREMIÈRE instruction
  // est « if not public.<clé>_an() then return » ; clé AUS = rien lu, rien écrit. Vérifié par waechterOhneTor et à l'exécution dans ②.
  { datei: "20261218500000_v2_ereignisse_r10.sql", schluessel: "concept:v2_ereignisse_r10_1218", waechter: ["v2_ereignisse_r10_ticken"] },          // TERRAIN R10
  { datei: "20261218520000_v2_erinnerung_sofort_l3.sql", schluessel: "concept:v2_erinnerung_sofort_1218", waechter: [] },                           // TERRAIN L3 (déclencheur)
  { datei: "20261218525000_v2_befund_l2.sql", schluessel: "concept:v2_befund_l2_1218", waechter: ["v2_befund_l2_ticken"] },                       // TERRAIN L2
  // Relues une à une le 23.12.2026 (c4/lohn-rouges-1223), fermeture 55000 de leurs seules RPC neuves :
  { datei: "20261219691900_v2_ueberwachung_server.sql", schluessel: "concept:v2_ueberwachung_server_1219", ruht: ["zwilling_ueberwachung_waechter"] },   // K-R8
  { datei: "20261219693000_v2_ln_ruecklauf.sql", schluessel: "concept:v2_ln_ruecklauf_1219" },
  { datei: "20261222150000_rechte_je_baustelle_1222.sql", schluessel: "concept:v2_baustelle_rechte_1222",
    ohneTor: { v2_baustelle_immer_offen_1222: "ne dit qu'un droit ; fermée à tous", v2_sichtbare_baustellen_1220: "la lecture d'hier, clé d'écran v2_sicht_baustelle_1220 : une restriction posée reste, éteinte aussi (relu par C4-ABNAHME-2)" },
    offeneTabelle: { v2_baustelle_sicht_1220: "ouverte à qui a « Rechte ändern », clé éteinte aussi ; depuis 20261223540400 chaque écriture directe laisse sa trace" } },
  { datei: "20261222151000_lesejournal_1222.sql", schluessel: "concept:v2_lesejournal_1222",
    ohneTor: { v2_lesejournal_monate: "ne lit que la durée réglée ; fermée à tous" } },   // v2_lesejournal_purgen : la porte vient de 20261223540300, lue dans la base
  { datei: "20261223635000_unterkunft_storno_rest_1223.sql", schluessel: "concept:v2_unterkunft_storno_1220" },
  // En production depuis le 21.12.2026, rangées dans supabase/ et relues le 24.12.2026 (SRV2-SCHNELL) :
  { datei: "20261220700000_v2_pilot_passage_1220.sql", schluessel: "concept:v2_pilot_passage_1220", tor: true,
    ohneTor: { v2_pilot_passage_profil: "ne dit que le profil d'un point, ne lit rien", v2_pilot_passage_sieht: "sql : sa réponse porte la clé (« et v2_pilot_passage_an() ») ; éteinte, elle dit non",
      v2_pilot_passage_darf: "sql : sa réponse porte la clé (« et v2_pilot_passage_an() ») ; éteinte, elle dit non", v2_pilot_passage_stempel: "déclencheur de la seule table neuve, dont la politique d'écriture porte la clé" },
    offeneTabelle: { v2_pilot_passage_validierung: "ses deux politiques portent la clé (sieht, darf) : éteinte, écrire est refusé (42501), lire rend 0 ligne" } },
  { datei: "20261220700100_v2_dossier_phasen_1220.sql", schluessel: "concept:v2_dossier_phasen_1220", ohneTor: { v2_dossier_phasen_pfeil: "ne dit que si une flèche est permise ; fermée à tous" } },
  { datei: "20261220700200_v2_dossier_mehrere_auftraege_1220.sql", schluessel: "concept:v2_dossier_mehrere_auftraege_1220" },
  { datei: "20261220700300_v2_dossier_statistik_1220.sql", schluessel: "concept:v2_dossier_statistik_1220" },
  { datei: "20261220700400_v2_sicht_audit_1220.sql", schluessel: "concept:v2_sicht_audit_1220",
    ohneTor: { v2_sicht_audit_schreiben: "lit SA clé elle-même, avant d'écrire (55000)", v2_sicht_audit_lesen: "la direction seule (sonder.vollzugriff) relit ce qui est déjà écrit, clé éteinte aussi",
      v2_sicht_audit_purgen: "efface après 2 mois (décision du Chef 20.12.2026), clé éteinte aussi ; fermée à tous, tâche du serveur" } },
  { datei: "20261220700500_v2_praeferenzen_1220.sql", schluessel: "concept:v2_praeferenzen_1220" },
  // TOR (relues le même jour) : pas de RPC à fermer, chaque fonction demande la porte de SA clé avant d'agir ; celles qui ne la demandent pas
  // sont nommées dans ohneTor avec leur raison. Vérifié par torJeFunktion et, pour `ruht`, à l'exécution dans ②.
  { datei: "20261219680000_v2_lektion.sql", schluessel: "concept:v2_lernen_1219", tor: true,
    ohneTor: { v2_lektion_entscheider: "ne dit qu'un rôle, ne lit ni n'écrit rien d'autre", v2_lektion_garde: "déclencheur de la seule table neuve v2_lektion, dont les trois politiques portent la clé" }, offeneTabelle: { v2_lektion: "ses trois politiques portent la clé : éteinte, écrire est refusé (42501), lire rend 0 ligne" } },
  { datei: "20261219683100_v2_ein_ausfuehrer_1219.sql", schluessel: "concept:v2_ein_ausfuehrer_1219", tor: true },
  { datei: "20261222140000_v2_erinnerung_antwort_1222.sql", schluessel: "concept:v2_erinnerung_antwort_1222", tor: true },
  { datei: "20261222160000_v2_erinnerung_empfaenger_1222.sql", schluessel: "concept:v2_erinnerung_empfaenger_1222", tor: true, ruht: ["v2_erinnerung_empfaenger_lauf"],
    aendert: ["autopilot_terrain_1214_takt"],   // clé AUS : le corps d'avant, l'étape neuve est derrière la porte
    ohneTor: { v2_erinnerung_empfaenger_ersatz: "lecture seule, service_role seulement, appelée par le seul lauf (qui a la porte)" } },
];
const ohneBemerkung = (t) => String(t).replace(/--[^\n]*/g, "");   // une clé nommée dans une remarque n'est pas lue
const v2Schluessel = (text) => [...new Set(ohneBemerkung(text).match(/concept:v2_[a-z0-9_]+/g) || [])].sort();
const fremdeLeser = (dateien) => dateien.flatMap(([f, t]) => v2Schluessel(t).filter((k) => !ERLAUBT.some((e) => e.datei === f && e.schluessel === k)).map((k) => `${f} : ${k}`));
// « ne fait que fermer ses propres RPC neuves » : 55000 présent, et aucune fonction qu'elle crée n'existait dans une migration antérieure
const fnNamen = (t) => [...new Set([...String(t).matchAll(/create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?([a-z0-9_]+)\s*\(/gi)].map((m) => m[1].toLowerCase()))];
// WÄCHTER : chaque fonction créée (hors <x>_an) ouvre par la porte de SA clé (une fonction <x>_an du même fichier) et n'est pas ouverte à authenticated
function waechterOhneTor(datei, text) {
  const fehler = [], eigene = fnNamen(text);
  for (const n of eigene.filter((x) => !x.endsWith("_an"))) {
    const m = String(text).match(new RegExp(`function\\s+public\\.${n}\\s*\\([\\s\\S]*?\\$\\$([\\s\\S]*?)\\$\\$`, "i"));
    const tor = m && m[1].match(/\bbegin\s+if\s+not\s+public\.([a-z0-9_]+_an)\(\)\s+then\s+return\b/i);
    if (!tor || !eigene.includes(tor[1].toLowerCase())) fehler.push(`${datei} : ${n} ne commence pas par la porte de sa clé`);
    if (!new RegExp(`revoke\\s+all\\s+on\\s+function\\s+public\\.${n}\\s*\\([^)]*\\)\\s+from\\s+public,\\s*anon,\\s*authenticated`, "i").test(text)) fehler.push(`${datei} : ${n} reste ouverte à authenticated`);
  }
  return fehler;
}
// TOR : le corps de chaque fonction créée (hors <x>_an) demande une porte _an() du même fichier, ou la fonction est nommée avec sa raison
function torJeFunktion(datei, text, ohneTor = {}) {
  const eigene = fnNamen(text);
  return eigene.filter((x) => !x.endsWith("_an") && !ohneTor[x]).filter((n) => {
    const m = ohneBemerkung(text).match(new RegExp(`function\\s+public\\.${n}\\s*\\([\\s\\S]*?\\$\\$([\\s\\S]*?)\\$\\$`, "i"));
    const tor = m && m[1].match(/\bif\s[^;]*?public\.([a-z0-9_]+_an)\(\)[^;]*?\bthen\b/i);
    return !tor || !eigene.includes(tor[1].toLowerCase());
  }).map((n) => `${datei} : ${n} ne demande pas la porte de sa clé`);
}
function nurEigeneRpc(datei, text, frueher, aendert = [], waechter = null, tor = null) {
  const fehler = [];
  if (tor) fehler.push(...torJeFunktion(datei, text, tor));
  else if (waechter) fehler.push(...waechterOhneTor(datei, text));
  else if (!/errcode\s*=\s*'55000'/.test(text)) fehler.push(`${datei} : aucune fermeture 55000`);
  const alt = new Set(frueher.flatMap(([, t]) => fnNamen(t)));
  for (const n of fnNamen(text)) if (alt.has(n) && !aendert.includes(n)) fehler.push(`${datei} : redéfinit ${n}, qui existait avant`);
  return fehler;
}
// 24.12.2026 (relecture C4-ABNAHME-2) — « 55000 » écrit une fois dans le fichier ne prouve rien pour SES AUTRES fonctions. On lit donc, dans la base montée, le corps
// D'AUJOURD'HUI (une migration plus récente a pu le changer) de CHAQUE fonction créée par la liste : un « if … <porte>() … then » dont la porte lit la clé de l'entrée,
// ou la fonction est nommée dans ohneTor avec sa raison. Une fonction en langage sql n'a pas de « if » : elle se nomme.
function ohnePorte(e, namen, koerper) {
  const porten = [...koerper].filter(([, x]) => ohneBemerkung(x.src).includes(`'${e.schluessel}'`) && !/\bbegin\b/i.test(x.src)).map(([n]) => n);
  return namen.filter((n) => koerper.has(n) && !porten.includes(n) && !(e.ohneTor || {})[n]).filter((n) => {
    const x = koerper.get(n);
    return x.lang !== "plpgsql" || !porten.some((p) => new RegExp(`\\bif\\s[^;]*?\\bpublic\\.${p}\\(\\)[^;]*?\\bthen\\b`, "i").test(ohneBemerkung(x.src)));
  });
}
// Une table que la liste ouvre en écriture au rôle « authenticated » échappe aux portes des fonctions : elle se nomme aussi, avec sa raison.
const offeneTabellen = (text) => [...ohneBemerkung(text).matchAll(/\bgrant\s+[^;]*?\b(?:insert|update|delete|all)\b[^;]*?\bon\s+(?:table\s+)?public\.([a-z0-9_]+)\s+to\s+[^;]*?\bauthenticated\b/gi)].map((m) => m[1].toLowerCase());
const MELDEN = "select public.verw_sicherheitsrisiko_melden($1, $2) r";
let W, H;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const karte = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [J(o)]);
  const zaehlen = async () => ({
    fakten: (await q("select count(*)::int n from public.zwilling_fakten where herkunft = 'sicherheitsrisiko'"))[0].n,
    glocken: (await q("select count(*)::int n from public.notifications where typ = 'sicherheitsrisiko'"))[0].n,
    spur: (await q("select count(*)::int n from public.event_log where aktion = 'sicherheitsrisiko_gemeldet'"))[0].n,
    komm: (await q("select count(*)::int n from public.komm_autopilot_1214_spur"))[0].n,
  });
  return { q, als, karte, zaehlen };
};

beforeAll(async () => { W = await weltAufbauen(); H = helfer(W); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("R33 · environnement de recette (base entière, read_from simulé)", () => {
  let vorher;
  it("R33 · ① exercice en cours, V2 et domaines AN : l'alarme automatique part et laisse sa trace", async () => {
    await H.karte({ [ZU]: "an", [VW]: "an", [KOMM]: "an", [MASTER]: "an", ...alle("an") });
    const r = await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-a"]);
    expect(r.id).toBe("ereignis:sicherheitsrisiko:schicht:kw51-recette-a");
    expect((await H.als("service", "select public.komm_autopilot_1214_ticken() r")).an).toBe(true);
    vorher = await H.zaehlen();
    expect(vorher.fakten).toBe(1);
    expect(vorher.glocken).toBeGreaterThan(0);
    expect(vorher.spur).toBe(1);
  });

  it("R33 · ② V2 coupé pendant l'exercice : aucune fonction serveur ne lit une clé V2, le parcours d'hier est identique", async () => {
    const mig = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f.endsWith(".sql"));
    const texte = mig.map((f) => [f, fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8")]);
    const namen = ERLAUBT.map((e) => e.datei);
    const leser = texte.filter(([, t]) => v2Schluessel(t).length > 0).map(([f]) => f);
    expect(leser.filter((f) => !namen.includes(f))).toEqual([]);                                         // seulement des migrations de la liste nommée
    expect(leser).toContain(ERLAUBT[0].datei);
    expect(fremdeLeser(texte)).toEqual([]);                                                               // chacune ne lit QUE sa clé
    for (const f of leser) {                                                                              // et ne fait que fermer ses RPC neuves
      const i = texte.findIndex(([n]) => n === f);
      const e = ERLAUBT.find((x) => x.datei === f);
      expect(nurEigeneRpc(f, texte[i][1], texte.slice(0, i), e.aendert, e.waechter, e.tor ? e.ohneTor || {} : null)).toEqual([]);
    }
    const koerper = new Map((await H.q("select p.proname n, p.prosrc src, l.lanname lang from pg_proc p join pg_namespace s on s.oid = p.pronamespace join pg_language l on l.oid = p.prolang where s.nspname = 'public'")).map((x) => [x.n, x]));
    for (const e of ERLAUBT) {
      const text = (texte.find(([f]) => f === e.datei) || [])[1]; if (!text) continue;   // pas (encore) dans cet arbre
      expect(ohnePorte(e, fnNamen(text), koerper), `${e.datei} : ces fonctions ne demandent pas la porte de ${e.schluessel}`).toEqual([]);
      expect(offeneTabellen(text).filter((x) => !(e.offeneTabelle || {})[x]), `${e.datei} : tables ouvertes en écriture`).toEqual([]);
      for (const n of Object.keys(e.ohneTor || {})) expect(koerper.has(n), `${n} : exception sans fonction`).toBe(true);
    }
    const procs = await H.q("select p.proname, p.prosrc from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.prosrc like '%concept:v2_%'");
    const gelesen = [...new Set(procs.flatMap((p) => v2Schluessel(p.prosrc)))];
    expect(gelesen.filter((k) => !ERLAUBT.some((e) => e.schluessel === k))).toEqual([]);                 // au serveur : aucune autre clé V2 lue
    await H.karte({ [ZU]: "an", [VW]: "an", [KOMM]: "an", [MASTER]: "an", ...alle("aus"), ...Object.fromEntries(ERLAUBT.map((e) => [e.schluessel, "aus"])) });   // V2 coupé, clés de la liste comprises
    const r = await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-b"]);
    expect(r.id).toBe("ereignis:sicherheitsrisiko:schicht:kw51-recette-b");
    expect(r.profile).toEqual(["chefin"]);
    expect((await H.als("service", "select public.komm_autopilot_1214_ticken() r")).an).toBe(true);
    for (const e of ERLAUBT) for (const n of [...(e.waechter || []), ...(e.ruht || [])]) expect(await H.als("service", `select public.${n}() r`), n).toEqual({ aus: true });   // WÄCHTER, clé AUS : rien
    vorher = await H.zaehlen();
    expect(vorher.fakten).toBe(2);
  });

  it("R33 · ② contre-épreuve : « 55000 » écrit ailleurs, une remarque, la porte d'une autre clé ou le langage sql ne suffisent pas ; la table ouverte est vue", () => {
    const e = { schluessel: "concept:v2_w_1" }, an = (k) => ({ lang: "sql", src: ` select value ->> '${k}' = 'an' from public.app_config ` }), pl = (b) => ({ lang: "plpgsql", src: ` begin ${b} return null; end; ` });
    const welt = (fn) => new Map([["w_an", an("concept:v2_w_1")], ["fremd_an", an("concept:v2_x_1")], ["w_t", fn]]), ohne = (fn, ex = e) => ohnePorte(ex, ["w_an", "w_t"], welt(fn));
    for (const gut of ["if not public.w_an() then raise exception 'aus' using errcode = '55000'; end if;", "if v is null or not public.w_an() then return null; end if;"]) expect(ohne(pl(gut)), gut).toEqual([]);
    for (const x of ["", "-- if not public.w_an() then return null; end if;\n", "if not public.fremd_an() then return null; end if;", "raise exception 'x' using errcode = '55000';", "perform public.w_an();"]) expect(ohne(pl(x)), x).toEqual(["w_t"]);
    expect(ohne({ lang: "sql", src: " select public.w_an() " })).toEqual(["w_t"]); expect(ohne(pl(""), { ...e, ohneTor: { w_t: "raison" } })).toEqual([]);
    expect(offeneTabellen("grant select, insert on table public.a to authenticated;\ngrant delete on public.b to authenticated, service_role;\ngrant select on public.c to authenticated; -- grant all on public.d to authenticated;\ngrant all on table public.e to service_role;")).toEqual(["a", "b"]);
  });

  it("R33 · ② contre-épreuve : un AUTRE lecteur concept:v2_ (autre fichier ou autre clé) est vu", () => {
    expect(fremdeLeser([["20991231000000_x.sql", "select value ->> 'concept:v2_dossier_1216'"]])).toEqual(["20991231000000_x.sql : concept:v2_dossier_1216"]);
    for (const e of ERLAUBT) {   // une contre-épreuve par entrée de la liste
      expect(fremdeLeser([[e.datei, `'${e.schluessel}' 'concept:v2_ziel_1216'`]])).toEqual([`${e.datei} : concept:v2_ziel_1216`]);
      expect(fremdeLeser([[e.datei, `'${e.schluessel}'`]])).toEqual([]);
      const andere = ERLAUBT.find((x) => x !== e);
      if (andere) expect(fremdeLeser([[e.datei, `'${andere.schluessel}'`]])).toEqual([`${e.datei} : ${andere.schluessel}`]);   // la clé d'une AUTRE entrée : rouge
      expect(nurEigeneRpc(e.datei, "create function public.neu_x() returns void language plpgsql as $$ begin raise exception 'aus' using errcode = '55000'; end $$;", [["a.sql", "create function public.alt_y()"]])).toEqual([]);
      expect(nurEigeneRpc(e.datei, "create or replace function public.alt_y() returns void as $$ begin raise exception 'aus' using errcode = '55000'; end $$;", [["a.sql", "create function public.alt_y()"]])).toEqual([`${e.datei} : redéfinit alt_y, qui existait avant`]);
      expect(nurEigeneRpc(e.datei, "create function public.neu_x() returns void as $$ select 1 $$;", [])).toEqual([`${e.datei} : aucune fermeture 55000`]);
      if (e.waechter) {   // WÄCHTER : sans porte, porte d'une clé d'ailleurs, ou ouverte à authenticated → rouge
        const ok = "create function public.w_an() returns boolean as $$ select false $$; create function public.w_t() returns jsonb language plpgsql as $$ begin if not public.w_an() then return null; end if; insert into t values (1); return null; end $$; revoke all on function public.w_t() from public, anon, authenticated;";
        expect(nurEigeneRpc(e.datei, ok, [], [], e.waechter)).toEqual([]);
        expect(nurEigeneRpc(e.datei, ok.replace("begin if not public.w_an() then return null; end if; ", "begin "), [], [], e.waechter)).toEqual([`${e.datei} : w_t ne commence pas par la porte de sa clé`]);
        expect(nurEigeneRpc(e.datei, ok.replace("begin if not public.w_an()", "begin insert into t values (0); if not public.w_an()"), [], [], e.waechter)).toEqual([`${e.datei} : w_t ne commence pas par la porte de sa clé`]);
        expect(nurEigeneRpc(e.datei, ok.replace("if not public.w_an()", "if not public.fremd_an()"), [], [], e.waechter)).toEqual([`${e.datei} : w_t ne commence pas par la porte de sa clé`]);
        expect(nurEigeneRpc(e.datei, ok.replace("from public, anon, authenticated", "from public, anon"), [], [], e.waechter)).toEqual([`${e.datei} : w_t reste ouverte à authenticated`]);
        expect(nurEigeneRpc(e.datei, ok, [["a.sql", "create function public.w_t()"]], [], e.waechter)).toEqual([`${e.datei} : redéfinit w_t, qui existait avant`]);
      }
      if (e.tor) {   // TOR : sans la porte, avec celle d'ailleurs → rouge ; une remarque ne compte pas
        const ok = "create function public.w_an() returns boolean as $$ select false $$; create function public.w_t() returns trigger as $$ begin if not public.w_an() then return null; end if; return null; end; $$;";
        expect(nurEigeneRpc(e.datei, ok, [], [], null, {})).toEqual([]);
        for (const x of ["", "if not public.fremd_an() then return null; end if;", "-- if not public.w_an() then return null; end if;\n"])
          expect(nurEigeneRpc(e.datei, ok.replace("if not public.w_an() then return null; end if;", x), [], [], null, {})).toEqual([`${e.datei} : w_t ne demande pas la porte de sa clé`]);
      }
      for (const n of e.aendert || []) {   // l'exception nommée ne couvre QUE sa fonction : une autre redéfinition reste rouge
        const t = `create or replace function public.${n}() as $$ $$; create or replace function public.alt_y() as $$ begin raise exception 'x' using errcode = '55000'; end $$;`;
        expect(nurEigeneRpc(e.datei, t, [["a.sql", `create function public.${n}() create function public.alt_y()`]], e.aendert)).toEqual([`${e.datei} : redéfinit alt_y, qui existait avant`]);
      }
    }
  });

  it("R33 · ③ clés de domaine indisponibles : aucun nouveau geste automatique, rien n'est écrit", async () => {
    const karten = [
      { [ZU]: "an", ...alle("aus") },                                              // clés de domaine absentes
      { [ZU]: "an", [VW]: "aus", [KOMM]: "aus", [MASTER]: "an", ...alle("an") },    // domaines AUS, V2 AN
      { [ZU]: "an", [MASTER]: "an" },                                              // maîtresse seule
      { [ZU]: "an", [VW]: "an", [KOMM]: "an", [MASTER]: "aus" },                   // domaines seuls, maîtresse AUS
      { [ZU]: "an", [VW]: "nicht verfügbar", [KOMM]: true, [MASTER]: "AN" },       // valeurs illisibles : jamais « an »
    ];
    for (const k of karten) {
      await H.karte(k);
      expect(await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-c"]), J(k)).toBe("55000");
      expect(await H.als("service", "select public.komm_autopilot_1214_ticken() r"), J(k)).toEqual({ an: false });
    }
    await H.q("delete from public.app_config where key = 'read_from'");            // aucune carte du tout
    expect(await H.als("einsatzleiter", MELDEN, ["schicht", "KW51-recette-c"])).toBe("55000");
    expect(await H.als("service", "select public.komm_autopilot_1214_ticken() r")).toEqual({ an: false });
    expect(await H.zaehlen()).toEqual(vorher);
  });

  it("R33 · ④ ce qui est déjà parti reste vérifiable par la GF : faits, cloches, trace automatisch", async () => {
    await H.karte({ [ZU]: "an", ...alle("aus") });                                 // V2 coupé, domaines indisponibles ; l'état unique lisible
    const gelesen = await H.als("chefin", "select public.zwilling_fakten_lesen() r");   // la porte de lecture de l'app (zwillingZustand/laden.js)
    const ids = [...new Set(J(gelesen).match(/ereignis:sicherheitsrisiko:schicht:kw51-recette-[ab]/g) || [])].sort();
    expect(ids).toEqual(["ereignis:sicherheitsrisiko:schicht:kw51-recette-a", "ereignis:sicherheitsrisiko:schicht:kw51-recette-b"]);
    const spur = await H.q("select akteur_name, domaene from public.event_log where aktion = 'sicherheitsrisiko_gemeldet' order by id");
    expect(spur).toEqual([{ akteur_name: "automatisch", domaene: "verwaltung" }, { akteur_name: "automatisch", domaene: "verwaltung" }]);
    // les cloches, par la porte de lecture de l'app (rpc glocke_meldungen) : toujours là, clés éteintes
    const meine = await H.als("chefin", "select count(*)::int r from public.glocke_meldungen(array['sicherheitsrisiko'])");
    expect(meine).toEqual(expect.any(Number));
    expect(meine).toBeGreaterThan(0);
    expect(await H.zaehlen()).toEqual(vorher);
  });
});
