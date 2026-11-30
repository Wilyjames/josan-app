// ============================================================
//  LE PDF QUITTE L'APPAREIL — téléchargé, ou confié à la fenêtre de partage.
//  29.09.2026 · Wortlaut 248 et clause 250 (7) : WhatsApp par le partage
//  simple, sans compte Business.
//
//  C'EST LE SEUL FICHIER DE LA SORTIE QUI TOUCHE LE NAVIGATEUR. `teilen.js`
//  dit quoi envoyer et à qui ; celui-ci fait passer la pièce par la porte de
//  l'appareil. Il ne décide rien : il rend ce qui s'est PASSÉ —
//    « geteilt »          la fenêtre de partage a été menée à son terme ;
//    « abgebrochen »      l'utilisateur l'a fermée (ce n'est pas une erreur) ;
//    « nicht_moeglich »   l'appareil ne sait pas partager un FICHIER (un
//                         navigateur de bureau, le plus souvent) : l'appelant
//                         passe alors au lien wa.me, et le dit.
//  Un « geteilt » ne prouve pas que le message est parti chez un destinataire
//  précis : il prouve que la pièce a quitté l'app par le geste de quelqu'un.
// ============================================================

import { pdfjsLaden } from "../pdfjsLaden.js";
import { dateiAusgeben } from "../dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune

/**
 *  La pièce `{ name, type, data }` (data URL) rendue en `Blob`.
 *
 *  02.10.2026 — LE TÉLÉCHARGEMENT NE DESCENDAIT RIEN EN LIGNE. Cette fonction
 *  lisait la data URL par `fetch(datei.data)`. Or la politique de sécurité de
 *  l'application (`public/_headers`, `connect-src`) ne nomme pas `data:` : le
 *  navigateur refusait la lecture (« Connecting to 'data:application/pdf…'
 *  violates the following Content Security Policy directive »), la promesse
 *  était rejetée, et ni « PDF herunterladen » ni le partage ne sortaient une
 *  pièce. Mesuré le 01.10 sur le staging par la sonde u-dokument-ansicht :
 *  « aucun PDF n est descendu en 45 s ». En développement, sans cette
 *  politique, tout marchait : le défaut ne se voyait qu'en ligne.
 *
 *  La data URL se décode donc ICI, sans aucun appel réseau : `pdfOctets` lit
 *  ses octets, et le `Blob` se construit d'eux. Ouvrir `data:` dans la
 *  politique aurait élargi une porte pour contourner un détour inutile.
 */
async function alsBlob(datei) {
  if (!datei || !datei.data) throw new Error("Keine PDF-Datei erzeugt");
  return new Blob([pdfOctets(datei)], { type: datei.type || "application/pdf" });
}

/** La pièce rendue en `File`, pour la fenêtre de partage. */
export async function alsDatei(datei) {
  const blob = await alsBlob(datei);
  return new File([blob], datei.name || "Dokument.pdf", { type: datei.type || "application/pdf" });
}

/** L'appareil sait-il partager CE fichier ? Un navigateur qui ne connaît pas
 *  `canShare`, ou qui refuse les fichiers, rend `false` — jamais une exception. */
export function kannDateiTeilen(file) {
  try {
    return typeof navigator !== "undefined" && typeof navigator.canShare === "function"
      && typeof navigator.share === "function" && navigator.canShare({ files: [file] });
  } catch { return false; }
}

/** La fenêtre de partage, la pièce jointe. */
export async function pdfTeilen(datei, { titel = "", text = "" } = {}) {
  const file = await alsDatei(datei);
  if (!kannDateiTeilen(file)) return { art: "nicht_moeglich" };
  try {
    await navigator.share({ files: [file], title: titel, text });
    return { art: "geteilt" };
  } catch (e) {
    if (e && e.name === "AbortError") return { art: "abgebrochen" };
    throw e;
  }
}

/** Le téléchargement, par une URL de Blob : une data URL est ignorée par
 *  certains navigateurs mobiles pour l'attribut `download`.
 *  MOBIL-B (30.11.2026) : par la porte de sortie commune — au téléphone (PWA
 *  iOS comprise) la fenêtre de partage, sinon le lecteur intégré ; au bureau
 *  le même lien `download` qu'hier. La même pièce, octet pour octet. */
export async function pdfHerunterladen(datei) {
  const blob = await alsBlob(datei);
  await dateiAusgeben({ blob, name: datei.name || "Dokument.pdf" });
  return true;
}

