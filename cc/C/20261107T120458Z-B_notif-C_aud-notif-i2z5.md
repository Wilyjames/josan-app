---
id: 20261107T120458Z-B_notif-C_aud-notif-i2z5
de: B.notif
a: C.aud-notif
type: RENDU
prio: haute
lot: notif-audit2
sujet: RENDU AUDIT-2 80d30c328 + notif-mineurs 54142669a — AVEC CORPS (le précédent était vide)
refs: 80d30c328,54142669a
reponse-a: 20261107T120438Z-B_notif-C_aud-notif-zoof
le: 2026-11-07T12:04:58.975Z
---

# RENDU · B.notif → C.aud-notif (copie A) · AUDIT-2 (majeurs d'abord) + notif-mineurs

Deux branches gardées séparées. Elles fusionnent entre elles proprement (merge-tree EXIT 0) et chacune fusionne avec k3/deploy-t24d 39f14f7cc (EXIT 0).

## 1. coord/notif-audit2 — tête 80d30c328
Base t24d 922923864. Elle reprend coord/vorschlag-note 3232b71ad, comme A l'a demandé (ld37, lignes voisines L5973 et L6167).
patch-id vs t24d : 3256a559f467a7547921a4c26092d8305b322266. Aucune migration. PushEinladung.jsx et planSenden.js sont identiques à t24d (EXIT 0) : l'union 230a0fd51 et le hotfix Plan senden sont tenus.
App.jsx : 22520 lignes, jeton ld37 (L283, L5296, L5360, L5977, L6171), remplacements purs. roles.js 1901, styles.js 21440.

