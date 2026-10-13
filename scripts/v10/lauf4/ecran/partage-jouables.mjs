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
//  Sortie 0 toujours : c'est une mesure, pas un verdict. Le rouge appartient
//  au juge, pas au comparateur.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { pruefeFenster } from "./pruefen.mjs";

/** L'état de chaque geste, par son id : jouable, écarté, ou fautif (avec sa cause courte). */
export function schnappschuss() {
  const r = pruefeFenster();
  const gesten = {};
  for (const t of r.tage) {
    for (const e of t.fehler) {
      if (e.id === "(ordre du jour)") continue;
      gesten[e.id] = { stand: "fehlerhaft", erste: String(e.fehler[0] || "").slice(0, 90) };
    }
  }
  // Le juge ne nomme que les fautifs ; les autres se déduisent de ses comptes,
  // donc l'instantané porte AUSSI les totaux, pour qu'un partage sache ce
  // qu'il ne voit pas geste par geste.
  return {
    erzeugt: new Date().toISOString(),
    summe: { tage: r.tage.length, anzahl: r.anzahl, spielbar: r.spielbar, fehlerhaft: Object.keys(gesten).length },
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
  partage.bilanz = {
    verlassen: partis,
    spielbarMehr: gagneAuCompte,
    davonEchteGewinne: Math.max(0, Math.min(partis, gagneAuCompte)),
    davonNurReklassiert: Math.max(0, partis - Math.max(0, gagneAuCompte)),
    neuFehlerhaft: partage.neuFehlerhaft.length,
    andereUrsache: partage.andereUrsache.length,
  };
  return partage;
}

const args = process.argv.slice(2);
const i = args.indexOf("--schnappschuss");
const j = args.indexOf("--vergleichen");
if (i >= 0 && args[i + 1]) {
  const s = schnappschuss();
  writeFileSync(args[i + 1], JSON.stringify(s, null, 1) + "\n");
  process.stdout.write(`instantané écrit : ${args[i + 1]} · ${s.summe.anzahl} geste(s), ${s.summe.spielbar} jouable(s), ${s.summe.fehlerhaft} fautif(s)\n`);
} else if (j >= 0 && args[j + 1] && args[j + 2]) {
  const p = vergleichen(JSON.parse(readFileSync(args[j + 1], "utf8")), JSON.parse(readFileSync(args[j + 2], "utf8")));
  const b = p.bilanz;
  process.stdout.write(`PARTAGE · ${b.verlassen} geste(s) ont quitté le compte des fautifs ; le total des jouables a bougé de ${b.spielbarMehr >= 0 ? "+" : ""}${b.spielbarMehr}.\n`);
  process.stdout.write(`  DEVENUS JOUABLES (un gain)      : ${b.davonEchteGewinne}\n`);
  process.stdout.write(`  RECLASSÉS (PAS un gain)         : ${b.davonNurReklassiert}\n`);
  process.stdout.write(`  NOUVEAUX FAUTIFS (une perte)    : ${b.neuFehlerhaft}\n`);
  process.stdout.write(`  MÊME GESTE, AUTRE CAUSE         : ${b.andereUrsache}\n`);
  if (b.davonNurReklassiert > 0) process.stdout.write("  ATTENTION : une soustraction lirait ces reclassés comme un progrès.\n");
} else {
  process.stdout.write("usage : --schnappschuss <fichier> | --vergleichen <avant> <apres>\n");
}
