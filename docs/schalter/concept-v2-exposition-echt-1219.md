# concept:v2_exposition_echt_1219 — V2 · R44, einmalige Belastung auf der echten Woche (compte 2, I158g)

**Clé** : `read_from["concept:v2_exposition_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ansicht/exposition/expositionEcht.js`, `expositionEchtAn`).

**Profil** : Leitung und Disposition sehen die bedrohten Stunden je Schicht (Baustelle, Datum, Uhrzeit, Ursachen) — kein Name, kein Abwesenheitsgrund, kein Wohnort eines Mitarbeiters; für Mitarbeiter ruft kein Bildschirm den Leser auf, der Text nennt keine Person.

**Empfehlung: an** — avec `concept:v2_echte_daten_1217` : sans elle, l'exposition unique (concept §6.7, R44) n'est calculée que sur des
données fictives ; avec elle, la semaine réelle (`anschluss/echt.js lauf`) nourrit le moteur `dossier/segmente.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun fichier de paie lu ni importé (banc : graphe d'import parcouru) ; aucun projet touché.

## Ce qui est calculé
- Unité : la Schicht (une par engagement de la semaine montrée), indivisible : l'équipe n'est prête que si toutes ses causes sont levées.
  Le libellé le dit : « Exposition (Einheit: Schicht, jede Stunde einmal) ».
- Signaux : les manques réels de `szenario/gesamt.js` (`jeEngagement[].luecken` : Unterkunft, Material, Fahrzeug, Personal), seulement
  pour un domaine lu pour cette Schicht. Identité = Schicht · domaine · type · objet : une remontée répétée reste UNE ; plusieurs manques
  d'un domaine restent UNE cause.
- Par Schicht : « 8 Std. bedroht · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 8 Std., wenn beide behoben sind » (texte du moteur).
- Lecture en échec (`lauf` lève, état non chargé, aucune ressource lue) → « Exposition: nicht gelesen (keine Ressource gelesen) » et les
  domaines non lus nommés ; jamais 0 Std., jamais la Kopie. Dates Berlin, TT.MM.JJJJ.

## Valeurs par défaut
Aucune valeur à régler : l'unité (Schicht indivisible) et la règle d'union viennent du concept §6.7 et de `dossier/segmente.js` ; la
semaine est celle de `anschluss/echt.js wocheWaehlen`.

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_exposition_echt_1219"] = "aus"`) : `expositionEchtLesen` rend `{ aus: true }`
sans appeler `lauf`. Aucun fichier de l'app n'importe le lecteur : app identique, à l'octet (banc). Rien n'est écrit en base, aucune
migration : rien à défaire, rien ne reste. Retrait complet : supprimer `ansicht/exposition/expositionEcht.js` et son banc.

Banc : `src/__tests__/c2-r25-r44-echt-1219/echt-r44-exposition-1219.test.js` (UTC et Berlin ; AUS = octet ; contre-épreuves rouges).
