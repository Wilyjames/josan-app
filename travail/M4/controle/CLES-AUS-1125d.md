# Clés livrées AUS (hf/1124 → hf/1125d) — état pour l'allumage · CTRL 17.11 14:50Z

Règle : allumer PAR VAGUE ; staging d'abord ; carte « après » par vague (cmp CTRL). Paie : geste staging R9, 0 écriture SQL de paie.

| clé | lot | effet | condition avant prod |
|---|---|---|---|
| glocke:panel_v2 | cloche v2 (hf/1124) | affichage | contrôle visuel staging |
| komm:alle_sehen | DIAG 9f10 | lecture élargie (Anträge, Postfach pour tous) | visuel staging + droits (qui voit quoi) |
| ln:pflicht_liste | HF15 | lecture seule | visuel staging |
| ui:ma_ln_suivi_v2 | HF21 | affichage seul | visuel staging (téléphone) |
| dokument:akte_mit_checkliste | HF14 | ÉCRITURE (Akte + Checkliste) | R9 staging : 1 Akte créée, relue |
| ln:pflicht_liste_typ | HF16 | ÉCRITURE (LNW-Typ du Kunde) | R9 staging : 1 confirmation, relue |
| ln:bestellung_gebiert | HF18 | ÉCRITURE (LN préparé à la commande) | R9 staging : 1 commande → 1 LN |
| datei:groesse_4mb | HF20 | dépôt jusqu'à ~4 Mo | R9 staging : vrai fichier ~4 Mo (5,6 Mo data-URL) déposé et relu |
| lohn:nz_ohne_pause_1117 | NZ 0209 | PAIE | R9 paie staging + OK écrit M5 |
| lohn:fz_ganze_schicht_okt_1117 | FZ 8c67 | PAIE | R9 paie staging + OK écrit M5 (M5 : « pas prêt » à 12h) |
| lohn:fz_beginn_plantag_1117 | A4 6ef2 | PAIE (avec FZ) | avec FZ, R9 paie + OK M5 |
| lohn:doppelzeile_einmal_1117 | C2 f74f | PAIE | R9 paie + OK M5 (M5 : « C2 test ») |
| lohn:urlaub_arbeit_mit_ist_1117 | B1..B1d | PAIE | BLOQUÉE : M5 NON CONFORME à allumer (B1b, Verwaltung/Genehmigung sans pointage) jusqu'à OK écrit |
| lohn:buero_arbeit_vor_urlaub_1117 | B1e e681 | PAIE (avec B1) | avec B1 (« 2 clés ensemble », M5) |
| up.teilzeit.stunden | UP 8a2a | réglage paie, défaut 8 h | ne pas changer sans R9 paie |

Sans clé, en prod dès la pose : Postfach 5626 (CSS bornée), Projektierung e331, HF19, HF11 suite, zeitbefund JosanWahl, déploiement sans coupure (fait).
