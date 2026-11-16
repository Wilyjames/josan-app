// ============================================================
//  K3-LN-MITTEL · 30.10.2026 (Audit 13-M3) — LA KENNUNG D'UNE SIGNATURE
//  PROPRE, UNE PAR GESTE.
//
//  Le chemin en ligne de la signature propre (MaDokument) appelait
//  `dokumentAblage.unterschreiben` SANS `ereignisId` : un double toucher ou un
//  nouvel essai après un délai finissait en « Diese Zone ist bereits
//  unterschrieben. » au lieu de la répétition calme que la porte sait rendre
//  (`wiederholung`, §6.3, banc wortlaut-263). Le mode client tire déjà UNE
//  Kennung par geste (KundenModus.jsx) ; la signature propre fait de même.
//
//  UN GESTE = (document, zone, trait). Le même trait renvoyé garde sa
//  Kennung et son heure ; un trait effacé et redessiné est un autre geste,
//  donc une Kennung neuve (la règle écrite à `ereignisKennungNeu`).
//  Pur : la mémoire vient de l'appelant (une Map par écran).
// ============================================================
import { ereignisKennungNeu } from "./kundenmodus.js";

const txt = (v) => String(v == null ? "" : v).trim();

export function eigeneGesteKennung(speicher, { dokId, zone, bild } = {},
  { neu = ereignisKennungNeu, jetzt = () => new Date().toISOString() } = {}) {
  const schluessel = `${txt(dokId)}|${txt(zone)}|${String(bild == null ? "" : bild)}`;
  if (!(speicher instanceof Map)) return { ereignisId: neu(), zeit: jetzt() };
  if (!speicher.has(schluessel)) speicher.set(schluessel, { ereignisId: neu(), zeit: jetzt() });
  return speicher.get(schluessel);
}
