# PATCH App.jsx — Q6 « Freigegeben für dich » sur Kraftstoff › Adressen (pour A.chef-uniques)

M2.smart-q6 ne touche pas `src/legacy/App.jsx` (22520 lignes). Le champ s'ouvre DÉJÀ pour la personne sans
ce PATCH : il juge par `darfBaustellenAdresseBearbeiten(drole)` → `hatRecht`, qui lit la ligne du compte sous
`read_from["rechte.je_konto"] = "ein"` (src/lib/rechte.js, en bas). Le PATCH ajoute seulement le petit texte
« Freigegeben für dich ». Deux REMPLACEMENTS sur place, aucune ligne insérée (le compte reste 22520).

## 1. Ligne 289 — l'import (même ligne)
Remplacer :
    import { rechteGeladen, schreibListeSetzen } from "../lib/rechte.js"
par :
    import { rechteGeladen, schreibListeSetzen, jeKontoFreigabe } from "../lib/rechte.js"

## 2. Ligne 15329 — le texte sous le tableau (même ligne)
Remplacer le début de la ligne :
    {!darfBaustellenAdresseBearbeiten(drole)&&<div className="hint" role="note" data-anker="kraftstoff-adressen.nur-lesen">{tt("🔒 Nur lesen — das Recht „Baustellen-Adressen bearbeiten“ fehlt (Stammdaten › Alle Rechte).")}</div>}
par :
    {!darfBaustellenAdresseBearbeiten(drole)?<div className="hint" role="note" data-anker="kraftstoff-adressen.nur-lesen">{tt("🔒 Nur lesen — das Recht „Baustellen-Adressen bearbeiten“ fehlt (Stammdaten › Alle Rechte).")}</div>:jeKontoFreigabe("baustellen.adresse_bearbeiten",drole)&&<div className="hint" role="note" data-anker="kraftstoff-adressen.freigegeben">{tt("Freigegeben für dich")}</div>}

Sous AUS, `jeKontoFreigabe` rend toujours `false` sans rien lire : le DOM reste celui d'aujourd'hui.
Banc à ajouter avec le PATCH : rendu du segment « adressen » pour deux comptes Kraftstoff (ligne / sans ligne).
