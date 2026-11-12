// ============================================================
//  11.11.2026 · LOT G 3, suite — LE NUMÉRO D'UN DOSSIER AKTE NEUF EST DEMANDÉ
//  AU SERVEUR. `akteKonsolidieren` (lib/akte.js, pur) tire « le plus haut du
//  compteur ou des entrées + 1 » : deux appareils qui consolident deux grappes
//  au même moment tirent AKTE-2026-0007 tous les deux. Ici : essai à blanc
//  (le dossier existe déjà → rien à tirer), puis le numéro du serveur
//  (nummer_ziehen, domaine « akte », zone = l'année, plancher = le plus haut
//  numéro vu) ; la fonction pure est rejouée sur un compteur relevé à ce
//  numéro − 1. Le compteur du carnet suit, comme avant (il ne recule jamais).
//  Interrupteur AUS, fonction absente, hors ligne : le résultat local d'avant,
//  à l'octet (lib/serverNummer.js).
//  Banc : src/__tests__/lot-g-1111/server-nummer-akte-dok.test.js
// ============================================================
import { akteKonsolidieren, normAktenRegister } from "./akte.js";
import { nummerZiehen } from "./serverNummer.js";

export async function akteKonsolidierenMitServer(register, args, anfrage) {
  const lokal = akteKonsolidieren(register, args);
  if (!lokal.neu) return lokal;
  const A = normAktenRegister(register);
  const k = Object.keys(lokal.register.zaehler).find((x) => lokal.register.zaehler[x] !== A.zaehler[x]);
  const n0 = k ? Number(lokal.register.zaehler[k]) : NaN;
  const jahr = k ? String(k).split("|")[1] : "";
  if (!Number.isInteger(n0) || !/^\d{4}$/.test(jahr || "")) return lokal;
  const n = await nummerZiehen({ domaene: "akte", bereich: jahr, boden: n0 - 1, anfrage });
  if (!n || n === n0) return lokal;
  return akteKonsolidieren({ ...A, zaehler: { ...A.zaehler, [k]: n - 1 } }, args);
}
