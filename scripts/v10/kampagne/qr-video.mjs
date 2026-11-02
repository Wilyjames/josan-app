// ============================================================
//  VT2609 · GÉNÉRATEUR DE CAMÉRA FACTICE (11.09.2026).
//
//  Chrome sait remplacer une VRAIE caméra par un fichier vidéo, par trois
//  drapeaux (schirm.mjs, JOSAN_V10_KAMERA) : --use-fake-device-for-media-
//  stream, --use-fake-ui-for-media-stream, --use-file-for-fake-video-
//  capture=<fichier>. Ce module fabrique CE fichier : un .y4m (YUV4MPEG2,
//  I420 4:2:0, non compressé — aucune dépendance neuve) dont chaque frame
//  porte, ou non, le QR d'un texte donné.
//
//  Le format .y4m : une ligne d'en-tête « YUV4MPEG2 W<l> H<h> F<fps>:1 Ip
//  A1:1 C420 », puis pour chaque frame une ligne « FRAME » suivie des
//  plans Y (l×h octets), U et V (l/2 × h/2 octets chacun). Le QR (noir sur
//  blanc) se dessine SEULEMENT dans le plan Y — 0 = noir, 255 = blanc ; U
//  et V restent à 128 partout (aucune chrominance : du gris pur, jamais de
//  couleur). Un texte vide dessine une frame blanche unie (aucun code
//  visible) — utile pour un « avant » sans QR, ou un blanc entre deux
//  articles.
//
//  L'AUTORITÉ DU QR RESTE `qrcode` (déjà dans node_modules, déjà celle de
//  l'app — src/lib/qr.js, QRCode.create). On ne réimplémente aucun codec :
//  on ne fait QUE rasteriser la matrice de modules qu'il rend dans un plan
//  Y, exactement comme qr.js la dessine déjà en chemins SVG.
// ============================================================
import QRCode from "qrcode";
import { openSync, writeSync, closeSync } from "node:fs";
import { dirname } from "node:path";
import { mkdirSync } from "node:fs";

// Zone de silence (quiet zone) — 4 modules, la marge que l'app elle-même
// pose par défaut (qr.js, `margin = 2` en unités SVG doublées ici pour une
// caméra qui peut cadrer plus large qu'une étiquette imprimée).
const MARGE_MODULES = 4;

/** La matrice de modules d'un texte — jamais recalculée : c'est celle de
 *  `qrcode`, la même que src/lib/qr.js utilise pour les vrais QR de l'app. */
export function qrMatrice(text, { errorCorrectionLevel = "M" } = {}) {
  const qr = QRCode.create(String(text == null ? "" : text), { errorCorrectionLevel });
  return { taille: qr.modules.size, data: qr.modules.data };
}

/** Les trois plans (Y, U, V) d'UNE frame : le QR de `text` en noir sur
 *  blanc dans Y (texte vide → frame blanche unie), U et V à 128 partout. */
export function planYUV(text, { width = 640, height = 480, errorCorrectionLevel = "M" } = {}) {
  const Y = Buffer.alloc(width * height, 255);
  const texte = text == null ? "" : String(text);
  if (texte) {
    const { taille: n, data } = qrMatrice(texte, { errorCorrectionLevel });
    const total = n + MARGE_MODULES * 2;
    const echelle = Math.max(1, Math.floor(Math.min(width, height) / total));
    const decalX = Math.floor((width - echelle * total) / 2);
    const decalY = Math.floor((height - echelle * total) / 2);
    for (let my = 0; my < n; my++) {
      for (let mx = 0; mx < n; mx++) {
        if (!data[my * n + mx]) continue;
        const px0 = decalX + (mx + MARGE_MODULES) * echelle;
        const py0 = decalY + (my + MARGE_MODULES) * echelle;
        for (let dy = 0; dy < echelle; dy++) {
          const debut = (py0 + dy) * width + px0;
          Y.fill(0, debut, debut + echelle);
        }
      }
    }
  }
  const uvL = Math.floor(width / 2), uvH = Math.floor(height / 2);
  const U = Buffer.alloc(uvL * uvH, 128);
  const V = Buffer.alloc(uvL * uvH, 128);
  return { Y, U, V };
}