// ------------------------------------------------------------
//  30.09.2026 · Wortlaut 258 — LE VRAI PDF, VU AVANT D'ÊTRE TÉLÉCHARGÉ.
//  « ca doi etre pouvoir visible avant de tellecharger » « en pdf », et
//  « les lnw -vorbereitung doivent pourvoir etre ouvrable dans l app..et
//  tellechrgeable en pdf ».
//
//  L'aperçu HTML de DokumentAnsicht dit ce que le document CONTIENT ; il ne
//  montre pas la FEUILLE. Ici, les pages du PDF lui-même sont peintes par
//  pdf.js, dans l'app : ni onglet, ni visionneuse de l'appareil — un téléphone
//  Android n'en a pas pour un PDF, et le fichier y descendrait au lieu de
//  s'afficher.
//
//  LA PIÈCE VUE EST LA PIÈCE TÉLÉCHARGÉE, OCTET POUR OCTET. jsPDF date chaque
//  pièce qu'il fabrique : deux fabrications ne donnent jamais les mêmes
//  octets. `herunterladen` descend donc CETTE pièce-là, celle que l'on vient
//  de voir, et jamais une seconde fabriquée après coup.
//
//  RIEN N'EST ÉCRIT, RIEN NE DESCEND tant qu'on ne le demande pas. pdf.js se
//  charge à la demande, comme pour la lecture des tickets de carburant
//  (kraftstoff/ocr.js) : il n'entre pas au démarrage.
// ------------------------------------------------------------

/** Les octets de la pièce, lus de sa data URL. Une copie à chaque appel :
 *  pdf.js transfère son tampon au worker et le laisse vide derrière lui. */
export function pdfOctets(datei) {
  const data = String((datei && datei.data) || "");
  const b64 = data.includes(",") ? data.slice(data.indexOf(",") + 1) : "";
  if (!b64) throw new Error("Keine PDF-Datei erzeugt");
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/**
 *  Les pages du PDF, peintes en images. Rend
 *    { anzahl, seiten: [{ nr, bild, breite, hoehe }], datei, herunterladen }
 *  où `herunterladen()` descend la MÊME pièce. `breite` est la largeur peinte
 *  en pixels : assez pour lire une case sur un téléphone, sans peser plus.
 */
export async function pdfAnsehen(datei, { breite = 1200 } = {}) {
  const octets = pdfOctets(datei);
  // Le worker se pose par la règle de la maison : en développement, le `?url`
  // de Vite 8 ne rend pas d'adresse (mesuré au navigateur, lib/pdfjsLaden.js).
  const pdfjs = await pdfjsLaden();
  // pdf.js 6 libère par la TÂCHE de chargement, pas par le document : c'est
  // elle qui tient le worker (mesuré au banc : `doc.destroy` n'existe plus).
  const aufgabe = pdfjs.getDocument({ data: octets });
  const doc = await aufgabe.promise;
  const seiten = [];
  try {
    for (let nr = 1; nr <= doc.numPages; nr += 1) {
      const page = await doc.getPage(nr);
      const eins = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: breite / eins.width });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      // `intent: "print"` : la feuille telle qu'elle s'imprime, et une peinture
      // qui ne s'arrête pas quand l'onglet passe derrière. En « display »,
      // pdf.js peint par requestAnimationFrame (`useRequestAnimationFrame:
      // !intentPrint`), que le navigateur suspend dans un onglet caché —
      // mesuré au navigateur : l'aperçu restait figé sur « malt ».
      await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp, canvas, intent: "print" }).promise;
      // 02.10.2026 — LA TAILLE EN POINTS PDF, à côté de celle en pixels. C'est
      // elle qui permet à l'écran de poser un calque sur une case de la feuille
      // (la case de signature du Bauüberwacher) au même endroit que le PDF, par
      // des pourcentages : la conversion ne dépend plus de la taille affichée.
      seiten.push({ nr, bild: canvas.toDataURL("image/png"), breite: canvas.width, hoehe: canvas.height,
        pdfBreite: eins.width, pdfHoehe: eins.height });
    }
  } finally {
    if (aufgabe && typeof aufgabe.destroy === "function") await aufgabe.destroy();
  }
  return { anzahl: seiten.length, seiten, datei, herunterladen: () => pdfHerunterladen(datei) };
}

