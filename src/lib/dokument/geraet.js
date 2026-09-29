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

/** La pièce `{ name, type, data }` (data URL) rendue en `Blob`. */
async function alsBlob(datei) {
  if (!datei || !datei.data) throw new Error("Keine PDF-Datei erzeugt");
  const antwort = await fetch(datei.data);
  return antwort.blob();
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
 *  certains navigateurs mobiles pour l'attribut `download`. */
export async function pdfHerunterladen(datei) {
  const blob = await alsBlob(datei);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = datei.name || "Dokument.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return true;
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
