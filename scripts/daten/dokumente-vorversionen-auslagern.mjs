// =============================================================================
// scripts/daten/dokumente-vorversionen-auslagern.mjs — K3-DOKUMENT-VERSIONEN,
// DOK-SCHLANK A (#43 6533023223, Ergänzung 6533064417).
//
// LES VERSIONS DÉPASSÉES QUITTENT `state:dokumente`. AUCUNE N'EST SUPPRIMÉE.
// =============================================================================
// MESURÉ EN PRODUCTION (Deploy, lecture seule, 30.10.2026 20:15Z) : 1055 fiches
// et 8,4 Mo pour 171 chaînes ; 880 fiches (87 %, 7,3 Mo) sont des versions
// dépassées. La clé entière est lue au démarrage et réécrite à chaque geste.
//
// CE QUE CE SCRIPT FAIT, ET CE QU'IL NE FAIT PAS.
//  · Il DÉPLACE les versions dépassées SANS SIGNATURE ET SANS SORTIE vers
//    `dokumente_versionen` (texte à l'octet). Rien n'est supprimé, jamais.
//  · Il ne touche NI la version qui fait foi, NI une version signée, tirée,
//    distribuée, envoyée ou revenue. Le SERVEUR juge (la règle est dans la
//    migration 20261031124000, `dokumente_vorversionen_plan_text`) ; ce
//    script ne décide rien, il appelle et il compte.
//  · Il n'allume AUCUN interrupteur. Le chemin de lecture neuf du client
//    (`read_from["dokumente:archiv"]`) reste éteint, et il n'est pas
//    nécessaire : la chaîne se recharge par `dokumente_versionen_lesen`.
//
// LE JETON N'EST PAS DANS LE CODE : `SUPABASE_ACCESS_TOKEN` dans
// l'environnement, comme scripts/w4/lese-schalter.mjs. Il ne s'imprime jamais.
// LA SORTIE NE PORTE QUE DES NOMBRES : aucune valeur de fiche, aucun nom.
// IL N'Y A PAS DE PASSAGE SANS `--ja`, et c'est voulu : sans lui, le script
// LIT et s'arrête (exit 2 si un geste écrivant est demandé sans `--ja`).
//
// L'ORDRE, ET C'EST DEPLOY QUI LE FAIT — PAS L'AUTEUR DE CE SCRIPT :
//
//   1) VUE D'AVANT (lecture seule, Staging puis Prod) :
//        node scripts/daten/dokumente-vorversionen-auslagern.mjs vorschau --staging
//        node scripts/daten/dokumente-vorversionen-auslagern.mjs vorschau --ref <prod>
//      → gesamt, ketten, geltend, auslagerbar, gehalten (avec motifs), MB
//        vorher/nachher. Le nombre `auslagerbar` est celui à repasser en
//        `--erwartet`.
//
//   2) SICHERUNG hors base (en plus de celle que le passage écrit lui-même) :
//        … sicherung --ref <ref> --datei <chemin>
//      → la valeur ENTIÈRE de la clé dans un fichier, et son empreinte SHA-256.
//        Lecture seule. À garder jusqu'à ce que le résultat soit accepté.
//
//   3) LE PASSAGE (Staging d'abord, Prod ensuite, avec l'OK du Inhaber) :
//        … auslagern --ref <ref> --erwartet <n> --lauf <nom> --ja
//      → s'arrête NET si le nombre ne tombe pas (rien n'est changé), s'arrête
//        net si quelqu'un a écrit entre-temps (CAS sur la version).
//
//   4) VUE D'APRÈS (lecture seule) :
//        … nachher --ref <ref> --lauf <nom>
//      → gesamt, MB, lignes d'archive, et la comparaison avec l'attendu.
//
//   5) LE RETOUR, si quoi que ce soit déplaît :
//        … rollback --ref <ref> --lauf <nom> --ja
//      → réécrit la SAUVEGARDE du passage, octet pour octet, et vide les
//        lignes d'archive de ce passage. L'égalité à l'octet est vraie par
//        CONSTRUCTION (le passage a gardé le texte d'avant), pas espérée ;
//        le script la REVÉRIFIE quand même contre le fichier de l'étape 2 si
//        on le lui donne (`--datei`).
//
// Le retour reste permis tant que personne n'a réécrit la clé après le
// passage. Dès qu'un geste normal a eu lieu, le retour refuse (kollision) :
// il ne doit pas effacer le travail de quelqu'un. Les fiches, elles, restent
// dans l'archive et sont lisibles par `dokumente_versionen_lesen`.
// =============================================================================
import crypto from "node:crypto";
import fs from "node:fs";
import process from "node:process";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const hat = (n) => argv.includes(n);

