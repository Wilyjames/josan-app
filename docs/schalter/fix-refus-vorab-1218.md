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

## SRV1, 23.12.2026 (même clé, déjà AN : aucune bascule)

| Lecture (RPC) | Garde serveur | Règle côté client | Refus en 24 h (22.–23.12.) |
|---|---|---|---|
| `arbeitsunfaelle_eigene` | `arbeitsunfall_an` ET `team_ma_konto` | module allumé ET session Mitarbeiter ET (26.12.2026) le compte lui-même est « mitarbeiter », avec sa fiche : un compte du bureau dans l'app du Mitarbeiter (`kontoRolle`, App.jsx) demande d'abord `arbeitsunfall_darf` (20261226010000) : oui → sa propre liste ; non, ou porte pas encore posée → rien | 64 (passage des Abläufe, `verwUnfall.js`, dans chaque session de bureau) |
| `verbandbuch_lesen` | `arbeitsunfall_an` ET `lesen.verbandbuch` | module allumé ET un profil du compte porte le droit | 41 (même cause) |
| `tagesbericht_vertretungsplan` | leitung (`sonder.vollzugriff`) | règle LEITUNG | 7 |
| `vernetzung_ereignis_melden`, `zwilling_fristen_wirksam` | compte du bureau | `bueroKonto` (leserRpc.js) | avec les `ma_chat_*` : 6 |

- Chat : un fil neuf n'existe pas encore au serveur, son refus éteignait Status, Umfragen et Termine de TOUS les fils jusqu'au
  rechargement. La mémoire porte maintenant le fil (redemandé après 30 s, 1 min … 30 min) ; un fil sans message ne demande rien.
- La mémoire porte le compte : un autre compte au même onglet redemande.
- Suppléance (`fix:vertretung_recht_1217`) : avant de dire non sur un droit, `meine_vertretung_rechte` est lue une fois par
  jour et par compte ; le suppléant garde donc ce que le serveur lui donne. Pas lisible : le serveur juge.
- Démarrage : acteur ou droits inconnus → on attend 10 s au plus, puis le serveur juge.
- Banc : `src/lib/__tests__/srv1-refus-vorab-1223.test.js`.

## Six demandes refusées, 23.12.2026 soir (même clé, déjà AN : aucune bascule, aucun droit changé)

Relevé en staging. Cause : avec `planspiel:alles_lesen_1223`, le moteur du Planspiel lit comme la Geschäftsführung et déclare la personne « chefin » ;
la règle disait donc oui. Et la réserve d'ouverture (`arbeiter/vorrat.gen.js`) partait sans regarder les droits.
L'acteur du moteur garde maintenant la personne (`selbst`). Ce que « alles lesen » n'ouvre pas au serveur (20261223149100) se juge sur elle.

| Demande | Garde serveur | Règle côté client |
|---|---|---|
| `admin-accounts`, action `list` | `kontoTor` : `sonder.vollzugriff`, `sonder.mitarbeiter_einladen` ou `ansicht.diagnose` | `KONTEN_LISTE`, par `src/lib/kontenListe1223.js` |
| `verbandbuch_lesen` | `arbeitsunfall_an` ET `lesen.verbandbuch` | `VERBANDBUCH`, sur la personne |
| `bautagebuch_liste` | `bautagebuch_an` ET `baustellen.write` | `BAUTAGEBUCH`, sur la personne |
| `ma_status_lesen` | `schreiben.plan` | `PLAN_SCHREIBEN` |
| `planspiel_tagesberichte_kurz_1223` | `tagesbericht_konto` = leitung | `TAGESBERICHT_KURZ` |
| `lohnkosten_je_baustelle` | `personalkosten.select` ou `lohn.select` | `LOHNKOSTEN` |

- Sans le droit : le même refus qu'hier, sans l'appel ; jamais une liste vide, donc jamais un faux 0. La suppléance du jour compte.
- Réserve d'ouverture : ces demandes n'y partent que si la personne a le droit ; droits pas encore lus : la direction demande, une autre attend.
- Banc : `src/lib/__tests__/verbotene-anfragen-1223.test.js`, une partie par demande.

## Relevé profil par profil, 24.12.2026 (même clé)

App montée, base inventée : seize profils, chaque entrée du menu, puis le Planspiel ouvert ; un téléphone de Mitarbeiter, chaque onglet. Deux demandes étaient encore refusées :

| Demande | Garde serveur | Règle côté client | Qui la lançait |
|---|---|---|---|
| `team_unterweisung_offen_buero` | `schreiben.plan` | `PLAN_SCHREIBEN` | Teamleiter, Verwaltung, Lohn, Quality Manager : le Planspiel d'avant et « Bestätigungen » |
| `netz_automatik_heute`, `zwilling_automatik_alle_heute` | Leitung | `AUTOMATIK_HEUTE` | Quality Manager, Zahlen-Cockpit |
