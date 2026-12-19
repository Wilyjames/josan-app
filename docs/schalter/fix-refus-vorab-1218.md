# fix:refus_vorab_1218

**Clé** : `read_from["fix:refus_vorab_1218"] = "an"` (AUS par défaut). C25 (18.12.2026), ordre de la Chefin
« tu dois corriger toutes les erreurs du serveur » : **une lecture que le serveur refuserait (42501) ne part plus**.
Clé lue côté client seulement (`src/lib/refusVorab1218.js`). Aucune migration → pas d'entrée dans `ETAT-CIBLE.json`.

**Profil** : Kein neuer Bildschirm: Konten ohne das nötige Recht (Bautagebuch, MA-Chat, Netz-Leitung) rufen die Lesung nicht mehr auf; die Anzeige bleibt gleich. Rechte unverändert.

**AUS** (absente, ≠ « an », carte illisible) : chaque appel part comme hier, rien n'est retenu. Prouvé par
`src/lib/__tests__/c25-refus-vorab-1218.test.js` ④.

**AN** : avant l'appel, la règle DU SERVEUR est rejouée sur ce que le client sait déjà (aucune lecture de plus) :

| Lecture (RPC) | Garde serveur | Règle côté client | Appelants |
|---|---|---|---|
| `bautagebuch_liste` | `bautagebuch_wer` = buero : `bautagebuch_an` ET `hat_recht_fuer(ich, 'baustellen.write')` (20261113432760) | règle de `bautagebuchDarf()` (projekte/behinderungKandidaten.js, N2 13.12), rejouée sur les mêmes sources | Dokumentation (`eintraegeFuerDoku`), candidats de Nachtrag, assistant (`betriebBautagebuch`) |
| `ma_chat_status_lesen`, `ma_chat_umfragen_lesen`, `ma_chat_termine_lesen` | `team_ma_konto` : role mitarbeiter (20261108203000) | session d'un Mitarbeiter (drole/rolle « mitarbeiter ») | fil du chat MA (`useFadenStatus`, `useUmfragen`, `useTermine`), aussi dans la vue empruntée du bureau |
| `netz_eskalation_lesen`, `netz_zwilling_verlauf`, `netz_profil_verteilung_lesen` | `tagesbericht_konto` = leitung : `hat_recht_fuer(ich, 'sonder.vollzugriff')` (20261124210000) | un profil du compte porte `sonder.vollzugriff` dans la table vivante des droits | `ketteRepository.lesen`, `steuerungRepository.verlauf`, `profilVerteilungRepository.lesen` |

« Non » seulement quand on le sait (table des droits lue, acteur connu) ; sinon l'appel part et le serveur juge.
Filet : un refus 42501 d'une de ces lectures est retenu pour la session ; elle n'est plus relancée.
À la place de l'appel : le même refus que le serveur (code 42501, « Nicht freigegeben. ») ; chaque appelant le traite
déjà comme un refus : l'écran ne change pas.

Le point 1 du même lot (`zwilling_schutz_regler_lesen`, `zwilling_ablauf_stufen_lesen`, « Nur für das Büro ») passe par
la clé existante `zwilling:freigabe_vorab_1216` (`src/lib/vernetzung/leserRpc.js`).

**Effet attendu** : 0 refus 42501 de ces lectures dans les journaux prod après la bascule (relevé du 18.12 : 15 + 6 + 3).

**Paie** : aucun fichier de paie ouvert ni importé.

**Retour** : clé AUS (aucun état serveur).
