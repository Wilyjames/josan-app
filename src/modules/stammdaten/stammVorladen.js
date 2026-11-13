// ============================================================
//  M3.perf-stamm (11.11.2026) — LES LECTURES DU BÜRO-PERSONAL PARTENT AU CLIC, PAS APRÈS LE RENDU.
//
//  Mesuré (boot-bank, CPU×4, RTT 250 ms) : le bloc « Büro-Personal » (en haut
//  de la section Mitarbeiter, visible à l'ouverture) lit `state:buerokonfig` et
//  `state:dispoprofiles`. Ces lectures ne partaient qu'une fois le bloc monté,
//  c'est-à-dire après le premier rendu de tout l'écran : 850–1 000 ms après le
//  clic pour Büro, 1 450 ms pour GF. Elles étaient le dernier octet de l'écran.
//
//  Ici, la MÊME requête (même clé TanStack, même fonction, même garde de profil)
//  part au début du rendu de Stammdaten. BueroPersonal la retrouve dans le cache
//  (staleTime 30 s, src/data/queryClient.js) : une lecture, pas deux, plus tôt.
//  Rien ne change à ce qui est vu ni à qui le voit.
// ============================================================
import { queryClient } from "../../data/queryClient.js";
import { sGet } from "../../lib/storage.js";
import { bueroRepository, BUERO_QK } from "../lohn/buero.js";
import { siehtBueroPersonal, DISPO_VERZEICHNIS_KEY } from "../lohn/bueroPersonal.js";

/** Les deux lectures de BueroPersonal.jsx (l. 56–57), à l'identique. */
export const BUERO_PERSONAL_LESUNGEN = [
  { queryKey: [...BUERO_QK, "personal-konfig"], queryFn: () => bueroRepository.konfigListe() },
  { queryKey: [...BUERO_QK, "dispo-verzeichnis"], queryFn: () => sGet(DISPO_VERZEICHNIS_KEY, {}) },
];

/** Lance (une fois, dédoublonné par TanStack) les lectures du Büro-Personal si le profil le voit. */
export function stammVorladen(drole, client = queryClient) {
  if (!siehtBueroPersonal(drole)) return false;
  for (const q of BUERO_PERSONAL_LESUNGEN) client.prefetchQuery(q).catch(() => { /* BueroPersonal relit et dit l'échec */ });
  return true;
}
