# Preuve « noms » R1+R2 sur données réelles (19.12.2026, V2-MZ)

Banc : `scripts/namen-rallumage-1219/namen.mjs` (app réelle, Chromium 1280, boot-bank, `TZ=Europe/Berlin`).
Carte : prod + R0+R1+R2 + écrans porteurs + `concept:v2_echte_daten_1217` + `fix:v2_namen_verdikt_1219` + `fix:namen_ohne_id_1219`. Ergebniskontrolle : non atteignable, R3.
Lecteur réel : 3 Mitarbeiter en uuid, sans Kürzel. U1 « Erika Beispiel » (le compte MA), U2 « Erika Beispiel » (homonyme), U3 « Hans Muster ». Passe MA bis : U2 = « Zora Kontroll ».

**Résultat : 0 relevé** (2026-12-19T05:55:14.047Z → 2026-12-19T05:59:53.329Z). 0 uuid, 0 Kennung, 0 « eine Person », 0 ancien nom de démo.

| Profil | Passe | Vrais noms lus (V2) | « Du » |
|---|---|---|---|
| master | homonyme | Erika Beispiel 5× · Hans Muster 1× | 0 |
| chefin | homonyme | Erika Beispiel 5× · Hans Muster 1× | 0 |
| teamleiter | homonyme | Erika Beispiel 5× · Hans Muster 1× | 0 |
| einsatzleiter | homonyme | Erika Beispiel 5× · Hans Muster 1× | 0 |
| statistiker | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| kraftstoff | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| fuhrpark | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| verwaltung | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| lohn | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| material | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| lnb | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| projektmanager | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| unterkunft | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| fahrgemeinschaft | homonyme | Erika Beispiel 10× · Hans Muster 2× | 0 |
| qm | homonyme | Erika Beispiel 5× · Hans Muster 1× | 0 |
| mitarbeiter | homonyme | Erika Beispiel 0× · Hans Muster 0× | 0 |
| mitarbeiter | marque | Erika Beispiel 0× · Hans Muster 0× | 0 |

Mitarbeiter : aucun nom d'un autre (ni « Hans Muster », ni l'homonyme marqué « Zora Kontroll »), 0 uuid, 0 Kennung. Aucun écran V2 de R1/R2 ne lui est offert (0 zone V2), donc pas de « Du » à lire.

Information (78) : écrans que la navigation n'offre pas à un profil (Lage, Zwilling-Regler : seuls master et chefin), et Ergebniskontrolle (non atteignable, R3).

Contre-épreuve `--ohne-namen` (chefin, statistiker) : ROUGE, 5 relevés. Plan et cockpit montrent « name:erika beispiel » et aucun vrai nom : le banc mord.
