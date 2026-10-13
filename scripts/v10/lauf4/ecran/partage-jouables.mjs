// ============================================================
//  LAUF 4 · K16 · « DEVENU JOUABLE » N'EST PAS « RECLASSÉ ».
//  (13.10.2026, sur la leçon du compteur des gabarits : il est passé de 262 à
//  245, mais DEUX gestes avaient quitté le compte SANS devenir jouables.)
//
//  LE DÉFAUT QUE CET OUTIL REND IMPOSSIBLE. Un paquet de travail fait bouger
//  un compte, et la soustraction se lit comme un gain. Or un geste peut
//  quitter le compte des fautifs de quatre façons, dont une seule est un
//  gain :
//    · DEVENU JOUABLE  il était fautif, le juge le joue maintenant : un gain ;
//    · RECLASSÉ        il a quitté le compte sans devenir jouable (écarté avec
//                      motif, ou son défaut a changé de famille) : PAS un gain ;
//    · RÉGRESSÉ        il était jouable et ne l'est plus : une perte ;
//    · INCHANGÉ        rien n'a bougé pour lui.
//  Un avertissement est une phrase, et une phrase dépend de la relecture de
//  quelqu'un. Ceci est une garde : elle rend le partage, geste par geste.
//
//  LE CATALOGUE DES GABARITS EST CHARGÉ ICI, et ce n'est pas un détail de
//  confort. Fait mesuré le 13.10.2026 : le même juge, sur le même disque, rend
//  3 476 jouables / 2 416 fautifs AVEC le catalogue et 3 183 / 2 709 SANS.
//  Écart : 293 gestes. Un outil aveugle au catalogue aurait donc deux défauts,
//  pas un : ses chiffres ne se comparent pas à ceux du TABLEAU, et un
//  instantané pris avant un paquet de gabarits ne verrait AUCUN gain de ce
//  paquet. D'où la règle de cette maison, écrite dans le code et pas seulement
//  dans un commentaire : l'entrée charge le catalogue comme le juge le charge
//  (`katalogLesen` puis `pruefeFenster(dir, { katalog })`), l'instantané PORTE
//  le régime sous lequel il a été pris, et toute sortie DIT ce régime — « sans
//  catalogue » quand il manque. Comparer deux instantanés de régimes
//  différents est refusé par le bilan : sinon la bascule du régime se lirait
//  comme un gain de 293.
//
//  L'OUTIL NE JUGE PAS DEUX ARBRES LUI-MÊME, et c'est volontaire : le juge lit
//  les fichiers du disque, donc comparer deux têtes demanderait de les
//  échanger sous lui, ce qu'un outil ne doit pas faire au milieu d'un travail.
//  Il prend donc des INSTANTANÉS, écrits quand on veut, et il les compare.
//
//  Usage :
//    node scripts/v10/lauf4/ecran/partage-jouables.mjs --schnappschuss avant.json
//    (… le paquet de travail …)
//    node scripts/v10/lauf4/ecran/partage-jouables.mjs --schnappschuss apres.json
//    node scripts/v10/lauf4/ecran/partage-jouables.mjs --vergleichen avant.json apres.json
//  Options : --rezepte <dossier> (un autre catalogue), --drehbuch <dossier>,
//  --ohne-katalog (le chiffre aveugle, qui se DIT aveugle partout).
//  Sortie 0 toujours : c'est une mesure, pas un verdict. Le rouge appartient
//  au juge, pas au comparateur.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pruefeFenster } from "./pruefen.mjs";
import { katalogLesen, REZEPTE_DIR } from "./rezepte.mjs";
import { DREHBUCH_DIR } from "../geste-schema.mjs";

/** Le régime d'un instantané, en une phrase qui se compare et se lit. */
export function katalogWort(k) {
  if (!k) return "régime INCONNU (instantané d'avant cette garde)";
  if (!k.geladen) return "SANS CATALOGUE";
  return `avec catalogue : ${k.familien.length} famille(s)`;
}

/** La signature du régime : deux instantanés ne se comparent que si elle est la même. */
export function katalogSignatur(k) {
  if (!k) return "unbekannt";
  if (!k.geladen) return "ohne";
  return `mit:${k.familien.join(",")}`;
}

