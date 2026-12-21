// ============================================================
//  HOTFIX ArbZG GF (13.11.2026, ordre M4 …ld01 / …limw) — ENREGISTRER DES
//  EXCEPTIONS ArbZG DE LA GESCHÄFTSFÜHRUNG, PUIS VÉRIFIER QUE LA PORTE DU
//  CLIENT ACCEPTE LA SEMAINE TELLE QU'ELLE EST.
//
//  usage (cwd = racine du dépôt) :
//    node scripts/hotfix-arbzg-gf/ausnahmen-erfassen.mjs <staging|production> \
//         --woche <tag de semaine, ex. 16.11-22.11.26> --liste <fichier HORS dépôt> \
//         --gf <uuid du profil GF> --grund "<motif>" --rechtsgrundlage "<base légale>" [--anwenden]
//
//  La liste : une ligne par jour-personne, « ref<TAB>AAAA-MM-JJ<TAB>Baustelle » (la Baustelle telle
//  qu'écrite au plan ; règle du propriétaire 17:11Z : au plus 4 jours de suite PAR BAUSTELLE) ; ref = l'id de
//  app:stammdaten (= mitarbeiter.source_key), ou l'uuid de public.mitarbeiter.
//  AUCUN NOM dans la liste ni dans la sortie : l'outil n'imprime que des
//  compteurs, des références et des jours.
//
//  Sans --anwenden : LECTURE SEULE (références trouvées, exceptions déjà là,
//  jugement de la semaine). Avec --anwenden : chaque jour manquant passe par
//  arbzg_ausnahme_setzen_ref_bs DANS UNE TRANSACTION où le rôle est
//  « authenticated » et le sujet du jeton est le profil GF : la fonction
//  juge ce profil comme s'il cliquait (interrupteur, droit
//  sonder.arbzg_ausnahme, motif, base légale) et le note comme auteur.
//  Aucun jeton d'utilisateur n'est demandé ni lu. Rien n'est effacé.
//
//  Ensuite, toujours : la semaine lue (plan:week:<tag>) est jugée par la
//  porte du client (arbzgSchreibPruefung, toute la semaine comme neuve) ; les
//  exceptions lues couvrent les (personne, jour) comme dans l'app
//  (arbzgAusnahmeErfasst). Sortie : constats, couverts, non couverts.
//  Code 0 seulement si tout est couvert.
// ============================================================
import { readFileSync } from "node:fs";
import { sql } from "../v10/balayage/sql-mondes.mjs";
import { unpackWeek } from "../../src/lib/woche.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

export function argumente(argv) {
  const a = { monde: argv[0], anwenden: argv.includes("--anwenden") };
  for (const k of ["woche", "liste", "gf", "grund", "rechtsgrundlage"]) {
    const i = argv.indexOf(`--${k}`); a[k] = i >= 0 ? argv[i + 1] : undefined;
  }
  const fehlt = ["woche", "liste", "gf", "grund", "rechtsgrundlage"].filter((k) => !a[k] || !String(a[k]).trim());
  if (!["staging", "production"].includes(a.monde)) fehlt.unshift("monde (staging|production)");
  if (a.gf && !UUID.test(a.gf)) fehlt.push("gf (uuid)");
  if (fehlt.length) throw new Error(`argument manquant ou faux : ${fehlt.join(", ")}`);
  return a;
}

export function listeLesen(text) {
  const zeilen = [];
  for (const [i, roh] of String(text).split(/\r?\n/).entries()) {
    const z = roh.trim(); if (!z || z.startsWith("#")) continue;
    const [ref, datum, baustelle = ""] = z.split(/\t|;/).map((x) => x.trim());
    if (!ref || !TAG.test(datum || "") || !baustelle) throw new Error(`ligne ${i + 1} illisible (attendu « ref<TAB>AAAA-MM-JJ<TAB>Baustelle »)`);
    zeilen.push({ ref, datum, baustelle });
  }
  return zeilen;
}

/** La transaction d'une exception, signée par le profil GF (rôle authenticated). */
export function setzenSql({ gf, ref, datum, grund, rechtsgrundlage, baustelle = "" }) {
  const claims = JSON.stringify({ sub: gf, role: "authenticated" });
  return `begin; set local role authenticated; select set_config('request.jwt.claims', ${q(claims)}, true);
select public.arbzg_ausnahme_setzen_ref_bs(${q(ref)}, ${q(datum)}::date, ${q(grund)}, ${q(rechtsgrundlage)}, ${q(baustelle)}) as id; commit;`;
}

/** Règle du propriétaire (13.11 17:11Z) : au plus 4 jours de suite par personne ET par Baustelle. Rend
 *  « ref @ Baustelle » qui dépasseraient, avec les exceptions déjà là (`da` : lignes { ma_ref, datum, baustelle })
 *  et les jours de la liste. */
