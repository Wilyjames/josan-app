# zwilling:alt_rueckbau_1213 — étape 8 du Zwilling : retrait de l'ancien (Z1, 13.12.2026)

Concept Zwilling 1213, étape 8 (« Retrait de l'ancien »). La propriétaire a autorisé l'étape et levé la semaine d'observation (« tu as mon accord pour tout », puis « garde le contrôle de paie, enlève le reste »).

- **AN** (« an » dans `read_from`, et seulement si `zwilling:katalog_verteilung_1213` est aussi « an ») : pour une règle décrite au catalogue, la file (Kompass, bande « Josan denkt mit », pastilles, Lage) ne suit plus l'ancien chemin de distribution. Seul le catalogue décide qui reçoit quoi : `src/lib/entscheidungen.js` et `src/modules/zwillingRegler/etape8/schalter.js`.
- **Ce qui garde le chemin d'hier** :
  - la paie et les absences (`ZWILLING_GESCHUETZT`) ;
  - toute règle sans ligne au catalogue.
- **AUS** : le comportement de l'étape 1, au caractère près. Banc : `src/modules/zwillingRegler/etape8/__tests__/alt-rueckbau-1213.test.js`.
- **Allumée en prod le 13.12.2026 à 06:48Z**, après les deux mesures demandées :
  - 0 erreur client depuis les allumages des étapes 1 à 7 ;
  - 15 profils sur 15 conformes au catalogue, soit 152 étapes reçues et 0 hors catalogue, vérifié en transaction annulée.
  
  Le contrôle de paie est resté IDENTIQUE en staging et en prod.
- **Retour** : `read_from["zwilling:alt_rueckbau_1213"]` ≠ « an ».

## Étape 8 complète (correctif du 13.12.2026, audits A 14 et B 8)
- La carte « Verteilung übernehmen » (`zwilling:verteilung_1204`, Cockpit), qui doublait le catalogue (qui reçoit quelles étapes, Vertretungen, Abteilungen), se cachait quand cette clé ET `zwilling:katalog_verteilung_1213` sont AN (`katalogErsetzt`, `src/modules/tagesbericht/zwillingVerteilung.js`). « Funktion einstellen » (Höchstlast des 17 Funktionen du Tagesbericht) ne double pas le catalogue (profils de l'app) : elle reste.
- « Meine Schritte » (`MeinZwillingFokus.jsx`, et la même liste chez Josan) lit `zwilling_meine_ablaeufe` SEUL : une étape d'hier (moteur, Netz) n'entre que si le catalogue la donne, et garde alors son geste ; les Aufträge restent.
- Banc : `src/modules/zwillingRegler/etape8/__tests__/alt-rueckbau-karten-1213.test.js`.

## Ligne 215 — cartes Netz restantes (N1, 13.12.2026)
- Sous la même règle (`katalogErsetzt` : cette clé ET `zwilling:katalog_verteilung_1213` AN), le Cockpit ne monte plus trois cartes qui doublent le catalogue : « Eskalation: Kette und verantwortliche Funktion » (la fonction responsable vient du catalogue et de sa Vertretung), « Profil-Verteilung (v3) » (qui reçoit quoi : le catalogue), « Alles auf Stufe 3 außer Lohn und Geld » (le niveau : l'échelle unique du Regler, un niveau par ligne).
- Une condition `!katalogErsetzt()` devant la garde d'hier, intacte, dans `NetzCockpit.jsx` ; aucun fichier supprimé ; AUS = l'écran d'hier.
- Restent : Funktion einstellen, Kanal und Ruhezeiten, Entlastung, Ablauf und Kette, Pause, Lernen, Messung, Was wäre.
- Banc : `src/__tests__/n1-reseau-1213/reseau-n1-rueckbau-netz-karten-1213.test.js`.
- **Reste nommé (décision Z1 à prendre)** : « Steuerung des Netzes » (`NetzSteuerung.jsx`) et « Verbindungen (Stufe) » (`NetzVerbindungen.jsx`) restent montées. Le concept irait vers les cacher (réglages par le Regler), mais seulement si chaque réglage existe au Regler ; ces réglages n'y ont pas d'équivalent aujourd'hui :
  - Steuerung : le réglage global (tous les signaux) ; le réglage par type de signal ; le réglage par fonction (toutes ses étapes d'un coup) ; l'historique des versions avec « Zurücksetzen » (motif obligatoire) ; « Automatisch ohne Schutz » et « Einstufung » (classement frei / geschützt) ; « Schritt steuern » ; la simulation en Echtbetrieb et « Drucken ».
  - Verbindungen : « Ja / Nein / Zurücknehmen » par Verbindung (la Geschäftsführung décide quel lien du réseau peut proposer), avec son plafond (« Lohn: bleibt aus »).
  - Le Regler couvre : la Frist de chaque étape et ses variantes, les Szenarien, le niveau 1–5 de chaque ligne du catalogue (limite, historique), l'Übersicht, le Verlauf.

## Retrait du code (R214, 13.12.2026, ligne 214 du concept, § M4.8)
- La semaine d'observation est remplacée, sur décision de la propriétaire, par une simulation complète faite AVANT le retrait : les 1007 clés « an » de la prod, les 16 profils (15 du bureau et le Mitarbeiter), les écrans du Zwilling (Lage avec Leitstand, Regler et ses onglets, Wochenbilanz, Mein Zwilling, Heute, Cockpit des Abläufe), à 390 et à 1440 ; résultat identique avant et après.
- Retiré : la carte « Verteilung übernehmen » (`src/modules/tagesbericht/components/VerteilungKarte.jsx`) et sa ligne de montage dans `NetzCockpit.jsx`, avec sa scène et ses deux bancs navigateur.
- Reste : son style, au caractère près, dans `src/modules/tagesbericht/verteilungStil.jsx` (repris par « Profil-Verteilung ») ; la logique pure et le dépôt (`zwillingVerteilung.js`, `verteilungDienst.js`) avec leurs bancs.
- Clé éteinte : le Cockpit rend ce qu'il rendait avant la carte, à l'octet (empreintes md5 de la base ecb654f141, `zwilling-verteilung-1204-aus.test.jsx`) ; la distribution passe par le catalogue du Regler (« Verteilung nach Katalog »).
