# R9 staging · bestaetigung:gehalten_woche_glocke_1121

**Verdict (2e et 3e passages) : IMPOSSIBLE.** Aucune Schicht R9 ouverte, et le serveur refuse d'en créer.

- Le geste exige que r9-ma ait ≥ 2 Schichten envoyées et ouvertes (bouton « Ganze Woche bestätigen »). La préparation a échoué : voir le cadre ci-dessous.
- Compte du 1er passage, AUS/AN : **non mesuré**. Clé non touchée (reste "an").
- Pour lever le blocage : donner à une fiche R9 (r9-ma) les pièces exigées par la Plansperre pour « 200 HELFER » (Aufenthaltstitel et Prüfungsscheine), avec un statut « geprüft » posé par la Verwaltung. Je ne l'ai pas fait : il faut un dépôt de fichiers et une écriture dans `state:verwaltung`, un magasin partagé, et cela dépassait la durée prévue. Ensuite : plan KW 49 par r9-el (2 Schichten, envoi « Nicht gesendete Schichten senden », dialogue vérifié à 1 destinataire R9), puis l'essai.
- Les Schichten R9 qui existent déjà (KW 48, fiche R9 de r9-buero) ont toutes une réponse (6 bestätigt, 1 abgelehnt) : aucune n'est ouverte.

## 3e passage (22.11, 12:20–12:35 UTC), sur décision de M6 : déblocage tenté, arrêté à la Plansperre

**Verdict inchangé : IMPOSSIBLE.** Le serveur refuse encore de planifier r9-ma après la pose des pièces. Comme M6 l'avait demandé, je me suis arrêté là : aucune des 3 clés n'a été touchée, et elles restent à « an » (relu).

1. **Pièces posées par l'écran Verwaltung › Personal**, avec le compte r9-m6, sur la fiche r9-ma SEULE. Aucun SQL dans `state:verwaltung`.
   - Pourquoi 13 pièces : l'écran montre que, pour 200 HELFER, les 13 types Pflicht ferment tous les postes (« sperrend: 13 »). Il fallait donc l'Aufenthaltstitel, le « Prüfungsschein » générique et les 11 Prüfungsscheine 100 à 425. Bahnarzt et Psycho ne sont pas dus à un Helfer.
   - Pièces fictives, échéance 31.12.2027, notiz « R9-TEST-… ». Le formulaire de pièce de cet écran n'a pas de champ fichier (seul l'onglet médical en a un) : aucun fichier n'a été joint.
   - Ensuite, « ✓ geprüft » sur chaque pièce : r9-ma a 14 pièces, dont 14 « geprueft » (13 neuves + 1 Führerschein du 18.11).
   - Empreinte de `state:verwaltung` hors fiche r9-ma : `e87bcc4d55006a58` avant et après, et 600 pièces des autres fiches avant et après. **Inchangée.**
   - Cloches pendant la pose : 13 appels `glocke_senden`, tous abortés, aucun visant une personne non R9.
2. **Plan KW 49, compte r9-el, lundi, Kasten « TEST-COCKPIT K29 »** : l'écran ne montre plus de motif ⛔ côté client, mais le serveur répond « Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) … nichts wurde gespeichert ». Relu : 0 ligne occupée en KW 49. Aucun « Plan senden ».

**Pourquoi le serveur refuse encore** (lecture des fonctions SQL du staging, sans rien modifier) :
- La porte serveur (`plan_sperre_ma_gesperrt` → `ma_voraussetzung_offen` → `dokument_typ_gedeckt`) lit la **table `public.ma_dokumente`**, pas `state:verwaltung`. Pour r9-ma, cette table a toujours **0 ligne**.
- `ma_dokumente` compte 583 lignes au total, contre 601 pièces dans `state:verwaltung`. Sa dernière mise à jour date du 21.11 à 23:00 UTC, et 0 ligne a été écrite pendant ce passage. La pose par l'écran n'est donc pas reportée dans la table que lit la porte, ou pas tout de suite.
- La règle de la maison (`dokument_sperrregel`, « sperrt auch wenn fehlt ») ferme aussi les types sans exemplaire : r9-ma reste gesperrt.

**Pour aller plus loin, une décision est nécessaire** (non prise ici) : faire passer les pièces de r9-ma dans `ma_dokumente`, par la voie normale de la maison (synchronisation, peut-être le passage de 23:00) ou autrement, puis refaire l'étape 2. Ou attendre ce passage de la nuit et vérifier que les 14 lignes de r9-ma apparaissent dans `ma_dokumente`.
- Outils : scratchpad/r9-el1122/ (vw2.cjs, empreinte.cjs, empreinte-avant.json, empreinte-apres.json, setz.cjs).

