// =============================================================================
// scripts/daten/dokumente-verwaiste-dateien-zaehlen.mjs — K3-DOKUMENT-VERSIONEN,
// DOK-SCHLANK C (#43 6533064417).
//
// LES OCTETS QUE PLUS AUCUNE FICHE NE DÉSIGNE : ON LES COMPTE. ON NE LES
// TOUCHE PAS.
// =============================================================================
// LE FAIT (DOK-SCHLANK C, mesure de Deploy du 30.10.2026 20:15Z) : `file:*`
// porte 44 pièces et 21 Mo. `freigeben`, `versenden` et `exportieren`
// (ablage.js) tirent un PDF sous `dokp-<uid>` et déposent une pièce de retour
// sous `dokr-<uid>` ; quand la fiche qui les désignait est remplacée par une
// version neuve, le pointeur part avec elle et les octets restent.
//
// CE SCRIPT NE SUPPRIME RIEN, ET IL N'EN A PAS LE MOYEN : il n'y a pas de
// geste d'écriture ici, pas de `--ja`, pas de delete, pas de
// `papierkorb_frist_leeren`. **Supprimer et la Frist du Papierkorb demandent
// un OK propre du Inhaber** (DOK-SCHLANK C), et ce n'est pas à ce script de
// le prendre. Il LIT, il COMPTE, il LISTE des identifiants — jamais un
// contenu, jamais un nom de personne.
//
// CE QU'IL REGARDE. Toute clé `file:dokp-*` / `file:dokr-*`, et tous les
// pointeurs que les fiches portent :
//   · `ausgabe.dateiId`      — le dernier tirage de la fiche ;
//   · `rueckgabe.dateiId`    — la pièce signée déposée ;
//   · `rueckmeldung.dateiId` — le retour au manager ;
//   · `unterschriften[].*`   — par prudence, tout champ qui ressemble à un id
//     de pièce dans la fiche, à n'importe quelle profondeur : mieux vaut
//     compter un fichier VIVANT de trop qu'en déclarer un orphelin à tort.
// ET IL REGARDE AUSSI L'ARCHIVE (`dokumente_versionen`, DOK-SCHLANK A) : une
// version partie dans l'archive garde ses pointeurs, et ses octets ne sont
// donc PAS orphelins. Les oublier ferait passer pour mortes des pièces que
// la chaîne désigne encore — c'est l'erreur à ne pas faire ici.
//
//   node scripts/daten/dokumente-verwaiste-dateien-zaehlen.mjs --staging
//   node scripts/daten/dokumente-verwaiste-dateien-zaehlen.mjs --ref <ref> [--liste]
//
// `--liste` imprime les identifiants des orphelins (`dokp-…`, leur taille et
// leur âge) pour que le Inhaber décide sur des faits. Sans elle : les nombres.
// LE JETON N'EST PAS DANS LE CODE : `SUPABASE_ACCESS_TOKEN` dans l'environnement.
// TOUT PASSE EN `begin transaction read only`.
// =============================================================================
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const hat = (n) => argv.includes(n);

/** Tous les identifiants de pièce qu'une valeur porte, à n'importe quelle
 *  profondeur. PUR, exporté pour le banc.
 *  LARGE EXPRÈS : on cherche les pointeurs VIVANTS, et un pointeur manqué
 *  ferait déclarer orphelin un fichier qui ne l'est pas. Le prix d'un
 *  pointeur de trop est un orphelin non vu ; le prix d'un pointeur manqué
 *  serait une pièce perdue. Les deux ne se valent pas. */
export function zeigerIn(wert, aus = new Set()) {
  if (wert == null) return aus;
  if (typeof wert === "string") {
    if (/^dok[pr]-[A-Za-z0-9_-]+$/.test(wert)) aus.add(wert);
    return aus;
  }
  if (Array.isArray(wert)) { for (const x of wert) zeigerIn(x, aus); return aus; }
  if (typeof wert === "object") { for (const x of Object.values(wert)) zeigerIn(x, aus); return aus; }
  return aus;
}

/** Les orphelins : les pièces que PERSONNE ne désigne. PUR, exporté. */
export function verwaist(dateien, zeiger) {
  const lebend = zeiger instanceof Set ? zeiger : new Set(zeiger);
  return dateien.filter((d) => !lebend.has(d.id));
}

