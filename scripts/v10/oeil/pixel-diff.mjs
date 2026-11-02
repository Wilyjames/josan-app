// ============================================================
//  04.09.2026 — L'INSTRUMENT QUI DIFFUSE DEUX CAPTURES, PIXEL A PIXEL.
//
//  POURQUOI IL EXISTE. K-1867 demande, mot pour mot, « garder les deux PNG
//  cote a cote et les diffuser pixel a pixel (nombre et boite) » avant de
//  nommer la cause d'un flottement d'empreinte. Ce geste a deja ete fait
//  DEUX FOIS a la main dans cette maison — le 03.09 au soir (K-1755 :
//  « 481 720 pixels differents sur 768x1024, boite plein cadre ») et le
//  04.09 au matin (K-1867 : « 732 369 sur 786 432, 93,13 % ») — et les
//  DEUX FOIS le chiffre est mort avec le couloir qui l'avait produit :
//  il ne reste qu'une phrase dans un commentaire, impossible a rejouer.
//  Une mesure qui ne se rejoue pas n'est pas une mesure, c'est un
//  souvenir. Elle vit donc ici, elle a un banc, et elle rend un OBJET.
//
//  CE QU'IL REND, ET POURQUOI CES CHAMPS-LA. Un nombre de pixels seul ne
//  distingue rien : 93 % de pixels touches a delta 8 et 3 % touches a
//  delta 200 sont deux defauts opposes. Le jugement rend donc, ensemble :
//    · `differents` / `total` / `part` — l'ampleur ;
//    · `boite` {x0,y0,x1,y1} + `zeilen` — l'ETENDUE : une boite plein
//      cadre sur toutes les lignes est la signature d'une AUTRE IMAGE
//      (fond, film, theme) ; une boite etroite sur quelques lignes est
//      celle d'un texte, d'une police ou d'un antialiasing ;
//    · `delta_max` / `delta_moyen` — l'INTENSITE : un delta max faible et
//      general dit « meme image, autre composition » ; un delta max 255
//      localise dit « un element est apparu ou a disparu » ;
//    · `signature` — la phrase que ces quatre chiffres autorisent, et
//      RIEN de plus. Nommer la cause est un acte : il se derive de la
//      mesure, il ne se devine pas.
//
//  IL NE DECODE PAS LE PNG LUI-MEME. `pngjs` est au depot (dependance
//  deja installee) : reecrire un decodeur ici serait un second decodeur,
//  donc un second defaut, exactement la regle du « second mois » de
//  schirm.mjs. Le JUGEMENT, lui, est PUR — il prend deux trames RGBA et
//  rend l'objet — pour que le banc le joue sans toucher un fichier.
//
//  Usage :
//    node scripts/v10/oeil/pixel-diff.mjs <a.png> <b.png> [--json <sortie>]
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

/** LE JUGEMENT, PUR. `a` et `b` : { width, height, data } — data en RGBA
 *  (4 octets par pixel), la forme que rend pngjs comme celle que rend un
 *  canvas. Deux tailles differentes ne se diffusent pas : on le DIT,
 *  on ne compare pas deux grilles qui ne se recouvrent pas.
 *
 *  `seuil` : l'ecart par canal en dessous duquel deux pixels sont tenus
 *  pour identiques. Zero par defaut — une empreinte SHA se fait sur les
 *  octets, et c'est bien l'octet qui a bouge qu'on cherche. */
