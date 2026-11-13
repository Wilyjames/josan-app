// ============================================================
//  11.11.2026 · LOT G 3, suite — LE NUMÉRO D'UNE PIÈCE NEUVE (DOK-2026-EL-0007)
//  EST DEMANDÉ AU SERVEUR. `archivEintragBauen` (archiv.js, pur) tire « compteur
//  du carnet + 1 » : deux appareils qui archivent pour la même Abteilung tirent
//  le même numéro, et le second est refusé (« zaehler:… »).
//  Ici : essai à blanc — une version de plus d'une lignée existante, ou une
//  pièce déjà rangée, ne tire rien. Sinon le numéro du serveur (nummer_ziehen,
//  domaine « dokumentation », zone = année-Abteilung, plancher = le compteur
//  vu) ; on rend le carnet lu avec son compteur relevé à ce numéro − 1, et la
//  fonction pure y tire exactement ce numéro. `serverNr` dit à
//  `archivEintragEinfuegen` que le numéro vient du serveur : un compteur du
//  carnet qui a bougé entre-temps n'est plus un conflit tant qu'il reste SOUS
//  ce numéro.
//  Interrupteur AUS, fonction absente, hors ligne : `{ alt, serverNr:false }`,
//  le chemin d'avant à l'octet (lib/serverNummer.js).
//  Banc : src/__tests__/lot-g-1111/server-nummer-akte-dok.test.js
// ============================================================
import { normArchiv, archivEintragBauen } from "./archiv.js";
import { nummerZiehen, anfrageFuer } from "../../lib/serverNummer.js";

const BEREICH_RE = /^[0-9]{4}-[A-Z0-9]{2,6}$/;

export async function archivBasisMitServer(altRoh, bauArgs) {
  const alt = normArchiv(altRoh);
  const lokal = archivEintragBauen(alt, bauArgs);
  if (!lokal.neu) return { alt, serverNr: false };
  const k = Object.keys(lokal.archiv.zaehler).find((x) => lokal.archiv.zaehler[x] !== alt.zaehler[x]);
  const n0 = k ? Number(lokal.archiv.zaehler[k]) : NaN;
  const bereich = k ? String(k).replace("|", "-") : "";
  if (!Number.isInteger(n0) || !BEREICH_RE.test(bereich)) return { alt, serverNr: false };
  const n = await nummerZiehen({ domaene: "dokumentation", bereich, boden: n0 - 1, anfrage: anfrageFuer("dokumentation|" + lokal.eintrag.schluesselLinie) });
  if (!n) return { alt, serverNr: false };
  return { alt: n === n0 ? alt : { ...alt, zaehler: { ...alt.zaehler, [k]: n - 1 } }, serverNr: true };
}
