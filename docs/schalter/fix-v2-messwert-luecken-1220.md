# fix:v2_messwert_luecken_1220 — V2 · Quellen : « Soll / Ist » avec unité, période et source (concept 19.2, l. 1498)

**Clé** : `read_from["fix:v2_messwert_luecken_1220"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/anschluss/messwertLuecken1220.js` (`messwertLueckenAn`). Aucune migration, aucune écriture, aucun CSS neuf.

**Profil** : celui du bandeau des sources (les profils du bureau avec la vue « plan »). Un Mitarbeiter-Konto ne reçoit pas ce bandeau (refus avant) : aucune différence pour lui. Aucun Planspiel.

**Pourquoi** : le glossaire du concept (19.2) dit « Soll / Ist : objectif visé et état effectivement mesuré, **chacun avec unité, période et source** ». `messwert` (`l0/messung.js`) accepte pourtant une source absente (`quelle = null`) et une période absente, et `messwertLuecken` n'avait aucun appelant : une mesure sans période ni source pouvait s'afficher comme complète.

**À allumer avec** (sinon la clé n'agit pas) : `concept:v2_echte_daten_1217` (le bandeau réel) et `concept:v2_quellen_zeit_1218` (l'écran hôte « Quellen »).

## Ce que fait la clé
Sous le bandeau des sources, un bloc « Soll / Ist · Einheit, Zeitraum und Quelle » avec deux lignes, calculées sur la semaine DÉJÀ lue :
- **Soll** : les heures demandées par les engagements de la semaine (« 38,5 Std. »), source « Wochenplan » (seulement si lue) ;
- **Ist** : les heures « bereit » selon les sources lues (le verdict commun), source = la liste des sources effectivement LUES ;
- chaque ligne : valeur + unité (« Std. »), **Zeitraum** (« TT.MM.JJJJ – TT.MM.JJJJ », la semaine du bandeau) et **Quelle**.
Ce qui manque s'écrit : période absente → « nicht gemessen », source absente → « nicht gelesen », valeur absente → « nicht gemessen (Std.) » — jamais 0 ni un blanc ; une ligne « Es fehlt : Ist: Quelle nicht gelesen · … » nomme chaque lacune (`messwertLuecken`, enfin appelé).
`messwert` n'est pas changé (mêmes objets). Aucun montant, aucun motif d'absence, aucun id, aucune ville.

## Valeurs par défaut posées (sources)
- Unité : **Std.** (minutes du verdict `gesamtPruefen` / 60) ; période : la semaine du bandeau (`q.von`, `q.bis`) ; sources : le registre `anschluss/quellen.js`. Aucun seuil, aucune valeur figée.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** (rien ici n'y touche ; aucun montant).

**Rückweg** : clé absente ou ≠ "an" → le bandeau d'avant, identique à l'octet (banc : le rendu clé « aus », « AN », « 1 », true = le rendu clé absente, calculé dans le même processus, aucune empreinte figée, aucun processus fils). Rien à défaire en base.

**Fichiers** : `src/modules/v2/l0/messung.js` (3 fonctions pures ajoutées), `src/modules/v2/anschluss/QuellenBand.jsx` (2 lignes), `messwertLuecken1220.js` et `MesswertBand1220.jsx` (neufs).

**Banc** : `src/modules/v2/anschluss/__tests__/messwert-luecken-1220.test.jsx` (scènes : `_messwertSzenen.jsx`) + `src/modules/v2/l0/__tests__/messung.test.js`.
