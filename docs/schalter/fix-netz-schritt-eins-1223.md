# fix:netz_schritt_eins_1223 — un pas d'un Ablauf compte pour un, pas pour sept

**Clé** : `read_from["fix:netz_schritt_eins_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : tous ceux qui ont des pas d'Abläufe dans leur file (Fuhrpark, Material, Unterkunft, …). Aucun droit changé.

**Le défaut** : dans la file du serveur, un pas porte `anzahl` = le nombre de pas de son Ablauf (« Schritt 2 von 7 »). Le menu, la bande et les sommes le lisaient comme un nombre de cas. Deux pas en attente donnaient 14.

**Ce que fait la clé** : un pas compte pour un cas. « Schritt 2/7 » reste écrit. Les cas du Kompass gardent leur nombre.

**Mesuré** (app montée, base inventée, 15 profils, `scripts/c2-vitesse/menue-zahlen.mjs`), pastille « Cockpit » avec les préavis comptés une fois :

| Profil | avant | après |
|---|---|---|
| Fuhrpark, Material | 16 | 2 |
| Verwaltung, Projektmanager | 10 | 2 |
| Statistiker | 9 | 1 |
| Unterkunft, LN-Management | 7 | 1 |
| Lohn | 6 | 1 |

Les pastilles font maintenant la même somme que « Offene Aufgaben » : Fuhrpark 8, Verwaltung 9, Lohn 8. Material : 11 contre 8, parce que « Nachbestellen » ne compte pas au menu (règle d'avant, pas touchée).

**Rückweg** : « aus » ou absente → l'app d'hier au chargement suivant.

**Empfehlung: an**

**Bancs** : `src/modules/zwillingZustand/__tests__/netz-schritt-eins-1223.test.js`.
