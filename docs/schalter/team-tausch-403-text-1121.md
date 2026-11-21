# team:tausch_403_text_1121

- **Clé** : `app_config.read_from["team:tausch_403_text_1121"]` — allumée : `"an"` (`schalterAn(…) === true`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/maTeamB1/tauschGesperrt.js` (`tausch403An`, `tauschVerweigert`, `TAUSCH_GESPERRT_TEXT`) ; appelé par `useTeamFuerDich.js` (`fuerDichStand`, l.24) et `TeamFuerDich.jsx` (l.62).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, n°301, M3 2hfe, lot `m8/nuit-tausch-403-text-1121`). Aucune migration, aucun droit serveur changé, aucune donnée lue de plus.
- **Défaut** : `team_tausch_lesen` répond 403 (42501) pour un compte de test, ou pour les Mitarbeiter dont l'Akte est déjà occupée. « Für dich » le comptait comme une lecture tombée et disait à TOUT l'écran « Deine offenen Punkte konnten nicht vollständig geladen werden. Prüfe die Verbindung. » — ce n'est pas la connexion.

## AUS (défaut)
Aujourd'hui, octet pour octet : le 403 compte comme une panne (banc témoin).

## AN
- Si la SEULE lecture refusée est celle du Tausch (code 42501 ou statut 403) : pas de message de panne ; les Anforderungen et les Anträge se montrent ; à leur place, une ligne calme (`.mx-sysm`, role="status") : « Tausch ist für dein Konto gerade nicht verfügbar. Bitte wende dich an das Büro. »
- Une vraie panne de la lecture Tausch (réseau, autre code) reste une panne. Si une AUTRE lecture tombe aussi, le message de panne reste, et la ligne Tausch s'ajoute.

## Ce qui ne change pas
Les droits du serveur ; les réponses Tausch (team_tausch_antworten) ; les autres lectures ; aucun nom, aucune donnée affichés.

## Preuve
`src/__tests__/nuit-1121-personal/n301-tausch-403-text.test.jsx` (AN, vraies pannes, témoin des cartes).

## Retour arrière
Retirer la valeur.
