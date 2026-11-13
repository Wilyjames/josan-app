# E7 (train 39) — tri des migrations pré-train 1 (27.10–01.11) jamais posées
Par M1.a3-sql, 13.11. Référence prod = arbre coord/train-ecrans-5 (supabase/migrations, 948 fichiers) + supabase/baseline/manifest-produktion.json. Aucune lecture de la base.
Liste : 32 fichiers sans homonyme en prod (E7-32.txt ; l'audit M4 dit 31, écart à expliquer).

## Les 6 QCM du propriétaire

| fichier | décision du propriétaire | verdict | preuve | drapeaux |
|---|---|---|---|---|
| 20261031110700_qcm_k26_7d_notation_dispo_zusammenfassung | K26.7d « résumé sans détail par personne » (Notation vue Dispo) | **À REPRENDRE** | la projection Dispo de prod (20261029180500_r35_dispo_projektion l.335) ne retire que `bewertungEreignisse.*.notiz` ; aucune migration de prod ne retire mitarbeiterId/maId/maName/quelle/delta/refTabelle/refId/erstelltVon. À vérifier aussi côté kv (U8 20261031530000 range state:notation en lignes). | RETRAIT DE VUE → sous AUS ; UPDATE de app_state_eigen_spec + rechte_katalog |
| 20261031110800_qcm_k27_15b_barem_am_server | K27.15b « calculer au serveur, ne plus envoyer le barème » | **COUVERTE** par 20261107132500_notation_ma_vorschlag_server_barem (+ 20261111309000_rev33) | l.78 `feld is distinct from 'regeln'` (barème hors projection MA) ; l.84 `notation_puenktlichkeit_delta` (dans le manifeste prod) ; l.180 delta recalculé au serveur | — |
| 20261031110900_qcm_k27_6b_note_korrigieren_am_server | K27.6b « vérifier aussi au serveur » (sonder.note_korrigieren) | **À REPRENDRE** | `note_korrigieren` n'apparaît en prod que dans le catalogue (20261028030000_w4_rechte_einheit) ; aucun déclencheur ne l'exige ; `app_state_notation_korrektur_recht` / trg_19 absents du manifeste | DROIT (refus serveur neuf) → sous AUS |
| 20261031123400_qcm_d12_backfill_nur_leere | D12 a) « seulement les lignes vides, avec essai » | **À REPRENDRE** (si le backfill sert encore) | prod : `backfill_woche_ersetzen(p_tag, p_schichten, p_loeschen, p_lauf)` = version 20261031099400 (4 arg.), qui écrit TOUTES les colonnes en conflit ; `backfill_schicht_leer` absent ; supabase/functions/backfill/index.ts l.427 l'appelle encore | DONNÉES (backfill) : règle A.mig n°2 → décision ÉCRITE de M4 ou du propriétaire avant toute reprise ; à trancher aussi : le backfill sert-il encore ? |
| 20261031141700_qcm_a5_nachtraege_wache | A5 b) bloquer/serveur ; A5.b a) annulation tracée au lieu de suppression | **EN PARTIE COUVERTE** par 20261104070000_audit_g4b_nachtrag_entscheiden_papierkorb | g4b ① trg_18 : la décision genehmigt/abgelehnt exige le droit au serveur ; ② Listen-Wache + Papierkorb pour state:projekte et state:nachtraege. RESTE : « un Nachtrag genehmigt ne se supprime pas, on le storniert » (fichier l.95-98) n'est pas en prod (g4b laisse supprimer avec Papierkorb). | à trancher : Papierkorb = « annulation tracée » suffisante ? sinon reprise sous AUS (retrait de la suppression) |
| 20261031142900_qcm_w1d1_buero_ueberlappung | W1D.1 a) « refuser au serveur » les chevauchements Büro | **À REPRENDRE** | `app_state_buero_ueberlappung`, `buero_minuten`, trg_19b absents du manifeste ; aucune migration de prod ne parle de chevauchement Büro | PAIE (heures de bureau) → sous AUS |

## Les 26 autres
(en cours)

Règles A.mig (…8eko) appliquées : « à reprendre » = repartir du DERNIER corps de prod (derniere-definition-fonctions-prod.txt), jamais tel quel ; droits retirés sous AUS ; fonction neuve REVOKE public, anon, authenticated + banc anon 42501 ; numéros neufs > 432950 par A.mig.