/** Les deux seules clés admises — la même liste que la migration. Rien
 *  d'autre n'entre dans le SQL, et la clé n'est pas un paramètre libre. */
export function keyFuer({ demo = false } = {}) {
  return demo ? "demo:state:dokumente" : "state:dokumente";
}

/** Le nom d'un passage : ce qui relie la sauvegarde, les lignes d'archive et
 *  le retour. Fermé par une expression : il entre dans le SQL. */
export function laufPruefen(l) {
  const s = String(l == null ? "" : l).trim();
  if (!/^[a-z0-9][a-z0-9_-]{2,63}$/.test(s)) {
    throw new Error(`--lauf : nom attendu [a-z0-9_-], 3 à 64 signes (reçu : ${s.length} signe(s))`);
  }
  return s;
}

/** Le SQL de chaque geste — exporté pour le banc, qui le joue sur PGlite. */
export function sqlFuer(geste, { key, version = null, erwartet = null, lauf = null } = {}) {
  const k = key === "demo:state:dokumente" ? "demo:state:dokumente" : "state:dokumente";
  if (geste === "vorschau") {
    return `select public.dokumente_vorversionen_vorschau('${k}') as r`;
  }
  if (geste === "sicherung") {
    // La valeur entière, et sa taille. Lecture seule.
    return `select a.value as wert, a.version as version, octet_length(a.value) as bytes
              from public.app_state a where a.key = '${k}'`;
  }
  if (geste === "auslagern") {
    const e = erwartet == null ? "null" : String(Number.parseInt(erwartet, 10));
    return `select public.dokumente_vorversionen_auslagern('${k}', ${Number(version)}, ${e}, '${laufPruefen(lauf)}') as r`;
  }
  if (geste === "rollback") {
    return `select public.dokumente_vorversionen_rueckweg('${k}', '${laufPruefen(lauf)}') as r`;
  }
  if (geste === "nachher") {
    return `select jsonb_build_object(
        'gesamt',   (select json_array_length(a.value::json) from public.app_state a where a.key = '${k}'),
        'version',  (select a.version from public.app_state a where a.key = '${k}'),
        'bytes',    (select octet_length(a.value) from public.app_state a where a.key = '${k}'),
        'archiv',   (select count(*) from public.dokumente_versionen v where v.key = '${k}'),
        'lauf',     (select to_jsonb(l) - 'vorher_text'
                       from public.dokumente_auslagerung_laeufe l
                      where l.key = '${k}'${lauf ? ` and l.lauf = '${laufPruefen(lauf)}'` : ""}
                      order by l.gefahren_am desc limit 1)
      ) as r`;
  }
  throw new Error(`geste inconnu : ${geste}`);
}

/** Ce que la vue d'avant montre à l'humain. PUR, exporté pour le banc : une
 *  ligne de nombres, jamais une valeur. */
export function vorschauZeilen(v) {
  const mb = (b) => (Number(b || 0) / 1024 / 1024).toFixed(2) + " MB";
  const g = v && v.haltegruende ? v.haltegruende : {};
  return [
    `Schlüssel        ${v.key}  (version ${v.version == null ? "—" : v.version})`,
    `Einträge gesamt  ${v.gesamt}   in ${v.ketten} Kette(n)`,
    `geltende Fassung ${v.geltend}   ← bleibt, immer`,
    `auslagerbar      ${v.auslagerbar}   ← ohne Unterschrift und ohne Ausgang`,
    `gehalten         ${v.gehalten}${Object.keys(g).length ? "   (" + Object.entries(g).map(([n, z]) => `${n}: ${z}`).join(", ") + ")" : ""}`,
    `schon im Archiv  ${v.schon_archiviert}`,
    `Größe            ${mb(v.bytes_vorher)} → ${mb(v.bytes_nachher)}   (Archiv ${mb(v.bytes_archiv)})`,
    `--erwartet       ${v.auslagerbar}`,
  ];
}

