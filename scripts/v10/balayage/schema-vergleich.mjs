// ============================================================
//  LE SCHÉMA DES DEUX MONDES, COMPARÉ — 01.10.2026.
//
//  POURQUOI CET OUTIL EXISTE. Le registre des migrations MENT : il dit ce
//  qu'on lui a demandé d'écrire, pas ce que la base porte. La maison l'a payé
//  deux fois (« ECHEC_MIGRATION ≠ production intacte », « le registre ment,
//  juger par le schéma »). Le 01.10.2026, quatre migrations ont été lancées,
//  l'outil a répondu « appliqué », et trois fenêtres l'ont rapporté comme un
//  fait. Personne n'avait lu le schéma. Quand on l'a lu, la production portait
//  bien ses tables — ET LE STAGING N'EN AVAIT AUCUNE DES TROIS NEUVES : les
//  deux mondes avaient divergé sans que rien ne le dise.
//
//  CE QU'IL FAIT, ET CE QU'IL NE FAIT PAS. Il ne pose QUE des SELECT. Il
//  n'écrit rien, ne crée rien, ne déverse rien, ne touche à aucun réglage et
//  n'applique aucune migration : une comparaison qui corrigerait ce qu'elle
//  mesure ne serait plus une mesure. Ce qu'il trouve se répare par la porte
//  normale — le staging d'abord, la production par le propriétaire.
//
//  CE QU'IL COMPARE : la liste des tables de `public`, leur classe
//  (`tabellen_klassen`), les tables qui n'ont PAS de classe, et la source lue
//  par domaine (`app_config.read_from`). Quatre questions, parce que ce sont
//  les quatre qu'une migration de cette maison promet de tenir.
//
//  SON CODE DE SORTIE EST SA CONCLUSION : 0 quand les deux mondes s'accordent,
//  1 dès qu'ils divergent, 2 quand il n'a pas pu lire (un monde injoignable,
//  un jeton absent) — et le 2 ne se lit JAMAIS comme un 0 : ne pas savoir
//  n'est pas être d'accord.
//
//  USAGE :
//    node scripts/v10/balayage/schema-vergleich.mjs
//    node scripts/v10/balayage/schema-vergleich.mjs --tabellen dokumentregister,zeitbefunde
//        (le compte des lignes de ces tables, dans les deux mondes)
// ============================================================
import { sql, refs } from "./sql-mondes.mjs";

const args = process.argv.slice(2);
const nurTabellen = (() => {
  const i = args.indexOf("--tabellen");
  return i >= 0 && args[i + 1] ? args[i + 1].split(",").map((s) => s.trim()).filter(Boolean) : [];
})();

const Q_TABELLEN = `select c.relname as tabelle
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
  order by 1`;
const Q_KLASSEN = "select tabelle, klasse, quelle_key from public.tabellen_klassen order by 1";
const Q_READ_FROM = "select value from public.app_config where key = 'read_from'";

/** La photo d'un monde. Rien d'autre n'est lu. */
async function photo(welt) {
  const [tabellen, klassen, readFrom] = await Promise.all([
    sql(welt, Q_TABELLEN), sql(welt, Q_KLASSEN), sql(welt, Q_READ_FROM),
  ]);
  const klasseVon = new Map(klassen.map((k) => [k.tabelle, k.klasse]));
  return {
    tabellen: tabellen.map((t) => t.tabelle),
    klasseVon,
    // Les tables qui n'ont pas de classe : c'est la barrière que chaque
    // migration de la maison vérifie avant de se déclarer passée.
    ohneKlasse: tabellen.map((t) => t.tabelle).filter((t) => !klasseVon.has(t)),
    readFrom: (readFrom[0] && readFrom[0].value) || null,
  };
}

/** LA COMPARAISON, PURE : deux photos, et ce qui les sépare. Elle ne lit rien
 *  et n'écrit rien, de sorte qu'elle se vérifie sans réseau. */