/** Le SQL — exporté pour le banc, qui le joue sur PGlite. */
export function sqlFuer(geste) {
  if (geste === "dateien") {
    // Les clés d'octets : on prend l'id, la TAILLE et l'âge. Jamais le contenu.
    return `select substring(a.key from 6) as id, octet_length(a.value) as bytes, a.updated_at
              from public.app_state a
             where a.key like 'file:dokp-%' or a.key like 'file:dokr-%'
             order by a.key`;
  }
  if (geste === "zeiger") {
    // LES DEUX SOURCES : la clé chaude ET l'archive. Oublier la seconde
    // ferait passer pour orphelines des pièces que la chaîne désigne encore.
    return `select 'kv' as quelle, a.value as text from public.app_state a where a.key = 'state:dokumente'
            union all
            select 'archiv' as quelle, v.daten_text as text from public.dokumente_versionen v where v.key = 'state:dokumente'`;
  }
  throw new Error(`geste inconnu : ${geste}`);
}

async function sql(ref, query) {
  if (!process.env.SUPABASE_ACCESS_TOKEN) {
    throw new Error("SUPABASE_ACCESS_TOKEN fehlt in der Umgebung (das Token steht nicht im Code).");
  }
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only;\n${query};\nrollback;` }),
    signal: AbortSignal.timeout(600_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

async function main() {
  const ref = hat("--staging") ? STAGING : opt("--ref");
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("Eine Umgebung ist Pflicht : --staging, oder --ref <Projekt-Referenz>.");
    process.exit(2);
  }
  const mb = (b) => (Number(b || 0) / 1024 / 1024).toFixed(2) + " MB";

  const dateien = (await sql(ref, sqlFuer("dateien"))).map((d) => ({
    id: d.id, bytes: Number(d.bytes || 0), updated_at: d.updated_at,
  }));
  const quellen = await sql(ref, sqlFuer("zeiger"));
  const zeiger = new Set();
  let ausKv = 0, ausArchiv = 0;
  for (const q of quellen) {
    let wert = null;
    try { wert = JSON.parse(q.text || "null"); } catch { continue; }
    const vorher = zeiger.size;
    zeigerIn(wert, zeiger);
    if (q.quelle === "kv") ausKv += zeiger.size - vorher; else ausArchiv += zeiger.size - vorher;
  }
  const waisen = verwaist(dateien, zeiger);
  const summe = (l) => l.reduce((n, d) => n + d.bytes, 0);

  console.log(`Umgebung: ${ref === STAGING ? "Staging" : "Produktion"}`);
  console.log(`  Dateien dokp/dokr   ${dateien.length}   ${mb(summe(dateien))}`);
  console.log(`  lebende Zeiger      ${zeiger.size}   (aus dem Schlüssel ${ausKv}, aus dem Archiv ${ausArchiv})`);
  console.log(`  davon verwaist      ${waisen.length}   ${mb(summe(waisen))}`);
  console.log(`  noch benutzt        ${dateien.length - waisen.length}   ${mb(summe(dateien) - summe(waisen))}`);
  // Un pointeur qui ne trouve PAS son fichier est l'autre défaut, et il est
  // plus grave : la fiche montre une pièce qui n'existe plus.
  const bekannt = new Set(dateien.map((d) => d.id));
  const ohneDatei = [...zeiger].filter((z) => !bekannt.has(z));
  console.log(`  Zeiger OHNE Datei   ${ohneDatei.length}${ohneDatei.length ? "   ← wichtiger als die Waisen: die Fiche zeigt auf nichts" : ""}`);

  if (hat("--liste")) {
    console.log("\nVerwaiste Dateien (nur Kennungen, Größe, Alter — kein Inhalt):");
    for (const d of waisen.slice().sort((a, b) => b.bytes - a.bytes)) {
      console.log(`  ${d.id.padEnd(28)} ${String(d.bytes).padStart(9)} B   ${d.updated_at || "—"}`);
    }
    if (ohneDatei.length) {
      console.log("\nZeiger ohne Datei:");
      for (const z of ohneDatei) console.log(`  ${z}`);
    }
  } else if (waisen.length) {
    console.log("\n--liste zeigt die Kennungen.");
  }

  console.log("\nTROCKENLAUF. Nichts wurde gelöscht, und dieses Skript kann es nicht:");
  console.log("es hat keinen schreibenden Lauf. Löschen und die Papierkorb-Frist");
  console.log("(papierkorb_frist_leeren) brauchen ein eigenes OK des Inhabers — DOK-SCHLANK C.");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