/**
 * L'état de chaque geste, par son id : jouable, écarté, ou fautif (avec sa
 * cause courte) — pris SOUS LE MÊME CATALOGUE QUE LE JUGE, sauf refus explicite.
 */
export function schnappschuss({ rezepte = undefined, drehbuch = DREHBUCH_DIR, ohneKatalog = false } = {}) {
  const ort = rezepte || REZEPTE_DIR;
  const kat = ohneKatalog ? { rezepte: new Map(), fehler: [] } : katalogLesen(ort);
  const katalog = {
    geladen: !ohneKatalog && kat.rezepte.size > 0,
    ort: ohneKatalog ? null : ort,
    familien: [...kat.rezepte.keys()].sort(),
    fehler: kat.fehler,
  };
  const r = pruefeFenster(drehbuch, { katalog: kat.rezepte });
  const gesten = {};
  for (const t of r.tage) {
    for (const e of t.fehler) {
      if (e.id === "(ordre du jour)") continue;
      gesten[e.id] = { stand: "fehlerhaft", erste: String(e.fehler[0] || "").slice(0, 90) };
    }
  }
  // Le juge ne nomme que les fautifs ; les autres se déduisent de ses comptes,
  // donc l'instantané porte AUSSI les totaux, pour qu'un partage sache ce
  // qu'il ne voit pas geste par geste. `uebersprungen` et `nurTrocken` y sont
  // parce que ce sont les deux portes de sortie du compte des fautifs qui ne
  // sont PAS un gain : écarté avec motif, et jouable à blanc seulement.
  return {
    erzeugt: new Date().toISOString(),
    katalog,
    summe: {
      tage: r.tage.length, anzahl: r.anzahl, spielbar: r.spielbar,
      nurTrocken: r.nurTrocken,
      uebersprungen: r.tage.reduce((n, t) => n + (t.uebersprungen || 0), 0),
      fehlerhaft: Object.keys(gesten).length,
    },
    gesten,
  };
}

export function vergleichen(avant, apres) {
  const a = avant.gesten || {}, b = apres.gesten || {};
  const partage = { verlassenDasKonto: [], neuFehlerhaft: [], andereUrsache: [], unveraendert: 0 };
  for (const id of Object.keys(a)) {
    if (!(id in b)) partage.verlassenDasKonto.push(id);
    else if (a[id].erste !== b[id].erste) partage.andereUrsache.push({ id, vorher: a[id].erste, nachher: b[id].erste });
    else partage.unveraendert++;
  }
  for (const id of Object.keys(b)) if (!(id in a)) partage.neuFehlerhaft.push(id);
  // LE PARTAGE QUI COMPTE : un geste qui a quitté le compte des fautifs est un
  // GAIN seulement si le total des jouables a monté d'autant. Sinon il a été
  // RECLASSÉ, et le dire est tout l'objet de cet outil.
  const gagneAuCompte = (apres.summe.spielbar || 0) - (avant.summe.spielbar || 0);
  const partis = partage.verlassenDasKonto.length;
  // DEUX RÉGIMES DE CATALOGUE NE SE COMPARENT PAS : la bascule déplace 293
  // gestes à elle seule, ce qui se lirait comme un gain du paquet de travail.
  const gleich = katalogSignatur(avant.katalog) === katalogSignatur(apres.katalog);
  partage.katalog = {
    vergleichbar: gleich,
    vorher: katalogWort(avant.katalog),
    nachher: katalogWort(apres.katalog),
  };
  partage.bilanz = {
    verlassen: partis,
    spielbarMehr: gagneAuCompte,
    davonEchteGewinne: gleich ? Math.max(0, Math.min(partis, gagneAuCompte)) : null,
    davonNurReklassiert: gleich ? Math.max(0, partis - Math.max(0, gagneAuCompte)) : null,
    neuFehlerhaft: partage.neuFehlerhaft.length,
    andereUrsache: partage.andereUrsache.length,
    nurTrockenMehr: (apres.summe.nurTrocken || 0) - (avant.summe.nurTrocken || 0),
    uebersprungenMehr: (apres.summe.uebersprungen || 0) - (avant.summe.uebersprungen || 0),
    katalogVergleichbar: gleich,
  };
  return partage;
}