export function vergleiche(a, b) {
  const nurIn = (x, y) => x.tabellen.filter((t) => !y.tabellen.includes(t));
  const gemeinsam = a.tabellen.filter((t) => b.tabellen.includes(t));
  const klassenStreit = gemeinsam
    .filter((t) => (a.klasseVon.get(t) || null) !== (b.klasseVon.get(t) || null))
    .map((t) => ({ tabelle: t, a: a.klasseVon.get(t) || null, b: b.klasseVon.get(t) || null }));
  const domaenen = [...new Set([...Object.keys(a.readFrom || {}), ...Object.keys(b.readFrom || {})])].sort();
  const leseStreit = domaenen
    .filter((d) => ((a.readFrom || {})[d] || null) !== ((b.readFrom || {})[d] || null))
    .map((d) => ({ domaene: d, a: (a.readFrom || {})[d] || null, b: (b.readFrom || {})[d] || null }));
  return {
    nurInA: nurIn(a, b), nurInB: nurIn(b, a),
    klassenStreit, leseStreit,
    ohneKlasseA: a.ohneKlasse, ohneKlasseB: b.ohneKlasse,
    einig: !nurIn(a, b).length && !nurIn(b, a).length && !klassenStreit.length && !leseStreit.length
      && !a.ohneKlasse.length && !b.ohneKlasse.length,
  };
}

const zeile = (s) => console.log(s);

async function main() {
  for (const w of ["production", "staging"]) {
    if (!refs[w]) {
      zeile(`ADRESSE MANQUANTE pour « ${w} » : .env doit porter son URL. Rien n'a été lu.`);
      process.exit(2);
    }
  }
  let prod, stag;
  try {
    [prod, stag] = await Promise.all([photo("production"), photo("staging")]);
  } catch (e) {
    zeile(`LECTURE IMPOSSIBLE : ${String(e.message || e).slice(0, 300)}`);
    zeile("Ne pas savoir n'est pas être d'accord : code 2.");
    process.exit(2);
  }

  const v = vergleiche(prod, stag);
  zeile(`production ${prod.tabellen.length} tables · staging ${stag.tabellen.length} tables`);
  if (v.nurInA.length) zeile(`EN PRODUCTION ET PAS EN STAGING (${v.nurInA.length}) : ${v.nurInA.join(", ")}`);
  if (v.nurInB.length) zeile(`EN STAGING ET PAS EN PRODUCTION (${v.nurInB.length}) : ${v.nurInB.join(", ")}`);
  for (const k of v.klassenStreit) zeile(`CLASSE DIFFÉRENTE · ${k.tabelle} : production « ${k.a} », staging « ${k.b} »`);
  if (prod.ohneKlasse.length) zeile(`SANS CLASSE EN PRODUCTION (${prod.ohneKlasse.length}) : ${prod.ohneKlasse.join(", ")}`);
  if (stag.ohneKlasse.length) zeile(`SANS CLASSE EN STAGING (${stag.ohneKlasse.length}) : ${stag.ohneKlasse.join(", ")}`);
  for (const l of v.leseStreit) zeile(`SOURCE LUE DIFFÉRENTE · ${l.domaene} : production « ${l.a} », staging « ${l.b} »`);

  if (nurTabellen.length) {
    const liste = nurTabellen.map((t) => `'${t}'`).join(",");
    for (const [welt, p] of [["production", prod], ["staging", stag]]) {
      const da = nurTabellen.filter((t) => p.tabellen.includes(t));
      const weg = nurTabellen.filter((t) => !p.tabellen.includes(t));
      if (weg.length) zeile(`${welt} : table(s) absente(s) ${weg.join(", ")}`);
      if (!da.length) continue;
      const q = da.map((t) => `select '${t}' as tabelle, count(*)::int as zeilen from public.${t}`).join(" union all ");
      const r = await sql(welt, `${q} order by 1`);
      for (const x of r) zeile(`${welt} · ${x.tabelle} : ${x.zeilen} ligne(s)`);
    }
    void liste;
  }

  zeile(v.einig ? "LES DEUX MONDES S'ACCORDENT." : "LES DEUX MONDES DIVERGENT.");
  process.exit(v.einig ? 0 : 1);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}`
  || process.argv[1].endsWith("schema-vergleich.mjs")) {
  main();
}