// ------------------------------------------------------------------
//  PLUSIEURS QR, UN SEUL FICHIER — LA CAMÉRA NE SE REBRANCHE PAS EN COURS
//  DE LAUF.
//
//  Chrome lit le fichier .y4m une fois, au lancement (le drapeau est posé
//  à l'ouverture du navigateur), et une recette joue TOUS ses gestes dans
//  la MÊME session de page (REZEPTE.md §2.5) : on ne peut ni rouvrir
//  Chrome entre deux gestes, ni changer le fichier sous ses pieds pendant
//  que le pilote de capture le tient ouvert. La solution retenue (REZEPTE
//  §mission 3) est donc UN SEUL fichier qui enchaîne les QR (« folies »),
//  chacune pendant quelques secondes, en boucle (Chromium boucle un
//  fichier .y4m de capture factice quand il atteint la fin). La recette
//  qui attend un article précis n'a plus qu'à ATTENDRE qu'il repasse —
//  jamais à deviner un horodatage.
// ------------------------------------------------------------------
/** Écrit un .y4m qui enchaîne les folies `[{ text, sekunden }]` (ou un
 *  texte seul, pour le cas simple d'UN SEUL QR). Aucune dépendance neuve :
 *  QRCode.create (déjà utilisée par l'app) et `node:fs`. */
export function schreibeY4M(chemin, folien, { width = 640, height = 480, fps = 5, errorCorrectionLevel = "M" } = {}) {
  const liste = Array.isArray(folien) ? folien : [{ text: folien, sekunden: 6 }];
  if (!liste.length) throw new Error("qr-video: aucune folie à écrire (liste vide)");
  mkdirSync(dirname(chemin), { recursive: true });
  const fd = openSync(chemin, "w");
  try {
    writeSync(fd, `YUV4MPEG2 W${width} H${height} F${fps}:1 Ip A1:1 C420\n`);
    // Une frame par texte DISTINCT suffit : les frames suivantes de la même
    // folie sont des copies — Chrome les lit toutes, mais on ne recalcule
    // le QR qu'une fois par texte (rapide, et exact — un seul calcul, une
    // seule matrice, jamais deux dessins qui pourraient diverger).
    const cache = new Map();
    for (const folie of liste) {
      const texte = (folie && typeof folie === "object") ? (folie.text ?? "") : (folie ?? "");
      const secondes = (folie && typeof folie === "object" && folie.sekunden) || 6;
      const cle = String(texte);
      if (!cache.has(cle)) cache.set(cle, planYUV(cle, { width, height, errorCorrectionLevel }));
      const { Y, U, V } = cache.get(cle);
      const cadres = Math.max(1, Math.round(secondes * fps));
      for (let i = 0; i < cadres; i++) {
        writeSync(fd, "FRAME\n");
        writeSync(fd, Y);
        writeSync(fd, U);
        writeSync(fd, V);
      }
    }
  } finally {
    closeSync(fd);
  }
  return chemin;
}

// ============================================================
//  CLI — `node scripts/v10/kampagne/qr-video.mjs --out <fichier.y4m> --texte "<texte>"`
//  (un seul QR, en boucle) ou `--folien '[{"text":"…","sekunden":6}, …]'`
//  (plusieurs QR enchaînés). `--largeur`, `--hauteur`, `--fps` sont
//  facultatifs (640×480, 5 im/s par défaut — assez pour qu'un module de QR
//  couvre plusieurs pixels, sans fabriquer un fichier inutilement gros).
// ============================================================
if (process.argv[1] && /qr-video\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) {
  const args = process.argv.slice(2);
  const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : d; };
  const OUT = lireArg("--out", "");
  const TEXTE = lireArg("--texte", null);
  const FOLIEN = lireArg("--folien", null);
  const LARGEUR = Number(lireArg("--largeur", "640"));
  const HAUTEUR = Number(lireArg("--hauteur", "480"));
  const FPS = Number(lireArg("--fps", "5"));
  if (!OUT) {
    console.error("qr-video: --out <fichier.y4m> est requis.");
    process.exit(2);
  }
  let folien;
  if (FOLIEN) {
    try { folien = JSON.parse(FOLIEN); } catch (e) {
      console.error(`qr-video: --folien n'est pas un JSON valide — ${String(e).slice(0, 200)}`);
      process.exit(2);
    }
  } else if (TEXTE !== null) {
    folien = [{ text: TEXTE, sekunden: Number(lireArg("--sekunden", "8")) }];
  } else {
    console.error("qr-video: --texte <texte> ou --folien '[{\"text\":…,\"sekunden\":…}]' est requis.");
    process.exit(2);
  }
  const chemin = schreibeY4M(OUT, folien, { width: LARGEUR, height: HAUTEUR, fps: FPS });
  console.log(`qr-video: écrit ${chemin} (${Array.isArray(folien) ? folien.length : 1} folie(s), ${LARGEUR}x${HAUTEUR} @ ${FPS} im/s)`);
}
