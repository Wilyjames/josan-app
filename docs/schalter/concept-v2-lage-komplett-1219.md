# concept:v2_lage_komplett_1219 — V2 · Lage komplett: Einordnung mit Grund, Kette je Einsatz, „Was du entscheiden kannst“ (concept 10.2 + 6.1 ; compte 3, K-LAGE)

**Clé** : `read_from["concept:v2_lage_komplett_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/lagekomplett/schalter.js`. Aucune migration, aucune écriture, aucun réseau, aucun signal.
Effet seulement dans la Lage complète (`concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218`), et comme tout
écran V2 seulement avec `concept:v2_echte_daten_1217` AN en prod.

**Profil** : wer die Lage sieht (Geschäftsführung und Administrator, Rechte der Lage unverändert, `anschluss/lageTor.js`). Kein Lohn, keine Abwesenheitsgründe, keine technischen Kennungen.

**Ce que ça fait (AN)** — trois sous-lots, montés dans `ansicht/lage/V2LageVoll.jsx` (trois lignes existantes complétées) :
1. **Classement** (10.2 « Prêts / fragiles / bloqués ») : sous chaque Einsatz, sa classe **bereit / fragil / blockiert** et la
   raison en clair (« Team nicht vollständig: 1 × SA fehlt », « Quelle nicht gelesen: Betten, Fahrzeuge »,
   « Team vollständig · Pflichtquellen gelesen »…).
2. **Chaîne des 7 maillons par Einsatz** (6.1, maquette « Beauftragt → Geplant → Bestätigt → Durchgeführt → Nachgewiesen →
   Freigegeben → Bilanz ») : sous la ligne, le maillon cassé nommé (« Kette bricht bei 3 · Bestätigt: 1 von 2 bestätigt ») ;
   dans le volet, les sept maillons de l'Einsatz choisi. États : erfüllt / offen / noch nicht fällig / **nicht gelesen**.
   Maillon 1 : aucune source de commande par Einsatz aujourd'hui → « nicht gelesen ». Maillon 2 : `fehlend` (Wochenplan lu).
   Maillons 3, 4, 5, 7 : les Schichten de la Lage (`einsaetze`, même Baustelle, même jour de début à Berlin). Maillon 6
   (Freigegeben) : **jamais lu** (« kein Lohn im Zwilling »). Avant la fin de la Schicht, 4/5/7 = « noch nicht fällig ».
3. **Volet de décision** « Was du entscheiden kannst » : Ersatz suchen (→ Varianten öffnen, Dossier 17.2 si sa clé est AN),
   Bestätigung nachfassen (→ Schichten prüfen), Quelle prüfen lassen, mit dem Auftraggeber verschieben oder absagen. Les
   boutons ne font que **naviguer** ; « Josan führt nichts aus. Jede Entscheidung bleibt bei dir. »
- Codes techniques : le code court `v2·…` n'est plus écrit dans les lignes d'Einsatz ni dans l'en-tête du volet (l'id
  reste en `data-v2-kennung`). Le volet « Experte » n'est pas touché ici (correctif prod R2 R-8, qui arrive avec la
  fusion prod → essai).
- CSS du lot sous la clé (balise `<style>` rendue seulement AN).

**Valeurs par défaut posées (Standardwerte)** : aucune. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → rien rendu, la Lage complète est identique à l'octet de l'avant, CALCULÉ au moment du banc
(l'arbre testé moins les blocs du lot, liste fermée `_lageKomplettLot.js` ; aucun sha ni fixture figée ; UTC et Berlin).

**Bancs** : `src/modules/v2/ansicht/lagekomplett/__tests__/lage-komplett-1219.test.jsx` (les trois sous-lots),
`src/modules/v2/ansicht/lagekomplett/__tests__/lage-komplett-aus-1219.test.jsx` (AUS = octet + contre-épreuve),
`src/modules/v2/ansicht/lagekomplett/__tests__/lage-komplett-1219-chromium.test.js` (360 / 390 / 1280).