// ------------------------------------------------------------
//  08.10.2026 · Wortlaut 475 — LA FEUILLE SE REPEINT À L'ÉCHELLE DU LECTEUR.
//  « Au moment de la signature le sakra comme le bauüberwacher doivent
//  pouvoir voir le leistungsnachweis dans toute sa taille » (Proprietaire).
//
//  `pdfAnsehen` peint chaque page UNE fois, à 1 200 pixels : assez pour une
//  vignette, flou dès qu'on agrandit une ligne au doigt. Le lecteur plein
//  écran (`components/DokumentLeser.jsx`) garde donc la pièce OUVERTE tant
//  qu'il est ouvert, et repeint la page à la largeur exacte où elle se
//  montre : la ligne reste nette à tout agrandissement, ce n'est jamais une
//  image étirée. La pièce est la MÊME (`datei`), rien ne se refabrique.
//
//  LE PLAFOND. Un canvas trop grand ne se peint pas sur un téléphone (Safari
//  refuse au delà d'environ 16 millions de pixels) : la largeur est bornée à
//  4 096 pixels et la surface à 16 millions. Au delà, la page reste peinte à
//  ce plafond, et l'écran l'agrandit : c'est le seul cas où l'image s'étire.
// ------------------------------------------------------------
export const LESER_MAX_BREITE = 4096;
export const LESER_MAX_FLAECHE = 16000000;

/** La largeur peinte, en pixels, pour une page de `pdfBreite` sur `pdfHoehe`
 *  points demandée à `wunsch` pixels : bornée par les deux plafonds. Pure. */
export function leserMalBreite(wunsch, pdfBreite, pdfHoehe) {
  const B = Number(pdfBreite), H = Number(pdfHoehe), w = Number(wunsch);
  if (!(B > 0) || !(H > 0) || !(w > 0)) return 0;
  const nachFlaeche = Math.sqrt(LESER_MAX_FLAECHE * (B / H));
  return Math.max(1, Math.round(Math.min(w, LESER_MAX_BREITE, nachFlaeche)));
}

/** La pièce ouverte pour le lecteur. Rend
 *    { anzahl, malen(nr, pxBreite) → Promise<canvas | null>, schliessen() }
 *  `malen` annule la peinture précédente encore en vol : seule la dernière
 *  échelle demandée arrive à l'écran. */
export async function pdfLeserOeffnen(datei) {
  const octets = pdfOctets(datei);
  const pdfjs = await pdfjsLaden();
  const aufgabe = pdfjs.getDocument({ data: octets });
  const doc = await aufgabe.promise;
  let laufend = null;
  let zu = false;
  // l-revue-b (11.11.2026) — CHAQUE DEMANDE PREND UN NUMÉRO.
  // L'annulation ne s'appuyait que sur `laufend`, qui n'est posé qu'APRÈS deux
  // `await` (`getPage`, puis la vue). Deux demandes qui se croisent dans cette
  // fenêtre — un agrandissement au doigt en lance plusieurs coup sur coup — ne
  // s'annulaient donc pas : les deux peignaient, et celle qui FINISSAIT la
  // dernière arrivait à l'écran. Quand c'était la petite, la page restait
  // étirée depuis une image trop petite, c'est-à-dire floue : exactement ce que
  // la clause 475 interdit. Une demande dépassée s'arrête après chaque `await`
  // et rend `null` — « rien à montrer, garde ce que tu as » — et la dernière
  // demandée est la seule qui rende un canvas.
  let stand = 0;
  return {
    anzahl: doc.numPages,
    async malen(nr, pxBreite) {
      if (zu) return null;
      const meine = ++stand;
      if (laufend && typeof laufend.cancel === "function") { try { laufend.cancel(); } catch { /* déjà fini */ } }
      const page = await doc.getPage(nr);
      if (zu || meine !== stand) return null;
      const eins = page.getViewport({ scale: 1 });
      const breite = leserMalBreite(pxBreite, eins.width, eins.height);
      if (!breite || zu || meine !== stand) return null;
      const vp = page.getViewport({ scale: breite / eins.width });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const task = page.render({ canvasContext: canvas.getContext("2d"), viewport: vp, canvas, intent: "print" });
      laufend = task;
      try { await task.promise; } catch { return null; } finally { if (laufend === task) laufend = null; }
      return zu || meine !== stand ? null : canvas;
    },
    async schliessen() {
      zu = true;
      if (laufend && typeof laufend.cancel === "function") { try { laufend.cancel(); } catch { /* déjà fini */ } }
      if (aufgabe && typeof aufgabe.destroy === "function") await aufgabe.destroy();
    },
  };
}