export function diffUrteil(a, b, seuil = 0) {
  if (!a || !b) return { messbar: false, grund: "une des deux images manque" };
  if (a.width !== b.width || a.height !== b.height) {
    return { messbar: false, grund: `tailles differentes : ${a.width}x${a.height} contre ${b.width}x${b.height}`,
      a: { w: a.width, h: a.height }, b: { w: b.width, h: b.height } };
  }
  const w = a.width, h = a.height;
  const total = w * h;
  let differents = 0, sommeDelta = 0, deltaMax = 0;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  const lignes = new Set();
  const colonnes = new Set();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const d = Math.max(
        Math.abs(a.data[i] - b.data[i]),
        Math.abs(a.data[i + 1] - b.data[i + 1]),
        Math.abs(a.data[i + 2] - b.data[i + 2]),
        Math.abs(a.data[i + 3] - b.data[i + 3]),
      );
      if (d <= seuil) continue;
      differents += 1; sommeDelta += d;
      if (d > deltaMax) deltaMax = d;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      lignes.add(y); colonnes.add(x);
    }
  }
  const part = total ? differents / total : 0;
  const boite = differents ? { x0, y0, x1, y1, breite: x1 - x0 + 1, hoehe: y1 - y0 + 1 } : null;
  const pleinCadre = !!boite && boite.x0 === 0 && boite.y0 === 0 && boite.x1 === w - 1 && boite.y1 === h - 1;
  return {
    messbar: true, identisch: differents === 0,
    breite: w, hoehe: h, total, differents, part,
    prozent: Math.round(part * 10000) / 100,
    boite, plein_cadre: pleinCadre,
    zeilen: lignes.size, spalten: colonnes.size,
    delta_max: deltaMax,
    delta_moyen: differents ? Math.round((sommeDelta / differents) * 100) / 100 : 0,
    signature: signatur({ differents, part, pleinCadre, zeilen: lignes.size, hoehe: h, deltaMax }),
  };
}

/** LA PHRASE QUE LES CHIFFRES AUTORISENT — et rien de plus.
 *  Elle ne nomme jamais un coupable (« la video », « la police ») : elle
 *  nomme la FORME de l'ecart. C'est le lecteur, piece en main, qui
 *  attribue. Un instrument qui accuse a la place du juge a deja menti
 *  une fois dans cette maison (K-1755, le faux ECART pris pour une
 *  regression de l'app). */
export function signatur({ differents, part, pleinCadre, zeilen, hoehe, deltaMax }) {
  if (!differents) return "identique — aucun pixel ne differe";
  const partout = pleinCadre && zeilen >= hoehe * 0.9;
  if (partout && part >= 0.4) {
    return deltaMax <= 120
      ? "ECART GENERAL DE FAIBLE AMPLITUDE sur tout le cadre : une autre IMAGE vue a travers les memes voiles (film, fond, composition) — jamais un antialiasing ni une police"
      : "ECART GENERAL DE FORTE AMPLITUDE sur tout le cadre : une autre PEINTURE (theme, fond opaque, page differente)";
  }
  if (part < 0.05 && zeilen <= Math.max(40, hoehe * 0.1)) {
    return "ECART LOCALISE sur quelques lignes : texte, police, antialiasing ou un element apparu — pas un changement de fond";
  }
  return "ECART PARTIEL : ni plein cadre ni quelques lignes — a lire sur la boite avant d'attribuer";
}

/** Le decodage vit ici, seul, pour que `diffUrteil` reste pur. */
export async function pngLesen(chemin) {
  const { PNG } = await import("pngjs");
  const png = PNG.sync.read(readFileSync(chemin));
  return { width: png.width, height: png.height, data: png.data,
    empreinte: createHash("sha256").update(readFileSync(chemin)).digest("hex").slice(0, 16) };
}

const estCLI = process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("scripts/v10/oeil/pixel-diff.mjs");
if (estCLI) {
  const args = process.argv.slice(2);
  const fichiers = args.filter((a) => !a.startsWith("--"));
  const iJson = args.indexOf("--json");
  const sortie = iJson >= 0 ? args[iJson + 1] : null;
  if (fichiers.length < 2) {
    console.error("usage : node scripts/v10/oeil/pixel-diff.mjs <a.png> <b.png> [--json <sortie>]");
    process.exit(2);
  }
  const a = await pngLesen(fichiers[0]);
  const b = await pngLesen(fichiers[1]);
  const u = diffUrteil(a, b);
  const piece = { a: { chemin: fichiers[0], empreinte: a.empreinte }, b: { chemin: fichiers[1], empreinte: b.empreinte }, urteil: u };
  console.log(JSON.stringify(piece, null, 2));
  if (sortie) writeFileSync(sortie, JSON.stringify(piece, null, 2));
  process.exit(u.messbar ? 0 : 1);
}