export async function folgenPruefen(liste, da) {
  const { arbzgLaengsteFolge, arbzgBaustelleNorm, ARBZG_AUSNAHME_MAX_TAGE } = await import("../../src/lib/arbzgSchreiben.js");
  const g = (r, bs) => `${r}\u0000${arbzgBaustelleNorm(bs)}`;
  const je = new Map();
  for (const z of da) je.set(g(z.ma_ref, z.baustelle), [...(je.get(g(z.ma_ref, z.baustelle)) || []), String(z.datum).slice(0, 10)]);
  const neu = new Set(liste.map((z) => g(z.ref, z.baustelle)));
  for (const z of liste) je.set(g(z.ref, z.baustelle), [...(je.get(g(z.ref, z.baustelle)) || []), z.datum]);
  return [...je].filter(([k, tage]) => neu.has(k) && arbzgLaengsteFolge(tage) > ARBZG_AUSNAHME_MAX_TAGE).map(([k]) => k.replace("\u0000", " @ "));
}

/** Le jugement de la semaine, comme la porte du client, avec les exceptions lues. */
export async function urteil(woche, zeilen, nachbarn = {}) {
  const { arbzgSchreibPruefung, arbzgAusnahmenLaden, arbzgAusnahmeErfasst } = await import("../../src/lib/arbzgSchreiben.js");
  await arbzgAusnahmenLaden(woche, { lesen: async () => zeilen });
  const { verstoesse } = arbzgSchreibPruefung({ alt: null, neu: woche, ...nachbarn });
  const offen = verstoesse.filter((v) => !arbzgAusnahmeErfasst(v, woche));
  return { konstate: verstoesse.length, gedeckt: verstoesse.length - offen.length, offen };
}

async function main() {
  const a = argumente(process.argv.slice(2));
  const liste = listeLesen(readFileSync(a.liste, "utf8"));
  console.log(`monde ${a.monde} · semaine ${a.woche} · ${liste.length} jour(s)-personne · ${a.anwenden ? "ÉCRITURE" : "lecture seule"}`);
  const refs = [...new Set(liste.map((z) => z.ref))];
  const ma = await sql(a.monde, `select coalesce(nullif(source_key, ''), id::text) as ref, id::text as id from public.mitarbeiter
    where deleted_at is null and (source_key in (${refs.map(q).join(", ")}) or id::text in (${refs.map(q).join(", ")}))`);
  const gefunden = new Set(ma.flatMap((r) => [r.ref, r.id]));
  const fehlend = refs.filter((r) => !gefunden.has(r));
  console.log(`références trouvées : ${refs.length - fehlend.length}/${refs.length}${fehlend.length ? ` · INTROUVABLES : ${fehlend.join(", ")}` : ""}`);
  if (fehlend.length) process.exitCode = 2;
  const tage = (von, bis) => sql(a.monde, `select coalesce(nullif(m.source_key, ''), m.id::text) as ma_ref, a.datum::text as datum, a.baustelle
    from public.arbzg_ausnahmen a join public.mitarbeiter m on m.id = a.mitarbeiter_id where a.datum between ${q(von)}::date and ${q(bis)}::date`);
  const daZeilen = await tage("1900-01-01", "2999-12-31");
  const { arbzgBaustelleNorm } = await import("../../src/lib/arbzgSchreiben.js");
  const da = new Set(daZeilen.map((r) => `${r.ma_ref}|${arbzgBaustelleNorm(r.baustelle)}|${r.datum}`));
  const neu = liste.filter((z) => !da.has(`${z.ref}|${arbzgBaustelleNorm(z.baustelle)}|${z.datum}`) && gefunden.has(z.ref));
  console.log(`déjà enregistrées : ${liste.length - neu.length - liste.filter((z) => !gefunden.has(z.ref)).length} · à poser : ${neu.length}`);
  const zuLang = await folgenPruefen(liste.filter((z) => gefunden.has(z.ref)), daZeilen);
  if (zuLang.length) { console.log(`REFUS « höchstens 4 Tage am Stück auf derselben Baustelle » : ${zuLang.join(", ")} — rien n'est posé`); process.exitCode = 5; return; }
  if (a.anwenden) {
    let ok = 0;
    for (const z of neu) {
      try { await sql(a.monde, setzenSql({ gf: a.gf, ...z, grund: a.grund, rechtsgrundlage: a.rechtsgrundlage })); ok += 1; }
      catch (e) { console.log(`REFUS ${z.ref} ${z.datum} : ${String(e.message || e).slice(0, 200)}`); process.exitCode = 3; }
    }
    console.log(`posées : ${ok}/${neu.length}`);
  }
  const w = await sql(a.monde, `select value from public.app_state where key = ${q(`plan:week:${a.woche}`)}`);
  if (!w.length || !w[0].value) { console.log("semaine introuvable dans app_state"); process.exitCode = 4; return; }
  const woche = unpackWeek(typeof w[0].value === "string" ? JSON.parse(w[0].value) : w[0].value);
  const lu = await tage("1900-01-01", "2999-12-31");
  const r = await urteil(woche, lu);
  const kaesten = (woche.blocks || []).filter((b) => b && (b.pers || []).length).length;
  console.log(`porte du client sur la semaine (${kaesten} Kästen) : ${r.konstate} constat(s), ${r.gedeckt} couvert(s), ${r.offen.length} NON couvert(s)`);
  for (const v of r.offen) console.log(`  non couvert : jour ${v.tag + 1} (${v.regeln.join(", ")})`);
  if (r.offen.length && !process.exitCode) process.exitCode = 1;
}

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("ausnahmen-erfassen.mjs")) {
  main().catch((e) => { console.error(String(e.message || e)); process.exitCode = 9; });
}