## Cadre du 2e passage (22.11, 11:50–12:20 UTC)
- Staging seul, version servie `index-Cs82zpVv.js` du début à la fin. Aucune requête vers la production. Pas de DELETE, pas de commit, pas de déploiement.
- Compte créé pour l'essai : **r9-el-1122@example.invalid** (API admin auth du staging, comme r9-ma/r9-lohn), profil disposition / drole einsatzleiter / droles {einsatzleiter}, rolle einsatzleiter, **non admin**, sans fiche Mitarbeiter, nom « VT-R9 Einsatzleitung (Test) ». Le droit « bestaetigung » vient du standard einsatzleiter : l'écran Unbestätigt et le bouton « Alle erinnern » sont visibles (sondé). Mot de passe en mémoire seulement.
- Plan à r9-ma (2 Schichten futures) : **NON FAIT, refusé par le serveur.** Essai dans KW 49 (30.11–06.12), Kasten de test existant « TEST-COCKPIT K29 » (aucune personne planifiée cette semaine-là), lundi : la porte du serveur (Plansperre, `nicht_planbar`) refuse la fiche de r9-ma (« Nachweis fehlt » : Aufenthaltstitel, Prüfungsscheine) et la fiche R9 de r9-buero aussi. Rien n'a été écrit (relu : 0 ligne occupée en KW 49). Aucune des fiches R9 n'a de pièce au dossier (0 ligne dans les tables de documents). Aucun « Plan senden » n'a donc eu lieu. Seule trace de la visite : le marqueur de présence `plan:praesenz:30.11-06.12.26` (12:10).
- Toutes les cloches (`glocke_*` d'écriture) ont été interceptées par page.route, comptées puis abortées. Aucune cloche n'est partie, et aucun corps de cloche ne visait une personne non R9.
- Les 4 clés : seule erinnern_glocke a été retirée (12:14) puis remise à « an » (12:15). Les 3 autres n'ont pas été touchées. À la fin, les 4 sont à **"an"** (relu 12:19).
- Outils : scratchpad/r9-el1122/ (konto.mjs, gate.cjs, setz.cjs, plan.cjs, ub.cjs, ub2.cjs, erinnern.cjs, out-erinnern-AUS.json, out-erinnern-AN.json).

---

# 1er passage (22.11, 11:18–11:43 UTC), conservé

**Verdict : IMPOSSIBLE** (geste non reproductible avec les comptes r9 actuels).

- Valeur au staging avant l'essai : absente (= AUS). Valeur à la fin : **"an"** (posée à 11:40 UTC).
- Déclencheur (gehalteneGlocke.js:101, appelé dans le catch de `kv.wocheBestaetigen`, repository.js:401) : un Mitarbeiter clique « Ganze Woche bestätigen » et TOUTES les Schichten du clic sont GARDÉES dans la file (Kollision veraltet sur state:conf2, grund « kollision »). Ensuite, une seule cloche part, avec un anti-doublon de 10 s.
- Pourquoi c'est impossible : r9-ma n'a aucune Schicht (0 Einsatz en KW 47, 48 et 49), donc pas de bouton « Ganze Woche bestätigen ». r9-sakra : sondage interrompu (délai dépassé deux fois), état inconnu. Créer des Schichten aurait demandé d'écrire et d'envoyer un plan au staging partagé : je ne l'ai pas fait.
- Compte du 1er passage, geste AUS/AN : **non mesuré**.
- Pour lever le blocage : envoyer un plan d'une semaine à r9-ma (≥ 2 Schichten), puis, sur le même onglet, mettre le réseau hors ligne (context.setOffline), répondre, cliquer « Ganze Woche bestätigen » et compter glocke_senden (aborté) en AUS puis en AN. Attendu en AN : 1 cloche, 0 rafale.

## Mesure passive (complément, ce n'est PAS l'essai M3)
Connexion, rechargement, 12 s, puis 6 écrans du menu. `glocke_*` est intercepté par page.route, compté puis aborté.

| compte (non admin) | AUS glocke_senden | AN glocke_senden |
|---|---|---|
| r9-ma-1118 | 0 | 0 |
| r9-buero-1118 | 3 (à ~5,0 s, en un lot) | 3 (à ~3,9 s, en un lot) |

Aucune différence entre AUS et AN, aucune rafale. Les 3 envois du compte bureau existent aussi en AUS : ils ne viennent pas de ces clés. 0 erreur de page, 0 HTTP ≥ 400.

## Cadre commun (22.11, 11:18–11:43 UTC)
- Staging seul. Aucune requête vers la production. Pas de DELETE, pas de commit, pas de déploiement.
- Version servie au début : `index-BLOZHjo2.js`. À la fin : `index-Cs82zpVv.js`. **Le staging a été redéployé pendant la session, à une heure inconnue entre 11:18 et 11:43.** Les 5 clés sont présentes dans les deux bundles.
- Comptes r9 sur le staging : r9-ma-1118 (Mitarbeiter), r9-sakra-1118 (Mitarbeiter), r9-buero-1118 (disposition/fuhrpark), r9-lohn-1118 (disposition/lohn), r9-m6-1117 (administrateur). Le droit « bestaetigung » a pour valeur standard master/chefin/einsatzleiter (src/lib/roles.js:1101) : **aucun compte r9 non admin ne l'a.**
- Sur r9-ma : 0 Einsatz en KW 47, 48 et 49. Sa cloche ne contient que des avis « Fahrzeug » : 0 bouton Ablehnen, 0 bouton Bestätigen.
- Outils : scratchpad/r9-1122/m6k/ (k5.cjs, passiv.cjs, probe-ub.cjs, probe-ma.cjs).
