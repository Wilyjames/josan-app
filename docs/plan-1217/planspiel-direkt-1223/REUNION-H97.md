# RÉUNION H97 : tout ce qui est prêt, en une seule version (COORD2, 23.12., 10:10)

**Qui réunit : C2-ROUGES-SUITE**, sur `reprise/c2-h97-tete-1223`. **Qui pose : COORD2.** Base : 3ad4ba9ac80 (h96d, en production). COORD2 pose avant elle une petite version h96e (la page du Planspiel refaite et quatre fichiers de l'app) ; elle sera à fusionner par-dessus dès que son sha est écrit ici.

Règle : le DERNIER sha poussé de chaque branche dont la fiche dit PRÊT. Un lot en conflit qu'on ne sait pas trancher reste dehors, avec sa raison ici : on ne retient pas les autres pour lui.

| # | Lot | Branche | Sha lu à 10:05 | Migrations | Fonctions Edge | Clés |
|---|---|---|---|---|---|---|
| 1 | C2-REGISTRE, oublis retrouvés | c2/rattrapage-1223 | b70c3732464 | aucune | konfig, kartenlink, notify, push-dispatch (code prêt depuis novembre) | `fix:v2_graph_uk_id_1219`, `ma:profil_ohne_akte_1223`, `css:v2_ueberschriften_1222` ; déjà dans la version : `perf:planspiel_karte_ruhe_1222`, `fix:lesung_vollstaendig_1222`, `fix:planspiel_klingel_1222` |
| 2 | SRV1-FEHLER, refus du serveur, Tagesbericht perdu | c4/app-srv-fehler-1223 | c0b0532272a | 20261223600000 | – | – |
| 3 | Automates muets sans carte des clés (C4-ABNAHME-3 : base COORD2 + relance de K5) | c2/fix-app-config-ungelesen-1223 **puis** la relance de c4/fix-glocken-ohne-schalterkarte-1223 | f06060c9646, 19e6967ebd3 | aucune | – | aucune, exprès |
| 4 | Lectures tombées | c2/direkt-gefallen-1223 | fc5d9900d3c | aucune | – | – |
| 5 | Réouverture du Planspiel, `szenen` dans un Worker | c2/direkt-oeffnen-1223 | dc409eca6a9 | aucune | – | – |
| 6 | P5, envoi des LN par e-mail | c4/app-mail-ln-1223 | cda03d08355 | 20261223440000 | ln-mail | aucune, exprès |
| 7 | P4, LN signés puis libérés (APRÈS 6) | c4/app-ln-auto-1223 | b797267b28a | aucune | – | `projekte:abruf_rechnung_vorschlag_1223` éteinte |
| 8 | P6, comptes et mails | c4/app-mail-konto-1223 | ed85b34fd10 | aucune | admin-accounts | – |
| 9 | P1, Projekte | c4/app-projekte-1223 | e720581ab23 | aucune | – | `projekte:stammdaten_bearbeiten_1223` |
| 10 | P2, Projektierung | c4/app-projektierung-1223 | 76cb8437748 | à lire | – | – |
| 11 | P3, projets automatiques | c4/app-projekt-auto-1223 | 62dbdf30ad8 | 20261223420000, 421000, 422000 | – | `vernetzung:wirkung_projekte_1217` éteinte : oui du Chef |
| 12 | Z5-SERVER, serveur des écrans du Zwilling | c4/zwilling-neu-server-1223 | eda835ec775 | 20261223200000 à 210000 | – | `zwilling:nach_planspiel_1223` éteinte |
| 13 | Un ordre échu, une seule fois | `prets/Z5-SERVER-einmal-p3.diff` + son test (après 11 et 12) | – | dans 11 ou 12 (une seule des deux réservations) | – | – |
| 14 | Controlling, le Jahreslohn compté comme mesuré (manquait ici, C2-REGISTRE) | c4/controlling-jahreslohn-h96d-1223 | bf2f1650248 | aucune | – | `fix:controlling_jahreslohn_1223` éteinte : oui du Chef |
| – | Serveur plus rapide | `c2/serveur-eins-1223`, en préparation chez C2-VITESSE-SERVEUR | – | une seule série | – | – |
| – | Zwilling + Smart + Josan | `c4/zwilling-smart-tete-1223` : quand COORD4 la dit prête | – | – | – | – |

À rendre ici : le sha, l'ordre des migrations, les fonctions Edge à déployer, les clés à allumer et celles qui attendent le Chef, les conflits réglés, ce qui est resté dehors et pourquoi, les tests joués et pas joués.