async function sql(ref, query, { lesen = false } = {}) {
  if (!process.env.SUPABASE_ACCESS_TOKEN) {
    throw new Error("SUPABASE_ACCESS_TOKEN fehlt in der Umgebung (das Token steht nicht im Code).");
  }
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: lesen ? `begin transaction read only;\n${query};\nrollback;` : query }),
    signal: AbortSignal.timeout(600_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

/** La cible, TOUJOURS explicite : sans --staging ni --ref, rien n'est visé. */
function zielOderRaus() {
  const ref = hat("--staging") ? STAGING : opt("--ref");
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("Eine Umgebung ist Pflicht : --staging, oder --ref <Projekt-Referenz>.");
    process.exit(2);
  }
  return ref;
}

const umgebung = (ref) => (ref === STAGING ? "Staging" : "Produktion");

async function main() {
  const geste = argv[0] || "vorschau";
  const key = keyFuer({ demo: hat("--demo") });

  if (geste === "vorschau") {
    const ref = zielOderRaus();
    const [z] = await sql(ref, sqlFuer("vorschau", { key }), { lesen: true });
    console.log(`Umgebung: ${umgebung(ref)}`);
    for (const l of vorschauZeilen(z.r)) console.log("  " + l);
    console.log("\nNichts wurde geändert (Trockenlauf). Der Lauf braucht --ja.");
    return;
  }

  if (geste === "sicherung") {
    const ref = zielOderRaus();
    const datei = opt("--datei");
    if (!datei) { console.error("sicherung braucht --datei <Pfad>."); process.exit(2); }
    const [z] = await sql(ref, sqlFuer("sicherung", { key }), { lesen: true });
    if (!z || z.wert == null) { console.error(`Der Schlüssel ${key} hat keine Zeile.`); process.exit(1); }
    fs.writeFileSync(datei, z.wert);
    const sha = crypto.createHash("sha256").update(z.wert).digest("hex");
    console.log(`Umgebung: ${umgebung(ref)}`);
    console.log(`  Sicherung   ${datei}`);
    console.log(`  Einträge    ${JSON.parse(z.wert).length}`);
    console.log(`  Bytes       ${z.bytes}`);
    console.log(`  version     ${z.version}`);
    console.log(`  SHA-256     ${sha}`);
    console.log("\nLesend. Diese Datei bis zur Abnahme behalten.");
    return;
  }

  if (geste === "nachher") {
    const ref = zielOderRaus();
    const [z] = await sql(ref, sqlFuer("nachher", { key, lauf: opt("--lauf") }), { lesen: true });
    const mb = (b) => (Number(b || 0) / 1024 / 1024).toFixed(2) + " MB";
    const r = z.r || {};
    console.log(`Umgebung: ${umgebung(ref)}`);
    console.log(`  Einträge gesamt  ${r.gesamt}   (version ${r.version})`);
    console.log(`  Größe            ${mb(r.bytes)}`);
    console.log(`  Archivzeilen     ${r.archiv}`);
    if (r.lauf) {
      const l = r.lauf;
      console.log(`  Lauf             ${l.lauf}  ${l.gefahren_am}`);
      console.log(`    vorher         ${l.anzahl_vorher} Einträge, ${mb(l.bytes_vorher)}`);
      console.log(`    ausgelagert    ${l.anzahl_ausgelagert}`);
      console.log(`    nachher        ${mb(l.bytes_nachher)}`);
      console.log(`    version        ${l.kv_version_vorher} → ${l.kv_version_nachher}`);
      if (l.zurueckgenommen_am) console.log(`    ZURÜCKGENOMMEN ${l.zurueckgenommen_am}`);
      const soll = Number(l.anzahl_vorher) - Number(l.anzahl_ausgelagert);
      console.log(`  Rechnung         ${l.anzahl_vorher} − ${l.anzahl_ausgelagert} = ${soll}`
        + (Number(r.gesamt) === soll ? "  ✓ stimmt" : `  ✗ gezählt ${r.gesamt}`));
      if (Number(r.gesamt) !== soll) process.exitCode = 1;
    }
    console.log("\nLesend.");
    return;
  }

  // ------------------- ce qui ÉCRIT : --ref ET --ja, sans exception -----------
  if (!["auslagern", "rollback"].includes(geste)) {
    console.error(`geste inconnu : ${geste}. vorschau | sicherung | auslagern | nachher | rollback`);
    process.exit(2);
  }
  const ref = opt("--ref");
  if (!ref || ![PRODUKTION, STAGING].includes(ref) || !hat("--ja")) {
    console.error("Schreiben verlangt --ref <Projekt-Referenz> und --ja (Deploy-Agent allein).");
    console.error("Es gibt absichtlich keinen Lauf ohne --ja.");
    process.exit(2);
  }
  const lauf = laufPruefen(opt("--lauf"));

  if (geste === "auslagern") {
    const erwartet = opt("--erwartet");
    if (erwartet == null || !/^\d+$/.test(String(erwartet))) {
      console.error("auslagern verlangt --erwartet <Zahl> aus der Vorschau (Stopp bei Abweichung).");
      process.exit(2);
    }
    // La version se lit JUSTE avant, et c'est elle qui fait le compare-and-swap :
    // quelqu'un qui écrit entre les deux fait échouer le passage, il ne l'écrase pas.
    const [v] = await sql(ref, sqlFuer("vorschau", { key }), { lesen: true });
    const vor = v.r || {};
    console.log(`Umgebung: ${umgebung(ref)}`);
    for (const l of vorschauZeilen(vor)) console.log("  " + l);
    if (Number(vor.auslagerbar) !== Number(erwartet)) {
      console.error(`\nSTOPP : --erwartet ${erwartet}, gezählt ${vor.auslagerbar}. Nichts geändert.`);
      process.exit(1);
    }
    const [z] = await sql(ref, sqlFuer("auslagern", { key, version: vor.version, erwartet, lauf }));
    const r = z.r || {};
    if (!r.ok) {
      console.error(`\nSTOPP : ${r.grund}` + (r.grund === "abweichung"
        ? ` (erwartet ${r.erwartet}, gefunden ${r.gefunden})`
        : r.grund === "kollision" ? " — jemand hat zwischenzeitlich geschrieben. Nichts geändert; Vorschau neu fahren."
        : ""));
      process.exit(1);
    }
    const mb = (b) => (Number(b || 0) / 1024 / 1024).toFixed(2) + " MB";
    console.log(`\n  Lauf          ${r.lauf}`);
    console.log(`  ausgelagert   ${r.ausgelagert}   geblieben ${r.geblieben} von ${r.gesamt}`);
    console.log(`  Größe         ${mb(r.bytes_vorher)} → ${mb(r.bytes_nachher)}`);
    console.log(`  version       ${vor.version} → ${r.version}`);
    console.log(`\nKein Eintrag wurde gelöscht. Rückweg:`);
    console.log(`  node ${process.argv[1].replace(/^.*\/scripts\//, "scripts/")} rollback --ref ${ref} --lauf ${r.lauf} --ja`);
    return;
  }

  // rollback
  const [z] = await sql(ref, sqlFuer("rollback", { key, lauf }));
  const r = z.r || {};
  if (!r.ok) {
    console.error(`STOPP : ${r.grund}`
      + (r.grund === "kollision" ? ` (erwartet version ${r.erwartet}, gefunden ${r.gefunden}) — nach dem Lauf wurde geschrieben; der Rückweg überschreibt fremde Arbeit nicht.` : "")
      + (r.grund === "lauf_unbekannt" ? ` — kein Lauf ${lauf} auf ${key}.` : ""));
    process.exit(1);
  }
  console.log(`Umgebung: ${umgebung(ref)}`);
  console.log(`  Lauf           ${r.lauf}`);
  console.log(`  zurückgeholt   ${r.zurueck} Archivzeile(n)`);
  console.log(`  Einträge       ${r.anzahl}`);
  console.log(`  version        → ${r.version}`);
  console.log(`  byte-gleich    ${r.byte_gleich ? "ja" : "NEIN — bitte melden"}`);
  if (!r.byte_gleich) process.exitCode = 1;

  // Gegenprobe gegen die Datei aus Schritt 2, wenn sie dasteht.
  const datei = opt("--datei");
  if (datei) {
    const [s] = await sql(ref, sqlFuer("sicherung", { key }), { lesen: true });
    const jetzt = crypto.createHash("sha256").update(s.wert).digest("hex");
    const vorher = crypto.createHash("sha256").update(fs.readFileSync(datei, "utf8")).digest("hex");
    console.log(`  SHA-256        ${jetzt === vorher ? "gleich wie " + datei : "ABWEICHUNG gegen " + datei}`);
    if (jetzt !== vorher) process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
