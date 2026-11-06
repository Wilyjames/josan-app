# Contrôle du 07.11 · après la pose du 06.11 19:49Z (hygiène base, 150330)

Fichier : `CONTROLE-07-11.json`, au format {nom: "select …"}. Ce sont 5 requêtes en LECTURE SEULE, qui ne rendent que des comptes, des tailles et des dates : aucune clé, aucun nom, aucun texte de requête.
Aucune remise à zéro des statistiques (`pg_stat_statements_reset`, `pg_stat_reset`) : ce serait une écriture, donc une décision à part.
Banc : `src/__tests__/hygiene-base/controle-07-11-pglite.test.js`. Chaque requête y passe en `begin read only`, et K1 est rouge sur le monde d'avant.

## Deux photos, puis un écart
Les compteurs K3, K4 et K5 sont CUMULÉS depuis leur dernière remise à zéro (`depuis`, `stats_reset`). Une baisse se lit donc par différence :
- **T0** : la photo du 06.11 au soir, le plus tôt possible après 19:49Z. Elle est presque tout entière d'AVANT la pose, et sert de référence. À défaut, prendre C7 de MESURES-SUITE.json (≈ 13 Go de temp sur 15 jours).
- **T1** : la photo du 07.11, même fichier, même projet.
- **Avant** : K4.blocs_temp_ecrits(T0) / K4.appels(T0).
- **Après** : (blocs(T1) − blocs(T0)) / (appels(T1) − appels(T0)).
- Même calcul en octets par heure pour K3.temp_bytes : (T1 − T0) / heures, à comparer au rythme d'avant, soit T0 / heures depuis `stats_reset`.
Si `depuis` ou `stats_reset` a changé entre T0 et T1, quelqu'un a remis à zéro : il faut lire T1 seul, comme « après ».

## Ce qui est attendu
- **K1** (exact, structurel) :
  - total 53 ;
  - par_instruction 1 ;
  - avec_transition 0 ;
  - avec_when 46 ;
  - c_nach_instruction 1 ;
  - c_marquage_ligne 3 ;
  - desactives 0.
  Tout autre chiffre veut dire que la pose a été défaite ou contournée : il faut s'arrêter et lire.
- **K2** :
  - stand_n 1 ;
  - stand_server « true » ;
  - stand_anzahl ≥ celui de T0.
  Le journal v2 n'écrit plus de tranche vive depuis le 02-03.11 : il est normal que tranches_vives_maj et stand_maj ne bougent pas. Si une tranche a été écrite, stand_maj suit et server reste vrai.
- **K3 et K4** : le temp par appel des écritures de app_state (K4.blocs_par_appel) doit BAISSER nettement entre « avant » et « après », vers 0 pour les clés hors journal. Si ce n'est pas le cas, la table de transition n'était pas la cause du temp. Dans ce cas, revenir à C5 et C6 (le top 10 du temp) pour chercher ailleurs ; ce n'est pas un échec de la pose.
- **K5** (seulement si track_functions vaut `pl` ou `all`, sinon que des 0) :
  - nach_markierung_appels monte avec chaque instruction sur app_state ;
  - markieren_appels et setzen_appels ne montent qu'avec une écriture de tranche vive ;
  - ancien_nachfuehren_appels ne bouge PLUS entre T0 et T1. C'est la preuve directe que le recomptage tourne sans transition.
