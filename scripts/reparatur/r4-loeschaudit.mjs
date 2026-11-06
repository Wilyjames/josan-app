// ============================================================
//  R4 — L'AUDIT DE SUPPRESSION RESTÉ OUVERT, RAPPROCHÉ DE LA TABLE kaskaden.
//  LECTURE SEULE : cet outil n'a pas de --anwenden. La clôture passe par la
//  reprise de l'app (kaskadenWiederaufnahme), après le hotfix ; aucune
//  valeur n'est réécrite à la main. Décision : src/lib/reparatur/r4Audit.js.
//
//  USAGE
//    node scripts/reparatur/r4-loeschaudit.mjs --abfragen
//    node scripts/reparatur/r4-loeschaudit.mjs --welt=staging --lesen-aus=<f.json>
//    node scripts/reparatur/r4-loeschaudit.mjs --welt=staging
// ============================================================
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { argvLesen, porteOeffnen, laufen, refus, jsonOderNull } from "./_rahmen.mjs";
import { r4Bericht } from "../../src/lib/reparatur/r4Audit.js";

//  `wer` (des noms de personnes) n'est lu nulle part.
export const R4_ABFRAGEN = {
  audit: "select value, version from public.app_state where key = 'state:baustelle_delete_audit'",
  journal: "select value, version from public.app_state where key = 'state:kaskade_journal'",
  kaskaden: "select id::text as id, kaskade_id, art, offen, versuche, begonnen_am, letzter_versuch_am, beendet_am, ziele from public.kaskaden order by begonnen_am, id",
  baustellen: "select b.name, (select count(*) from public.plan_bloecke pb where pb.baustelle_id = b.id) as bloecke from public.baustellen b order by b.name",
};

async function r4(argv, { sqlTuer = null } = {}) {
  const { argOf, hatFlag } = argvLesen(argv);
  if (hatFlag("abfragen")) { console.log(JSON.stringify(R4_ABFRAGEN, null, 2)); return; }
  if (hatFlag("anwenden") || argOf("pruefen")) refus("REFUS : R4 ne fait que lire ; la clôture passe par la reprise de l'app, après le hotfix. Rien n'est lu ni écrit.");
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const lesenAus = argOf("lesen-aus");
  const porte = porteOeffnen({ weltKurz, lesenAus, sqlTuer });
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
  console.log(`  AUDITS OUVERTS (tabellenOffen) : ${b.offen.length}`);
  for (const o of b.offen) {
    console.log(`  ! ${o.id} · cascade ${o.kaskade} · ${o.ts}${o.wiederaufnahme ? ` · reprise, ${o.versuche} essai(s)` : ""}`);
    console.log(`      chantiers : ${o.namen.join(", ") || "aucun"} ; encore en table : ${o.nochDa.map((x) => x.name).join(", ") || "aucun"}`);
    console.log(`      kaskaden : ${o.kaskadenZeilen.map((k) => `${k.id} ${k.offen ? "ouverte" : `fermée ${k.beendet_am}`} (${k.versuche} essai(s))`).join(" ; ") || "aucune ligne"}`);
    console.log(`      journal  : ${o.journal.map((e) => (e.offen ? "ouverte" : `fermée ${e.beendetAm}`)).join(" ; ") || "aucune entrée"}`);
    console.log(`      ⇒ ${o.urteil}`);
  }
  console.log(`  LIGNES kaskaden SANS ENTRÉE AU JOURNAL (state:kaskade_journal) : ${b.ohneBlob.length}`);
  for (const k of b.ohneBlob) console.log(`  · ${k.id} ${k.kaskade_id}${k.gehoertZumAudit ? " (la cascade de l'audit ouvert)" : ""} ⇒ ${k.urteil}`);
  console.log("\nRien n'est écrit : R4 n'a pas d'écriture. La clôture : la reprise de l'app, après le hotfix.");
}

export const main = (argv = process.argv.slice(2), opts) => laufen(r4, argv, opts);
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().then((c) => process.exit(c));
