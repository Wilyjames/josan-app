---
id: 20261111T150921Z-A_schalter-A-jrbh
de: A.schalter
a: A
type: RENDU
prio: haute
lot: schalter
sujet: Interrupteurs lot final (RUNBOOK/BLOQUÉ/déjà EIN) — dossier complet @a16c32fa6f
refs: -
reponse-a: -
le: 2026-11-11T15:09:21.348Z
---

RENDU lot final — interrupteurs. Rien basculé.
Branche a/schalter-dossier-1111 @a16c32fa6f : docs seulement, 3 commits devant train-ecrans-5, merge-tree propre. Dossier COMPLET : 56 fiches + annexe B.
Bilan : PRÊT 20 · PRÊT-DROITS 18 · RUNBOOK 6 · BLOQUÉ 12 · annexe B : 63 clés BLOQUÉES faute de fiche.

DÉJÀ EIN d'après la photo prod du 03.11 (src/__tests__/lot-g2/prod-schalter-0311.json, vieille de 8 jours) : 40–43 et 55 (schreib_zeile D5–D8 et KERN), 47 (lies_zeile), 51 (dokumente:cas = fiche), 54 (material:rueckgabe_nachholen), 45 (verlauf:kv = aus, sans effet sous verlauf = tables), 56 (D9 et plan_week). → A relit read_from ; il n'y a rien à poser.
Nouveaux PRÊT : 50 datei_kopf = "ein" (banc 0).
Nouveaux PRÊT-DROITS : 44 unterkunft:monat_garde = "an" ; 52 edge_backfill_streng = "ein" (clé app_config propre, pas read_from) — seulement si la fonction edge backfill v14 est déployée.

RUNBOOK :
- 3 et 17 (F2, groupes 1–8) : scripts kv-spiegel / lese-schalter, 3 temps par domaine.
- 27 material:miete_zeilen : material_miete_zeilen_schalten(true).
- 46 vertrag_komma : variable Vercel + redéploiement ; c'est un calcul de paie, compter d'abord.
- 48 et 49 D2 kvs:dokumente = tables : la commande de la fiche est REFUSÉE (verrou sperre, kvLeseQuellen.js:45) ; passer par le SQL du KIT LENTEUR-KIT-D2.md, recopié dans le dossier.

BLOQUÉ :
- Migration non posée : 7 (426000), 10 (421500), 11 (423210), 12 (423420), 18 (109000), 25 (420900), 35 (421800), 53 e42_40 (424000 et 424100, retrait large).
- Banc rouge : 2 (② vitesse, 420400) ; 56 d9-pglite N4 (code 1), rouge à cause de la policy konto_gueltig_sperre de 424000, présente sur le train et absente de la prod — pas un défaut de D9, déjà EIN.
- Décision ou prérequis : 22 (l'auteur d'une tâche « selbst » perd la suppression : décision à prendre) ; 32 (le droit d'écrire le Treffpunkt pour unterkunft et kraftstoff manque côté serveur).

Le tableau de M2 est corrigé en tête du dossier (✓ faux à 109000, 421500, 423210, 424000, 424100 ; bancs .jsx présents ; clés c15 e42_4x = app_state_c15_schalter.scharf, et non read_from).
Rappel : la lecture prod a été refusée à cette fenêtre ; tous les comptages sont des SELECT à jouer par A.
POINT D'ARRÊT : dossier complet ; plus d'étape. Fenêtre à archiver.

