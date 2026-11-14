# SQL des trains 40 + 41 + 42 : ordre, numéros, état — v2 (A.mig, 12:24Z)
Porteur unique : A.mig. Branches v2 en escalier (les branches sans « -v2 » sont PÉRIMÉES) :
- m4/t39-m02-1114@1665db853b : candidat + correctif m02 (433070/433080 au manifeste)
- m4/t40-sql-v2-1114@652e6a0e97
- m4/t41-sql-v2-1114@d6f81e1702 (sur t40 v2)
- m4/t42-sql-v2-1114@467710f794 (sur t41 v2)
À chaque commit : db-manifest vergleich = 0 écart, m02 et w4-reihenfolge verts.
433160 (cron des orphelins) : FUSIONNÉ au gel 39, hors de ces branches.

## Train 40 : m4/t40-sql-v2-1114
| ordre | item | migrations | commit |
|---|---|---|---|
| 1 | E7 (= P19, P57) | 432990 → 433050 | eb95adcdbf |
| 2 | E1 (D8) | 433090 v2 → 433100 → 433110 | 92b157ee35 |
| 3 | F2 | 433130 | 3e7a209ea2 |
| 4 | P04 | 433000 (ne se rejoue pas, voulu) | c5fb5ae454 |
| 5 | P05 | 432360 | b89b67e0e7 |
| 6 | P07 | 433300 | 4d86670228 |
| 7 | D5 | 432940 → 432950 → 432951 (jumeau SQL de 1761c31333, aussitôt après 432950) | eea78b4d6e + m4/t40-d5-sql-jumeau-1114@20fa5ea318 |
| 8 | P06 v2 (sans anon) | 429943 | 652e6a0e97 |
| 9 | 432590 t03 v2 Unterkunft-Probleme (OUBLI DU 38, hors ordre déclarée, M4 13:08Z) | 432590 | voir RENDU |
Dry-run 39 → 40 : passe 1 OK ; passe 2 OK sauf 433000 (refus voulu).

## Train 41 : m4/t41-sql-v2-1114
| ordre | item | migration | commit |
|---|---|---|---|
| 1 | A5, A7, B15 | 433010, 432980, 432970 | c29a2d11f7 |
| 2 | A8 | 433210 | e22bf4a04a |
| 3 | C2 | 433220 | 38c4b6c4e7 |
| 4 | D5-G42 | 433230 | e9129ab45a |
| 5 | H1 | 433260 | e5e1445be7 |
| 6 | P26 (miroir seul) | 433305 | 147ad7dcac |
| 7 | A14 | 433270 | 492d52e934 |
| 8 | B5 étape 1 | 433310 (ex-433060) | 3f1cde6d4b |
| 9 | D6 | 433120 | 9eb103f5c1 |
| 10 | GF-11 | 433297 | d6f81e1702 |
| 11 | UK-09 (même famille que A17 433630 au 42 : A17 filtre les DESTINATAIRES des veilleurs serveur, UK-09 l'ÉCRIVAIN JWT ; deux clés, bancs verts ensemble) | 433298 | d6f81e1702 |
FZ-03 : doublon de A8 433210, non reprise.
D8 (433280) et B16 (433290/295) : COUVERTS (427100, lot J 109100), aucun fichier.

## Train 42 : m4/t42-sql-v2-1114 (tout derrière un interrupteur AUS)
| item | migration | interrupteur read_from[…] | commit |
|---|---|---|---|
| B7 | 433650 | ma:wa_ohne_verbergen | 954c22c479 |
| A17 | 433630 | waechter:glocken_recht | bcf16b5f5c |
| GF-05 (B5 étape 2) | 433790 | lohn:urlaub_kuerzung_entscheidung | 25986b7363 + 1549354962 |
| P49 | 433315 | — (déclencheur trg_17) | 532dc2a0eb |
| A19 / A20 / A21 / A22 / B6 | 433710 / 433720 / 433740 / 433730 / 433655 | chat:archiv_verrou, datei:eigene_mit_rolle, chat:teamchat_id_drossel, ma:homonym_kein_namensrueckfall, ma:schichten_nur_versendet | b0bea03fb7 |
| A22 bis (« <tag>_<maId> ») | 433735 — JUSTE APRÈS 433730 | ma:homonym_kein_namensrueckfall (celui de 433730) | voir RENDU (OUI M4 13:10Z) |
| A16 / B15 / D11 | 433610 / 433620 / 433780 | planung:nur_schreiben_plan, notation:dispo_ohne_stellungnahme, backfill:nur_leere | ff01f5bfa8 |
| A16 bis (garde REST des colonnes non jugées de schichten) | 433615 — JUSTE APRÈS 433610 | planung:nur_schreiben_plan (celui de 433610) | f5859cd9a3 (OUI M4 12:38Z, relecture a2-droits attendue) |
| A11 (lecture seule) | 433690 | lohn:teamleiter_lesen (rejouer à l'allumage) | 239eccccb4 |
| A12 | — (433700 libérée : mesure seule) | — | 239eccccb4 (banc) |
| P101 partie 1 | 433745 | chat:alle_entfernen_leitung | 86de7e9d34 |
| P49 v3 (resserré : master dispensé de l'ajout seul SEULEMENT) | 433315 | — (trg_17) | 1d96520adb (quatre yeux paiea39-r + a2-droits attendus) |
| KS-02 (S6) | 433800 — après 433790, dernier du 42 | kraftstoff:rueckzahlung_nur_genehmigt (celui de 432930) | c81c2ed75c |
Non écrits dans ce lot : A13 433640, E3 433660/670, 433680, E2 433750, H10 433760, 433770, L3 (voir NUMEROS).
Déclencheurs ajoutés au 42 et comptés par c-eventlog (A21 trg_15 sur team_gruppen_nachrichten, P49 trg_17) : l'acte c-eventlog est écrit par ASM-41-42, relu par A.mig.
Ordre de pose : 40 → 41 → 42, dans l'ordre des numéros (433610 puis 433615 aussitôt), hors-ordre déclarés seulement là où le tableau le dit.