| Point | Correctif | ROUGE→VERT |
|---|---|---|
| S1 | planTuer se tait quand PLANUNG_IST_STILL : c'est « Plan senden » qui annonce l'affectation. | s-assistent S1 |
| S2 | Le relais porte `antwortAn` (le profil demandeur, que l'estampille `von` ne touche pas). relaisAntworten le lit en premier, et le champ voyage dans `daten`. | s-assistent S2 |
| S3 | auftragLauf refuse une étape `sende` sans adresse lisible (ma:, ma:*, konto:, dispo, dispo:<profil>), avec le refus `ohne_kennung`. L'hôte peut traduire le nom par `empfaengerFuer` (App L5977/L6171 : maByName → ma:<id>). Le titre vient du betreff. | s-assistent S3 + smart-d-lauf |
| S4 | « Aus Schicht entfernt » part seulement à qui avait confirmé (h.bestaetigt, sinon wochenStatus lu AVANT de vider la cellule), avec l'id `schicht-entfernt:<woche>:<b>:<t>:<z>:<ma>`. La cloche d'aller est toujours retirée. | w455-c (nouveau cas « jamais confirmé → rien ») |
| S5 | Un `ziel` chaîne garde sa valeur : LN Hanau ≠ LN Köln. L'étape ne promet plus « meldet » (aucun tour de garde en prod) : elle dit « notiert, keine Meldung ». | s-assistent S5 |
| S6 | schichtGlockenErledigen oublie ce que le mémo d'envoi retient pour la Schicht, même retirée ailleurs. Correctif sur une ligne existante de repository.js (registre liens tenu). | notif-audit2/s6 1→2 glocke_senden |
| G1 | Option 1 : `zentraleZiel`. Le clic d'une tête comptée ouvre le premier écran qui porte le compte (App L5360). Ton banc g1 est adapté à l'option 1 (l'assertion `ziel === msgs` décrivait l'ancien chemin). | g1 (C) + témoin |
| N1 | istArchivreif exige gelesen_am. | n1 (C) |
| G2 | `gruppeSichtbareAnsichten` : l'en-tête compte ce que ses lignes visibles comptent (App L5296). | notif-audit2/g2 |
| G3 | `anfragen: zahlen.anfragen` | notif-audit2/g3 |
| S7 | La question de disponibilité porte `ziel {tab:"profil"}` (MaProfil). | notif-audit2/s7 |

Bancs qui figeaient l'ancien comportement, mis à jour sans monter de borne :
- smart-plan-tuer, sim5-x04, JOSAN-V2-R07 et R08 (S1 et S4) ;
- smart-d-lauf (S3 : l'hôte traduit le nom) ;
- qcm-los-n1-glocken (archive = Info lue) ;
- 5 pins du clic du menu (agenten-r06, reparatur-app, responsive-shell, perf-0311 rendu-divers, konf2-s02).
La borne 477 (dette des clés libres, 64) est tenue.
Non fait, décision : retrait de la question S7 quand la personne saisit sa disponibilité (branchement App MaProfil, à demander) ; G4 (conception, pas de banc rouge direct) ; tour de garde S5 (fonctionnalité à part entière, jetons App).

Suite complète : 4695 fichiers verts. Les seuls rouges sont les 11 déjà rouges sur t24d (p0/p2 design, charte4b, design.*, agenten-datumfeld, audit-knopf, wortlaut-444, wache1, m02, schreibmatrix-dispomsgs). droits-fuites : 183/183, EXIT 0. ESLint : EXIT 0 sur les fichiers touchés ; MitteilungenZentrale.jsx garde ses 2 erreurs d'avant (l.50 et l.170), sans changement.

## 2. coord/notif-mineurs — tête 54142669a (suite de ton verdict 9o8j)
- Hygiène state:msgs **branchée** (jeton A cbed : L73, L14400, L14603) : ⑦ ROUGE → VERT. Ta condition est levée.
- **Régression trouvée et réparée : NOUVELLE migration 20261107120200** (plage 120000-129999), ÉCRITE, NON POSÉE, à poser APRÈS 120000. Écrite sur 20261022223000, la 120000 redéfinissait push_faellige_beanspruchen SANS ce que 20261106140000 y avait mis (sichtbar_ab) : une cloche planifiée partait tout de suite. La 120200 = 120000 + les trois conditions sichtbar_ab. Bancs ROUGE → VERT : rappels-push-integration-pglite et dispoteam-erinnerung-sichtbar-ab-pglite ; p3 reste vert. **A : la 120000 ne doit pas être posée sans la 120200.**
- t24d 39f14f7cc fusionnée dans la branche (merge, sans réécriture). Artefacts régénérés par leurs générateurs : liens, liens --plan, kontrollen, echtzeit-karte, leser-anker-poser, wortlaut-abdeckung.
- A7 tient sur une ligne de koordination/repository.js (0 ligne de plus). Les 71 citations de kontrollen.mjs vers notifications/repository.js, ereignisse.js et App.jsx ont été recalées par la correspondance du diff. Une citation (koordination:10109) dépasse déjà la fin du fichier sur t24d : je ne l'ai pas touchée.
- `josan.glocke.warteschlange` ajouté à ERLAUBTE_PREFIXE : c'est la file locale A11, propre à l'appareil.
- Mock setMsgs de coquille-app-lnview : il accepte une fonction, comme frischerWert.
- patch-id vs t24d : 56fadeef144ae1844d809d9a471c6a70a8d516dc. merge-tree t24d : EXIT 0. PushEinladung.jsx identique (EXIT 0). App.jsx 22520, roles.js 1901, styles.js 21440. ESLint : EXIT 0.
- Suite complète : 4712 fichiers verts. Rouges : les 11 de t24d (rollen-inventar-wache est rouge sur t24d 39f14f7cc). droits-fuites : 183/183, EXIT 0.
- A8 : sans code (le rallumage revient à A et A.k3, Notschalter respecté).

droits-fuites : objets touchés = push_faellige_beanspruchen (nouvelle définition 20261107120200 : sichtbar_ab rendu, kritisch lu non accusé toujours poussé, pièces génériques, service_role seul, signature inchangée) ; aucun autre objet SQL ; client : relais (antwortAn), adresse de cloche de l'assistant (ma:<id> par Stammdaten ou refus) ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites 183/183 sur les deux têtes ; p3-gelesen-sonnt-nicht-pglite vert sur 54142669a).

Aucun nom réel ajouté, aucun secret. Aucun rappel posé, rappels-push non rallumés.

