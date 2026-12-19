# fix:v2_experte_ohne_codes_1219 — V2 · Lage komplett: keine technischen Kennungen im Text (Zeilen, Entscheidung, Experte) (compte 3, 19.12)

**Clé** : `read_from["fix:v2_experte_ohne_codes_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/ohnecodes/ohneCodes.js`. Aucune migration, aucune écriture, aucun réseau.
Effet seulement dans la Lage complète (`concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218`).

**Profil** : wer die Lage sieht (Geschäftsführung und Administrator, Rechte der Lage unverändert). Kein Lohn.

**Ce que ça fait (AN)** — règle « aucun id technique visible, aucun code en texte » :
- lignes d'Einsatz et en-tête du volet « Ausgewählte Entscheidung » : le code court « v2·xxxx » n'est plus écrit ;
  l'id reste en `data-v2-kennung` ;
- volet « Experte » : « Version: Rechnung <id> » → « Rechnung gelesen » (id en `data-v2-rechnung`) ;
  « Objekte der Rechnung » → « Baustelle A · Mo 14.12., 22–6 Uhr » (même libellé deux fois : « (2) »…).
Pas visible en prod a4592778f0 (clés ecran_lage AUS) ; la prod corrige déjà l'Experte sous concept:v2_echte_daten_1217
(R2 R-8, absent de l'essai) : cette clé ne le double pas, elle couvre l'essai et les lignes / le volet.

**Valeurs par défaut posées (Standardwerte)** : aucune. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → la Lage complète est identique à l'octet (fixtures écrites sur la base essai
8e293b7b21 avant le correctif, UTC et Berlin).

**Bancs** : `src/modules/v2/ansicht/ohnecodes/__tests__/ohne-codes-1219.test.jsx`,
`src/modules/v2/ansicht/ohnecodes/__tests__/ohne-codes-aus-1219.test.jsx`.
