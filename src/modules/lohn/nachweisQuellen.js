// ============================================================
//  04.11.2026 · AUD-D16-G5-016 (Business-Audit) — LES SOURCES DU NACHWEIS EN
//  UN ALLER-RETOUR.
//
//  Mesuré au staging (Lohn-Konto) : l'onglet Nachweis 3,4 s, 15 requêtes au
//  clic. CAUSE (en partie) : le `queryFn` de NachweisTab lançait SEPT lectures
//  séparées (`sGet` ×5 + deux du dépôt Büro) — sept allers-retours parallèles,
//  limités à 6 connexions par hôte : la septième attendait une connexion libre
//  (un RTT de plus, ≈ 250 ms à CPU×4/RTT 250). Les cinq clés nues partent
//  désormais par `sGetViele` (UNE requête quand le magasin sait grouper, sinon
//  exactement les `sGet` d'avant — même repli, mêmes gardes) ; le dépôt Büro
//  garde SA porte (torWache), il n'est pas contourné.
//  Mesure du banc (aud-d16-nachweis-quellen.test.js) : 7 lectures → 3.
// ============================================================
import { sGetViele } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { bueroRepository, BUERO_KEY, BUERO_KONFIG_KEY } from "./buero.js";
import { nachweisBueroEuroAn } from "./bueroNachweisEuro.js";
import { AZK_KORREKTUR_KEY } from "./azk.js";
import { AZK_EINSTELLUNGEN_KEY } from "./azkEinstellungenRegel.js";

export const NACHWEIS_QUELLEN_KEY = "state:nachweis";

const liste = (x) => (Array.isArray(x) ? x : []);
const karte = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});

export async function nachweisQuellenLesen() {
  const [roh, buero, bkonfig] = await Promise.all([
    sGetViele(["state:antraege", "state:verwaltung", NACHWEIS_QUELLEN_KEY, AZK_KORREKTUR_KEY, AZK_EINSTELLUNGEN_KEY], null),
    bueroRepository.liste(),   // n°71 : jour après jour
    // n°143 : le Soll du bureau vient de SES Konditionen, pas du contrat.
    bueroRepository.konfigListe(),
  ]);
  const r = roh || {}; const bueroAbschluesse = nachweisBueroEuroAn() ? await bueroRepository.abschluesse() : null;   // P7-LOHN : la photo d'un mois Büro clos ; AUS : pas de lecture de plus
  // c-lohn1 (11.11.2026, relevé par c-lohn2) : une lecture TOMBÉE sans miroir rendait le repli ([] / {})
  // comme une source « lue et vide » — le Stundenzettel s'imprimait sans le dire. La forme ne change pas ;
  // `unlesbar` NOMME les sources tombées (vide = toutes lues), pour que l'écran le dise.
  const unlesbar = ["state:antraege", "state:verwaltung", NACHWEIS_QUELLEN_KEY, AZK_KORREKTUR_KEY,
    AZK_EINSTELLUNGEN_KEY, BUERO_KEY, BUERO_KONFIG_KEY].filter((k) => leseFehlerFuer(k));
  return {
    unlesbar,
    antraege: liste(r["state:antraege"]), verwaltung: karte(r["state:verwaltung"]),
    merk: karte(r[NACHWEIS_QUELLEN_KEY]), azkKorrekturen: liste(r[AZK_KORREKTUR_KEY]),
    buero, bkonfig, azkEinstellungen: liste(r[AZK_EINSTELLUNGEN_KEY]), ...(bueroAbschluesse ? { bueroAbschluesse } : {}),
  };
}
