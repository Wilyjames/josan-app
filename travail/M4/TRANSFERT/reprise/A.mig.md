# REPRISE A.mig — couloir SQL des trains 40 à 43 (14.11.2026, 17:2xZ)
Sources : registre travail/M4/plan/registre/TRAIN-40..43.txt (items « SQL »), travail/NUMEROS.md, travail/M4/ORDRE-SQL-40-41-42.md, et git ls-remote (17:20Z). Rôle : seul porteur de supabase/migrations et du manifeste ; relecture, sondes, ordre de pose, numéros. Ne pose JAMAIS ; ne lit ni la prod ni le staging. Interlocuteur unique : CTRL (send_message), M4 par le bus. Commits : user.name=A.mig, user.email=m2@bus.

## 1. Items (registre → état)
### Train 40 — branche m4/t40-sql-v2-1114@3db04977de (candidat m4/train40-cand-v2-1114@ea65521fc4)
- E7 = P19/P57 (432990→433050), E1 D8 (433090 v2→433100→433110), F2 (433130), P04 (433000, ne se rejoue pas : voulu), P05 (432360), P07 = D6 (433300), D5 (432940→432950), P06 v2 (429943) · FAIT au candidat 40 · rien.
- 432590 t03 v2 (oubli du 38, hors ordre déclaré, M4 13:08Z) · RENDU @t40-sql-v2 (38e8cb5c0d) · au candidat selon ASM-40.
- D5 jumelle SQL 432951 + NACH_32 · RENDU m4/t40-d5-sql-jumeau-1114@aa9b0c0a2d · CTRL : contrôlé, greffé par ASM-40.
- ACTE 433300 (ma-schreiben-nur-regel ④, 3e corps bae6b6ed) · RENDU m4/t40-acte-433300-1114@cd2bb8cdb9 · CTRL CONFORME 17:14Z, ASM-40 greffe après sa ferme.
- Rouges connus 40 : w4-kv-eigen ⑥ (client kvEigen, ligne UK-01), t12 (clés dans le candidat).
### Train 41 — branche m4/t41-sql-v2-1114@a2c21e0685 (candidat @de9ab99c9b)
- A5/A7/B15 (433010, 432980, 432970 v3 SANS DELETE md5 33535172), A8 (433210), C2 (433220), D5-G42 (433230), H1 (433260), P26 (433305), A14 (433270 + bestand kein_recht 25→28), B5 étape 1 (433310), D6 (433120), GF-11 (433297), UK-09 (433298), ST-12 (433299) · RENDU @t41-sql-v2 · dans le candidat 41 selon ASM-41-42.
- FZ-03 = doublon de A8 433210 : non repris. D8 (433280), B16 (433290/295) : COUVERTS, aucun fichier.
- ETAT 41 : retrait de 4 clés CLIENT (ln:kompass_nur_gelesen, ln:rechnung_rueckweg, ma:heute_karte, ma:startpunkt_meldung) · RENDU m4/t41-etat-client-1114@cf02b466ae (sur le candidat 0c36344ee6) · ASM cherry-pick.
### Train 42 — branche m4/t42-sql-v2-1114@89d92b94da (FIXE : ASM-41-42 recompose le SQL 42 dessus, feu SQL 42 avec 5 conditions)
- B7 433650, A17 433630, GF-05 433790, A19/A20/A21/A22/B6 (433710/433720/433740/433730/433655), A22 bis 433735, A16 433610 + A16 bis 433615, B15 v2 433620 (md5 819752fc), D11 433780, A11 433690, P101 433745 (v2 hat_recht sonder.vollzugriff), E3 433660 v2 SANS DELETE (md5 a141e8ed) + 433670, E4 433680, KS-02 433800 · RENDU @t42-sql-v2.
- P49 433315 v4 (renommage de ligne fermé ; trg_17 UPDATE + trg_17_…_neu INSERT ; md5 bc40788f) · RENDU @89d92b94da · ATTEND relecture a2-droits puis paiea39-r (via M4). KS-02 attend avec elle.
- P94 part serveur 433490 · RENDU m4/t42-sql-p94-1114@e8a19d20de · CTRL CONFORME 17:11Z, OUI M4 : entre au SQL 42 quand ASM-41-42 recompose. Ligne catalogue = a2-droits (texte envoyé, bus …171006Z-A_mig-M2_a2-droits-lq4s).
- H10 433760 (inventaire seul, archiv.kv_familien_befunde) · RENDU m4/t42-sql-h10-1114@11e43335e7 · contrôle CTRL attendu.
- A12 : 433700 LIBÉRÉE (mesure seule).
- Rouges connus 42 : c-eventlog ⑤ (109 déclencheurs ; acte c-eventlog d'ASM-41-42 à relire par A.mig), t12 (3 clés dans les candidats : lohn.abschluss_journal_nur_anfuegen, lohn:urlaub_kuerzung_entscheidung, verlauf:austritt_satz_maske), d7-schreib-zeile ×2 et zeile-a ×6 (433680 + client SOCLE ensemble).
### Train 43
- E2 fin de zuweisungen (433750) · PAS COMMENCÉ (après E1 allumé et observé).
- L3 horloge des veilles / passation uebernommen (433770) · PAS COMMENCÉ.
- A13 droit LN-Postfach (433640) · PAS COMMENCÉ.

## 2. Branches (git ls-remote 17:20Z)
m4/t40-sql-v2-1114 3db04977de · m4/t41-sql-v2-1114 a2c21e0685 · m4/t42-sql-v2-1114 89d92b94da · m4/t41-etat-client-1114 cf02b466ae · m4/t40-d5-sql-jumeau-1114 aa9b0c0a2d · m4/t40-acte-433300-1114 cd2bb8cdb9 · m4/t42-sql-p94-1114 e8a19d20de · m4/t42-sql-h10-1114 11e43335e7 · a/mig-1111 5893dce5b7 (sondes, ne pas réécrire). Les branches sans « -v2 » sont PÉRIMÉES.

## 3. Numéros réservés pas écrits (NUMEROS.md)
433640 (A13), 433750 (E2), 433770 (passation). Libérés : 433700, 433665, 433140. Non attribué : 433296. 433400–433480 = anciens numéros PLAN-2 cités, ne pas réemployer.

## 4. Décisions appliquées
- Toute migration neuve : 0 DELETE ajouté ; RÜCKWEG = UPDATE + aufgehoben_am (ou la clé), jamais de retour auto des données.
- Fonction neuve : REVOKE EXECUTE public, anon (+ authenticated si interne) ; banc anon → 42501.
- Aucun droit retiré sans interrupteur AUS ; droits lus par hat_recht (pas de nom de rôle : rollen-inventar-wache).
- Numéro écrit dans NUMEROS.md AVANT le commit (M4 16:25Z) ; à chaque pose comparer NUMEROS et les migrations de prod.
- Une clé client n'a que sa fiche (règle ⑦) ; une clé lue par une migration a son entrée ETAT-CIBLE (t12).
- P49 : master réel dispensé de l'ajout seul SEULEMENT ; forme et mois clos gardés ; clé de ligne immuable.
- P94 : pas de semis de role_permissions à la pose ; allumage = ma:schutz_kontoart → droit à mitarbeiter → ln:sakra_aendern.

## 5. Pièges du couloir
- Greffe : pg_get_functiondef + ancre unique comptée, marqueur ; un corps redéfini APRÈS la 3.2 va dans NACH_32 (w4-reihenfolge), sinon « même catalogue » rouge (cas 432951).
- Un nouveau corps légitime d'une fonction greffée = ACTE daté dans le banc qui compte les corps (cas 433300), jamais d'assertion retirée.
- Manifeste : node scripts/db-manifest.mjs vergleich = 0 écart ; ajouter funktion:/koerper:/trigger: sous la clé du numéro.
- jwt_rolle lit user_role : un banc REST passe par custom_access_token_hook.
- dokument_setzen rend {ok:false} sur conflit de version (pas d'exception) : un banc doit relire la version.
- Une ligne ('mitarbeiter', …) dans role_permissions éteint trg_15 pour tous les MA tant que ma:schutz_kontoart est AUS.
- trg sur app_state avec WHEN new.key seulement : le renommage de ligne contourne (P49 v4, modèle 150400).
- Disque : chaque worktree ≈ 2,6 Go ; retirer les worktrees poussés (rm "${S:?}/…").
- ETAT-CIBLE : ne pas découper sur « : » (l'entrée read_from « verlauf » a été perdue puis remise).

## 6. J'attends
- a2-droits : relecture P49 v4 (puis paiea39-r via M4) ; ligne catalogue ln.sakra_aendern.
- CTRL : contrôle H10 433760.
- ASM-41-42 : recomposition du SQL 42 sur t42-sql-v2 @89d92b94da (+ P94, H10) ; acte c-eventlog (109) à relire.
- ASM-40 : greffes 432951/NACH_32 et ACTE 433300.

## FINAL 18:05Z (A.mig, ancienne fenêtre — GEL M4 18:03Z)
### Branches (git ls-remote origin, 18:05Z ; toutes poussées, worktrees propres, aucune branche locale en avance)
- a/mig-1111@5893dce5b7
- m4/t40-acte-433000-1114@9cf87c31a6
- m4/t40-acte-433300-1114@cd2bb8cdb9
- m4/t40-d5-sql-jumeau-1114@aa9b0c0a2d
- m4/t40-sql-v2-1114@3db04977de
- m4/t41-etat-client-1114@cf02b466ae
- m4/t41-sql-v2-1114@a2c21e0685
- m4/t42-h10-grant-1114@3da009a60e
- m4/t42-sql-b14-1114@68a748a8e6
- m4/t42-sql-h10-1114@11e43335e7
- m4/t42-sql-p94-1114@e8a19d20de
- m4/t42-sql-v2-1114@89d92b94da
(m4/t42-h10-grant-1114 appartient à PERF : 433760 avec le grant remis, décision M4 17:32Z.)
### Geste en cours et point d'arrêt
- AUCUN geste ouvert. Le dernier, 433000 / _welt.js (train 40), est FINI : m4/t40-acte-433000-1114@9cf87c31a6 (base 21fd57d120, 1 ligne dans src/__tests__/m2-s-droits/_welt.js = droits-fuites/_basis.js l.51). Mesure complète faite : 86 fichiers avant/après (table : travail/A.mig/mesure-welt-433000.md) ; seul t17 change (rouge → vert) ; lot4-dispo-gruppe-seit = assertion de temps sous charge (4/4 seul, avec et sans). CTRL : CONFORME 18:03Z, donné à ASM-40.
### Prochaine étape (pour M6.A.mig)
- Rien à écrire tant qu'aucun feu n'arrive. Suivre les relectures et greffes ci-dessous ; relire l'acte c-eventlog d'ASM-41-42 quand il arrive (compteur attendu : 109 au 42).
### Numéros réservés pas écrits
433640 (A13), 433750 (E2), 433770 (passation uebernommen). Écrits ce jour : 432951 (D5 jumelle), 433490 (P94), 433760 (H10), 433800 (KS-02). B14 serveur : couvert par 20261106120500, sans numéro (ligne NUMEROS).
### Messages reçus non traités
- Aucun. Tous les messages de CTRL et de M4 jusqu'à 18:03Z sont traités.
### J'attends
- a2-droits : relecture de P49 v4 (433315, m4/t42-sql-v2-1114@89d92b94da), puis paiea39-r via M4 ; KS-02 433800 attend avec elle. Ligne catalogue ln.sakra_aendern (texte envoyé, bus …171006Z-A_mig-M2_a2-droits-lq4s).
- SOCLE-RESEAU : relecture du banc B14 m4/t42-sql-b14-1114@68a748a8e6.
- ASM-41-42 : recomposition du SQL 42 sur t42-sql-v2 @89d92b94da + P94 @e8a19d20de + H10 (PERF @3da009a60e) ; acte c-eventlog (109) à relire par A.mig.
- ASM-40 : greffes 432951 + NACH_32 @aa9b0c0a2d, ACTE 433300 @cd2bb8cdb9, _welt.js 433000 @9cf87c31a6.
### Outils
- travail/M4/outils-A.mig/ (et travail/A.mig/outils/locaux-1114/). Worktrees locaux de la fenêtre : à jeter, tout est sur origin.