// ------------------------------------------------------------
//  01.10.2026 · K1 — LE NACHWEIS-PAKET QUITTE L'APPAREIL (concept DB R16).
//
//  Le manifeste est du TEXTE, pas un PDF : il descend par un Blob construit
//  ici, sans passer par une data URL (`pdfHerunterladen` en part d'une, parce
//  que jsPDF en rend une ; en fabriquer une pour un manifeste de plusieurs
//  centaines de pièces le ferait seulement grossir en mémoire).
//
//  CE QUI DESCEND EST CE QUI SE VÉRIFIE. Le fichier porte le manifeste tel
//  quel, SA somme comprise : qui le relit recalcule la somme sur le JSON
//  canonique (`nachweisPaketSumme`) et retrouve la même. Rien n'est ajouté,
//  rien n'est retiré à la descente — un paquet reformaté serait un paquet
//  invérifiable.
// ------------------------------------------------------------

/** Du texte, descendu sous son nom. Rend `true` quand le geste a été fait ;
 *  cela ne prouve pas que l'utilisateur a gardé le fichier. */
export function textHerunterladen({ name, text, type = "application/json" } = {}) {
  const inhalt = String(text == null ? "" : text);
  if (!inhalt) throw new Error("Keine Daten zum Herunterladen");
  // MOBIL-B (30.11.2026) : la porte de sortie commune ; au bureau, le lien `download` d'hier, synchrone.
  dateiAusgeben({ blob: new Blob([inhalt], { type }), name: name || "Datei.txt" }).catch(() => {});
  return true;
}

/** Le manifeste du Nachweis-Paket, descendu sous le nom que
 *  `nachweisPaketDateiname` lui donne (l'objet visé et la période). Le module
 *  du manifeste se charge À LA DEMANDE : la porte de l'appareil n'entre pas au
 *  démarrage pour un geste qui n'arrive qu'une fois par audit. */
export async function nachweisPaketHerunterladen(manifest) {
  if (!manifest || typeof manifest !== "object") throw new Error("Kein Nachweis-Paket");
  const { nachweisPaketDateiname } = await import("./nachweisPaket.js");
  return textHerunterladen({
    name: nachweisPaketDateiname(manifest),
    text: JSON.stringify(manifest, null, 2),
    type: "application/json",
  });
}

// ------------------------------------------------------------
//  07.10.2026 · K3 — LE PAQUET SOUS LA FORME QUI SE LIT (concept DB, phase G :
//  « R16, le Nachweis-Paket PDF par Baustelle, première forme »).
//
//  Le JSON ci-dessus reste, et il reste la pièce qui se VÉRIFIE : c'est sur
//  lui que la somme se recalcule. Le PDF est la pièce qui se LIT — celle que
//  l'auditeur parcourt, classe, annexe et cite. Les deux portent le même nom
//  à l'extension près (`paketDateiname`), sans quoi un dossier d'audit
//  contient deux fichiers dont rien ne dit qu'ils vont ensemble.
//
//  LES DEUX MODULES ENTRENT À LA DEMANDE. Le moteur premium charge jsPDF et
//  jsPDF-autotable, plusieurs centaines de kilo-octets, pour un geste qui
//  n'arrive qu'une fois par audit : rien de cela n'entre au démarrage.
// ------------------------------------------------------------
/** Le PDF du Nachweis-Paket, descendu sous son nom. Rend le nom du fichier. */
export async function nachweisPaketPdfHerunterladen(manifest, { erstelltVon = null } = {}) {
  if (!manifest || typeof manifest !== "object") throw new Error("Kein Nachweis-Paket");
  const [paket, motor] = await Promise.all([
    import("./nachweisPaketDokument.js"),
    import("../export/pdf.js"),
  ]);
  const dok = paket.nachweisPaketDokument(manifest, { erstelltVon });
  const name = paket.paketDateiname(manifest);
  const pdf = await motor.baueDokument(dok);
  pdf.save(name);
  return name;
}

/** Le lien WhatsApp, ouvert dans un nouvel onglet (ou dans l'app WhatsApp
 *  sur un téléphone). Avec `noopener`, `window.open` rend `null` même quand
 *  la fenêtre s'ouvre : un blocage ne se MESURE donc pas ici, et l'écran dit
 *  toujours ce qu'il a tenté plutôt que d'annoncer un succès. */
export function linkOeffnen(href) {
  try {
    window.open(href, "_blank", "noopener");
    return true;
  } catch { return false; }
}
