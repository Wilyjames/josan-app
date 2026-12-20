# E8 · Rapport (13.12.2026) — page unique (ch. 15) et retrait des cartes (ch. 17, étape 8)

Branche `z1/e8-eine-seite-1213`, base `91e1d21d51`. Clé neuve : `zwilling:eine_seite_rueckbau_1213`, fiche `docs/schalter/zwilling-eine-seite-rueckbau-1213.md`. Inventaire : `docs/z1-rapports/E8-INVENTAIRE-1213.md`.

## Fait
1. **Inventaire** des 10 cartes, poussé et envoyé avant tout code (df5572e007). Résultat : aucun réglage qui écrit n'avait d'équivalent au Regler.
2. **Section « Erweitert: Einstellungen des Netzes »** dans l'Übersicht du Regler, repliée, sous la page unique. Elle contient :
   - Steuerung des Netzes, avec Einstufung et Schritt steuern, qui sont ses sous-cartes ;
   - Verbindungen (Stufe) ;
   - Funktion einstellen ;
   - Kanal und Ruhezeiten ;
   - Pause.

   Ce sont les mêmes composants et les mêmes dépôts. Il n'y a aucune RPC neuve et aucune migration. Repliée, la section ne lit rien.
3. **Cockpit et Expertenansicht** : ces 5 cartes sont cachées sous la clé (avec la page unique), mais seulement pour un profil qui a l'entrée « Regler ». Les gardes d'hier sont intactes, précédées de `!eineSeiteRueckbauAn(...)`. Une phrase en allemand dit où sont les réglages. Aucune ligne n'est ajoutée à NetzCockpit.jsx, NetzVorschlaege.jsx ni ReglerSeite.jsx : les ajouts sont faits en fin de lignes existantes.
4. **Banc** `src/modules/zwillingRegler/eineSeiteRueckbau/__tests__/eine-seite-rueckbau-1213.test.jsx` (28 tests) :
   - **jumeaux** : chaque geste joué au Regler et au Cockpit donne la même RPC, les mêmes arguments et le même ordre, relectures comprises. Gestes couverts :
     - Pause ⏸ (`netz_pause_fragt_setzen`) et ▶ (`netz_pause_fragt_fortsetzen`) ;
     - Verbindungen Ja, Nein et Zurücknehmen (`tagesbericht_draht_entscheiden`) ;
     - Kanal Zurücksetzen (`netz_signal_kanal_zurueck`) ;
     - Funktion Zurücksetzen (`netz_funktion_last_zurueck`) ;
     - Steuerung Zurücksetzen (`netz_steuerung_zurueck`).
   - **mêmes droits (demande de Z1)** : pour 17 profils, les cartes rendues dans « Erweitert » sont exactement celles que le Cockpit montrait hier. Vérifié avec les droits par défaut, avec une table de droits réglée, et avec chaque clé de carte éteinte.
   - clé AUS : rien n'est rendu ; pas Leitung : rien ; lecture en échec : phrase allemande et « Erneut laden » ; vrai `ReglerPanel` rendu.
5. **Trois réglages au plus par profil** : la page unique écrit Träger, Vertretung et Soll (Stufen n'est qu'un renvoi vers l'onglet). C'est vérifié par le banc. Tout le reste est dans « Erweitert », qui ne contient aucun réglage par profil.
6. **Vues gardées au Cockpit**, sans la clé : Messung, Lernen, Was wäre, Entlastung, Ablauf und Kette. Le Regler et le Leitstand n'ont pas la même vue. C'est écrit dans la fiche.

## Pas fait, ou limites
- **Aucun code supprimé**, comme demandé : la suppression vient après la semaine d'usage.
- Les « Übernehmen » après simulation (Steuerung `netz_steuerung_anwenden`, Kanal `netz_signal_kanal_anwenden`, Funktion `netz_funktion_last_anwenden`) ne sont **pas** joués en jumeaux dans mon banc. Pour ces gestes, la preuve est l'identité du composant et du dépôt (banc ④), plus les bancs propres de chaque carte. Il en va de même pour Einstufen et Schritt steuern (sous-cartes de NetzSteuerung).
- Un profil Leitung (`sonder.vollzugriff`) sans entrée « Regler » (seulement chefin et master l'ont) garde les 5 cartes au Cockpit. C'est voulu : sinon il perdrait l'accès.
- Captures : l'Expertenansicht du Cockpit (Steuerung et Verbindungen cachées, phrase `data-netz-erweitert`) n'est pas capturée : le clic n'a pas ouvert la vue dans le script. Elle est prouvée par le banc ⑥ (source) et par le banc ⑧ (droits).
- « Alles prüfen » du Cockpit ouvre toujours l'Expertenansicht. Sous la clé, la Steuerung n'y est plus : le bouton n'y fait plus défiler.
- `NetzVorschlaege.jsx:20` : l'import de `fehlerKlartext` est commenté, mais la fonction est appelée l.92. Constat antérieur, non corrigé (hors périmètre).

## Bancs (TZ=UTC et TZ=Europe/Berlin, mêmes résultats)
- related (6 fichiers touchés) : 2581 passés, 2 échoués, 1 sauté (aucun skip ajouté par E8 : grep sur mon diff).
- design, v10, kontrollen, liens : 1076 passés, 5 échoués.
- Les 7 échecs échouent à l'identique sur la base 91e1d21d51. Les diffs de `liens` et d'`audit-schirm-rendu` sont comparés ligne pour ligne. Les 7 échecs :
  - `audit-schirm-rendu` ⑨ (VerlaufAbdeckung) ;
  - `porte3-1213/zwilling-dauer-std` (sources verhalten/q1/q2…) ;
  - `lauf4/liens` ⑦ ;
  - `v10.loi` ③c ;
  - `v10.oeil-sol-propre-port-libre` ×3.
- Banc E8 et banc de la page unique : 35/35 en UTC et en Berlin.

## Captures (`docs/z1-rapports/captures-e8-1213/`, `bericht.json`)
Banc local gf-l-lib, 1007 clés de prod (AUS), plus `regler_eine_seite` et `eine_seite_rueckbau` (AN), profil chefin, 390, 1440 et 2560×1080, relues :
- **AN** : « Erweitert » présente avec les 5 cartes. Au Cockpit, la carte Pause n'est plus là et la phrase de renvoi est présente.
- **AUS** : pas de section ; la carte Pause est au Cockpit.
- Aux trois largeurs : 0 débordement horizontal, 0 erreur de page, 0 requête étrangère.
