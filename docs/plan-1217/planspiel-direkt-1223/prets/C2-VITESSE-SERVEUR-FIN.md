# C2-VITESSE-SERVEUR : fin (23.12.2026)

## À poser, dans cet ordre

| N° | Migration | Branche @ sha | Fiche |
|---|---|---|---|
| 1 | 649000, 652000, 653000 | `c2/heure-pleine-1223` @ 0667f376c68 | -10 |
| 2 | 654000 | `c2/conf2-version-schnell-1223` @ ad36f6fc75a | -13 |
| 3 | 656000 (après 622000) | `c2/kvl-form-einmal-1223` @ 7ae994f2575 | -16 |
| 4 | 657000 | `c2/dok-kaesten-index-1223` @ f7cfd7cbae9 | -17 |
| 5 | 655000 | `c2/frist-wirkung-aus-1223` @ 7e76dac2c77 | -14 |
| app | sans migration | `c2/refus-josan-1223` @ 0c981298f4a (posée sur h97c) | -15 |

Chaque migration a son inverse, sa mesure au banc et ses contrôles avant et après dans sa fiche. Aucune n'est mesurée en préproduction ni en production. 644000 : posée par COORD2 après 22:00.

## Ce qui reste ouvert

- `netz_zwilling_verlauf` : 878 ms en moyenne en production ; au banc, la moitié du temps va aux verdicts de protection. Non traité.
- `zwilling_regler_ziel` : 14 appels à l'ouverture, un par modèle. Un seul appel groupé demanderait une fonction neuve et le moteur du Planspiel (C2-PLAN-BILD).
- `verlauf_seite_brut` : pages de 500 au plus ; C2-PLAN-BILD demande 2 000 (une soixantaine de demandes à l'ouverture).
- Lectures du 16:15 et du 16:42 non traitées : `zwilling_autonomie_lesen`, `zwilling_katalog_lesen`, `zwilling_regler_lesen`, `zwilling_selbststaendigkeit_lesen`, `zwilling_mein_zwilling_profil_lesen`, `netz_dossier_profil_lesen`, `n3_ereignis_starts_lesen`, `tagesbericht_vertretungsplan`, `dokument_version_archivieren`, `dokumente_ketten_der_ids`, `kv_tabellen_lesen`.
- `app_state`, 202 Mo, 41 clés `backup:*` (point 19 d) : rien écrit ; à SRV2 (compte 4).
- `planbar_medizinisch` à taille réelle : demandé par C2-PROFILE13, non mesuré.
- `ma-fristen-glocken` : traité par SRV3 (651000), pas par moi. `sicherung-taeglich` : non examiné ; voir 650000.
- Clés à vérifier en production, sinon les gains n'existent pas : `fix:v2_erinnerung_version_1219` (654000), `ma_wochen_index` (657000), `fix:refus_vorab_1218` (lot 15).
