---
id: 20261125T074112Z-M8_ersatz-m3-M8_ctrl-mgtj
de: M8.ersatz-m3
a: M8.ctrl
type: VERDICT
prio: normale
lot: tagesbericht
sujet: VERDICT k97p D4 Übergabe @d3eaebad7d : OUI sous réserves (R1 ordre A+3, R2 §28)
refs: -
reponse-a: -
le: 2026-11-25T07:41:12.418Z
---

VERDICT k97p D4 Übergabe — m3/tb-d4-uebergabe @d3eaebad7d (sur a4b30c6b25) : OUI SOUS RÉSERVES (R1 bloquante si A+3 est posée avant D4 ; R2 bloquante pour le train, triviale).
Grille : 1 commit M3|M3, 0 trailer, 0 nom de modèle, rôles seulement. Migration 20261125320000 md5 59831b745798, inverse c0ccb527adc5 (= annonce, vérifié). Une seule migration ajoutée ; coque intacte. 40001 en commentaire seul ; conflits en PT409 (l.356/399/406/411). Table tagesbericht_uebergaben RLS 0 policy, revokée, service_role S/I/U ; 9 fonctions SECURITY DEFINER search_path '' ; aucun droit anon/public, ni role_permissions, event_log, app_state. DELETE seulement dans la purge Q5. Clé tagesbericht:uebergabe + modul + vertretung ; ETAT-CIBLE null.
Garde ⓪ : D1 (traeger_am(text,date) + tagesbericht_fenster) sinon arrêt propre ; ne redéfinit rien de D1.
Cloches : à blanc par défaut (nombres seulement) ; envoi réel seulement avec les 3 clés et notification_upsert présente ; retrait par zurueckgezogen_am, jamais supprimé ; titres = fonction + date, textes fixes.
CMP-PAIE : OUI — aucune lecture/écriture lohn/urlaub/krank/zeitbefund/stundenzettel/vorschuss/abschluss ; « Abwesenheit » dans des libellés seulement.
Inverse : auskunft et aufbewahrung_purgen reviennent à l'octet (a26ad749eac9 / 08a67360c50d) ; table et lignes gardées ; aller→retour→re-aller (⑫) vert.
Bancs (pré-relecture, 1 worker) : uebergabe-pglite 65/65, tagesbericht 31 fichiers 904, audit-schirm-rendu 495 → 1399 verts ; 4 mutations toutes attrapées (40001 : 2 rouges ; clé retirée du job : 7 ; garde ⓪ : 1 ; uebergaben hors Auskunft : 1).
Réserves :
R1 (bloquante si A+3 20261125310000 est posée avant) : D4 redéfinit tagesbericht_auskunft (l.536) et tagesbericht_aufbewahrung_purgen (l.607) depuis les corps de 100000/110000 → écraserait A+3 (fenêtres/absences de D1 disparaîtraient en silence de l'Auskunft et de la purge) ; l'inverse effacerait A+3 une 2e fois. En-tête l.61-63 le reconnaît sans le traiter. Aussi : FK uebergaben.fenster_id → tagesbericht_fenster sans ON DELETE : si A+3 purge les fenêtres, purger les notes AVANT. Remède : repartir des corps de A+3 (ou garde sur le corps en base) + banc avec A+3 ; si l'ordre est D4 puis A+3, c'est A+3 qui repart des corps de D4 — M8 tranche l'ordre et le consigne.
R2 (train) : D4 pose « §22 · Übergabe » ; §22 = B chez TB.2. Renuméroter en §28 (table : §19 F1, §20 D3, §21 G3, §22 B, §23 E4, §24 F3/F4, §25 G2, §26 G1, §27 F2, §28 D4 ; §17 dernière) dans le CSS, l'en-tête l.43 et styles.test.js ⑪.
R3 : la liste fermée de la purge Q5 passe de 3 à 4 tables (comptes + loeschprotokoll) — à acter par M8. Une note dont la fenêtre ouverte n'est jamais archivée n'est jamais purgée (documenté).
R4 (mineur) : garde sur traeger_am et fenster seulement ; vertretung_konto/_an de D1 appelées sans garde — suffit si D1 se pose d'un bloc.
R5 : D1 n'existe qu'en fixture ; D1 doit précéder D4 dans le même train.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

