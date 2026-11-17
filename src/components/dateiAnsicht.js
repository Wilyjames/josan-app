// ============================================================
//  23.10.2026 · Wortlaut de Proprietaire — UN CLIC QUI DIT « OUVRIR » DOIT OUVRIR.
//
//  « tout ce qui est upload dans l app doit pouvoir etre visible
//  etreouvrable..lorsquon clik dessus..par la dispo ou par le mitarbeiter »
//  (Proprietaire, 23.10.2026).
//
//  ------------------------------------------------------------
//  CE QUI ÉTAIT MESURÉ. La maison a la bonne visionneuse depuis longtemps
//  (`DateiVorschau` : portail sur `document.body`, `<img>` pour les images,
//  `<iframe>` sur un blob pour les PDF, panneau nommé pour le reste), et onze
//  écrans la montent correctement. Mais QUATORZE clics dont le libellé dit
//  « ouvrir » appelaient `downloadDataUrl` : le fichier partait dans le
//  dossier des téléchargements, sans un mot, et l'écran ne montrait rien.
//  Le plus net d'entre eux porte `⬇ öffnen` — le mot « ouvrir » sur un geste
//  qui ne l'est pas — et garde la décision d'accepter un Leistungsnachweis,
//  c'est-à-dire de mettre une journée de travail en paiement.
//
//  POURQUOI UN SEUL ENDROIT. Quatre écrans avaient déjà résolu le problème,
//  chacun chez lui : `DateiLink` (kraftstoff), `FotoThumb` (Baustellen-
//  Postfach), `DokumentLink`/`PruefFoto` (matériel), `ChatAnhang` (chat).
//  Quatre copies du même geste, et dix écrans sans aucune. Une cinquième
//  copie serait la faute, pas le remède : ce fichier est l'autorité du GESTE
//  (lire le binaire, dire ce qui manque, nommer la pièce), et
//  `DateiVorschau` reste l'autorité de l'AFFICHAGE. Chaque appelant monte
//  lui-même `<DateiVorschau>` — un fichier qui exporterait à la fois un hook
//  et un composant casserait le rafraîchissement à chaud de Vite, et la règle
//  `react-refresh/only-export-components` le dirait (voir `lib/data-url.js`).
//
//  POURQUOI LE GESTE EST SÉPARÉ DU HOOK. `dateiOeffnenGeste` ne touche pas
//  React : c'est lui qui décide, et il se JOUE au banc avec un vrai magasin
//  (`setDemo` + `saveFile`). La maison ne monte pas de composants React dans
//  ses bancs ; une règle enfermée dans un `useState` ne se mesurerait donc
//  que par lecture de texte, et une lecture n'est pas une preuve.
//
//  TROIS REFUS QUI SE DISENT, ET C'EST LA MOITIÉ DU TRAVAIL :
//   · la pièce n'a pas d'identifiant — rien à ouvrir, rien à dire ;
//   · le magasin ne la trouve plus — « Datei nicht gefunden », et l'appelant
//     garde la main (`onFehlt`) : une décision ne se gèle pas derrière un
//     fichier disparu, c'est la leçon de l'audit du 23.07 reprise de
//     `DateiLink` ;
//   · le magasin REFUSE (hors ligne, droit retiré) — un `onClick` async dont
//     le corps rejette ne dit RIEN : le rejet part dans le vide et l'homme
//     reclique sur une pièce qui ne s'ouvrira pas, sans savoir pourquoi
//     (BUGS-947 S145-1, S148-6). Le refus est donc attrapé ICI, une fois,
//     pour tous les appelants.
// ============================================================
import { useCallback, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { getFile } from "../lib/files.js";

/** Le mot du fichier introuvable — un seul, pour que tous les écrans le
 *  disent de la même façon. */
export const DATEI_FEHLT_TEXT = "Datei nicht gefunden";

/**
 *  LE GESTE, SANS REACT. Rend la pièce prête pour `DateiVorschau`, ou `null`
 *  en disant pourquoi. `lesen` n'existe que pour le banc ; l'app passe le
 *  lecteur réel du magasin.
 */
export async function dateiOeffnenGeste(fileId, name, { lesen = getFile, toast, onFehlt } = {}) {
  const id = fileId ? String(fileId) : "";
  if (!id) return null;
  const fehlt = () => {
    if (onFehlt) onFehlt(id);
    if (toast) toast(tt(DATEI_FEHLT_TEXT), "err");
    return null;
  };
  let f;
  try { f = await lesen(id); }
  catch (e) {
    // Un refus du magasin se DIT. Il ne part pas dans le vide.
    console.warn("[datei-ansicht] nicht lesbar: " + id, e);
    return fehlt();
  }
  if (!f || !f.data) return fehlt();
  // Le NOM vient de l'écran quand il en a un (`fname` du rec, titre de la
  // ligne) : celui du binaire est parfois `blob`, et un en-tête d'aperçu qui
  // dit « blob » ne nomme rien à personne.
  return { ...f, name: name || f.name || tt("Dokument"), fileId: id };   // HF22 : la pièce dit sous quelle id elle est rangée (l'outil « LN drehen » la relit au magasin)
}

/**
 *  Le même geste, tenu par un écran. Rend
 *  `{ datei, oeffnen, schliessen, laedt }` ; l'appelant monte
 *  `{datei && <DateiVorschau file={datei} name={datei.name} onClose={schliessen} />}`.
 */
export function useDateiAnsicht({ toast, onFehlt } = {}) {
  const [datei, setDatei] = useState(null);
  const [laedt, setLaedt] = useState("");
  const gang = useRef(0); const schliessen = useCallback(() => { gang.current += 1; setDatei(null); setLaedt(""); }, []);   // mod-components 9 : le DERNIER geste gagne — une lecture lente n'écrase plus le fichier ouvert après elle, et ne rouvre pas une fenêtre fermée ; REV-COMPONENTS 14 : fermer pendant une lecture éteint aussi « wird geladen » (la lecture abandonnée ne l'éteint plus)
  const oeffnen = useCallback(async (fileId, name) => {
    const id = fileId ? String(fileId) : "";
    if (!id) return null;
    const meiner = (gang.current += 1); setLaedt(id);
    try {
      const stueck = await dateiOeffnenGeste(id, name, { toast, onFehlt });
      if (stueck && gang.current === meiner) setDatei(stueck);
      return stueck;
    } finally { if (gang.current === meiner) setLaedt(""); }
  }, [toast, onFehlt]);
  return { datei, oeffnen, schliessen, laedt };
}