// LA LIGNE DE COMMANDE NE S'EXÉCUTE QUE SI ON L'APPELLE (idiome de la maison,
// pruefen.mjs) : sans cette garde, importer l'outil — ce que fait son banc —
// imprimait sa ligne d'usage au milieu de la sortie de qui l'importe.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = undefined) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const i = args.indexOf("--schnappschuss");
  const j = args.indexOf("--vergleichen");
  if (i >= 0 && args[i + 1]) {
    const s = schnappschuss({ rezepte: arg("--rezepte"), drehbuch: arg("--drehbuch", DREHBUCH_DIR), ohneKatalog: args.includes("--ohne-katalog") });
    for (const f of s.katalog.fehler) process.stdout.write(`gabarit refusé : ${f}\n`);
    writeFileSync(args[i + 1], JSON.stringify(s, null, 1) + "\n");
    process.stdout.write(`instantané écrit : ${args[i + 1]} · ${katalogWort(s.katalog)}\n`);
    process.stdout.write(`  ${s.summe.anzahl} geste(s), ${s.summe.spielbar} jouable(s), ${s.summe.nurTrocken} à blanc seulement, `
      + `${s.summe.uebersprungen} écarté(s) avec motif, ${s.summe.fehlerhaft} fautif(s)\n`);
    if (!s.katalog.geladen) process.stdout.write("  ATTENTION : SANS CATALOGUE. Ces chiffres ne se comparent pas à ceux du TABLEAU, "
      + "et un paquet de gabarits n'y montrerait aucun gain.\n");
  } else if (j >= 0 && args[j + 1] && args[j + 2]) {
    const p = vergleichen(JSON.parse(readFileSync(args[j + 1], "utf8")), JSON.parse(readFileSync(args[j + 2], "utf8")));
    const b = p.bilanz;
    process.stdout.write(`RÉGIME · avant : ${p.katalog.vorher} · après : ${p.katalog.nachher}\n`);
    if (!p.katalog.vergleichbar) {
      process.stdout.write("REFUS DU BILAN : les deux instantanés n'ont pas été pris sous le même catalogue de gabarits. "
        + "La bascule du régime déplace à elle seule des centaines de gestes ; elle se lirait comme un gain du paquet de travail. "
        + "Reprenez les DEUX instantanés sous le même régime.\n");
    }
    process.stdout.write(`PARTAGE · ${b.verlassen} geste(s) ont quitté le compte des fautifs ; le total des jouables a bougé de ${b.spielbarMehr >= 0 ? "+" : ""}${b.spielbarMehr}.\n`);
    const chiffre = (x) => (x === null ? "non mesurable (régimes différents)" : x);
    process.stdout.write(`  DEVENUS JOUABLES (un gain)      : ${chiffre(b.davonEchteGewinne)}\n`);
    process.stdout.write(`  RECLASSÉS (PAS un gain)         : ${chiffre(b.davonNurReklassiert)}\n`);
    process.stdout.write(`  NOUVEAUX FAUTIFS (une perte)    : ${b.neuFehlerhaft}\n`);
    process.stdout.write(`  MÊME GESTE, AUTRE CAUSE         : ${b.andereUrsache}\n`);
    process.stdout.write(`  dont sorties QUI NE SONT PAS UN GAIN : ${b.uebersprungenMehr >= 0 ? "+" : ""}${b.uebersprungenMehr} écarté(s) avec motif, `
      + `${b.nurTrockenMehr >= 0 ? "+" : ""}${b.nurTrockenMehr} jouable(s) à blanc seulement\n`);
    if (b.davonNurReklassiert > 0) process.stdout.write("  ATTENTION : une soustraction lirait ces reclassés comme un progrès.\n");
  } else {
    process.stdout.write("usage : --schnappschuss <fichier> [--rezepte <dossier>] [--drehbuch <dossier>] [--ohne-katalog] | --vergleichen <avant> <apres>\n");
  }
}
