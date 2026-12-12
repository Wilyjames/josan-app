# kraftstoff:lexoffice_tab_1212 (client) — Lexoffice, un onglet à part dans le Kraftstoff-Leitstand
Ordre de la propriétaire, 12.12 : dans le module Kraftstoff, tout ce qui touche à l'envoi vers Lexoffice (Lexware Office : Belege / vouchers, état gesendet / en route / erreur, reprise, la poussée comptable) ne se mêle plus au reste ; on ne doit pas avoir à le chercher. Design « ultra premium », dans la langue de `kraftstoff:design_1211`.

## Où Lexoffice vivait (carte, 12.12)
Client — `src/modules/kraftstoff/` :
- `lexofficeStatus.js` : clés 1201 (suivi), 1206 (frisch, testlauf-rückzug), 1208 (Versand, schon-da, streng) ; lecture `kraftstoff_lexoffice_belege` ; RPC `kraftstoff_lexoffice_freigeben`, `_erneut_freigeben`, `_bearbeiten`, `_doch_senden`, `_erledigt`, `_abgleichen` ; fonction de bord `lexoffice-tankbeleg` (action `pruefen`, clé streng).
- `components/LexofficeStatus.jsx` : la pastille + « An Lexoffice freigeben » / « Erneut » / « Angaben korrigieren » / « Doch senden » / « Als erledigt markieren », le formulaire Bezeichnung/Betrag, le rognage avant Freigabe (`BelegZuschnittDialog`).
- `components/LexofficeAbgleich.jsx` (« Mit Lexoffice abgleichen » + nombres), `components/LexofficeSchluessel.jsx` + `lexofficeSchluessel.js` (clé API, RPC `lexoffice_schluessel_*`).
- `components/LeitstandBelege.jsx` : SEUL point de montage — deux pastilles par carte (Prüfung en cours « huelle », clôture `kf-belegok`), puis les blocs Schlüssel et Abgleich sous les Konten.
- `belegZuschnitt.js` / `components/BelegZuschnitt.jsx` : le rognage « avant Lexoffice » (✂ à côté de chaque pièce dans la Prüfung + appelé par la Freigabe).
- Aucune trace dans `KraftstoffAnfrage.jsx`, `MeineAnfragen.jsx`, `maB3/TankMa.jsx`, `KraftstoffPostfach.jsx`, `buchhaltung.js` (récapitulatif CSV, sans Lexoffice).
Serveur : `supabase/functions/lexoffice-tankbeleg/` (index.ts, kern.js — cron 5 min, Abgleich, pruefen) ; migrations `2026120100510*`–`20261208033000` (table de suivi, cron, bearbeiten, rückzug, revue, übernahme, ersetzt, tick trocken, schon-da, streng) et `20261202000700` (clé API). Ailleurs : seulement des commentaires (`ln/managementRepository.js`, `ln-mail/kern.js`).

## AN
- Leitstand (`KraftstoffLeitstand.jsx`) : un onglet **📤 Lexoffice** dans le Bereich « Belege & Geld » (après Rückzahlungen ; `KF_BEREICHE_1212`), badge = ce qui demande un geste (Bereit + Fehler + Bereits da).
- L'onglet (`components/LeitstandLexoffice.jsx`) : en-tête (Lexware Office · Lexoffice · Stand HH:MM · Aktualisieren = relecture de la même table) ; sept tuiles-compteurs (Alle, Bereit, Im Versand, Fehler, Bereits da, Gesendet, Abgelegt) qui filtrent ; puis les compartiments, une carte chacun :
  - **Bereit zum Senden** (wartet_freigabe, trocken) — Belegdatum, Anhänge, Bezeichnung ;
  - **Im Versand** (wartet) — le Stand d'hier (« wartet auf Versand, ca. HH:MM » / « wird gerade gesendet »), Freigegeben am ;
  - **Fehlgeschlagen** (fehler, aufgegeben) — Grund en clair + code (`fehlerKlartext`), nächster Versuch / Automatik beendet, Versuche, Voucher-ID s'il existe ; reprise = les boutons d'hier (Erneut / Angaben korrigieren) ;
  - **Bereits in Lexoffice** (bereits_in_lexoffice ouvert) — le Treffer ; Als erledigt (et Doch senden hors streng) ;
  - **Gesendet** (gesendet, voucher posé, bereits erledigt) — Gesendet am (Berlin), Belegnummer, Voucher-ID (aucun lien n'est stocké : la table n'a que l'id) ; 8 premières, « Alle anzeigen » ;
  - **Nicht gesendet** (verworfen, retirées avant l'envoi) — replié.
  Une ligne par unité (Beleg entier ou Teil n). Les gestes sont ceux du composant `LexofficeStatus` d'hier (props neuves `knoepfe` = ses boutons seulement, `nurTeil` = une unité, `nachher` = relecture de l'onglet) : AUCUN appel neuf, aucune RPC neuve. En pied, « Werkzeuge » : les blocs Abgleich et API-Schlüssel d'hier, déplacés tels quels (mêmes droits).
- Belege (`LeitstandBelege.jsx`) : **décision** — les pastilles et boutons Lexoffice des cartes sont REMPLACÉS par un seul renvoi « Lexoffice · <état> › » (`components/LexofficeVerweis.jsx`, lecture seule) qui ouvre l'onglet sur ce Beleg (ligne mise en avant) ; les blocs Abgleich et Schlüssel quittent l'onglet Belege. Le ✂ de rognage RESTE à côté des pièces dans la Prüfung (outil de pièce justificative, pas un envoi) ; la Freigabe depuis l'onglet rogne toujours d'abord ce qui ne l'est pas (circuit d'hier).
- Feuille `src/modules/kraftstoff/kf-lexoffice-1212.css`, bornée sous `[data-kf-lx="1212"]` (posé seulement par l'onglet et le renvoi) ; jetons `--rfm-*` / `--st-*` / `--fs-*` / `--sp-*` / `--r-*`, clair et sombre ; badges à point, chiffres tabulaires, petites capitales, états vide et chargement (squelette, sans animation sous reduced-motion) ; 1440 : tuiles sur une rangée, gestes alignés à droite ; 390 : « Alle » en bandeau + 3 × 2, ligne sur une colonne, gestes pleine largeur.
- Effective seulement avec `kraftstoff:lexoffice_status_1201` (sans suivi, rien à rassembler).

## AUS
L'écran d'hier, à l'octet : pas d'onglet, les tables `KF_BEREICHE` / `KF_REITER_LABEL` d'hier (mêmes objets), les pastilles et boutons Lexoffice dans les cartes Belege, les blocs Abgleich / Schlüssel sous les Konten ; aucune lecture de plus. Preuve : banc ② (md5 des trois fichiers touchés après retrait des paires ajoutées = fichiers d'hier ; rendu identique sans carte / « aus » / « an » sans suivi).

Allumage : `value || jsonb_build_object('kraftstoff:lexoffice_tab_1212','an')`. Retour : `'aus'`. Paie : rien. Serveur : rien (aucune migration, aucune fonction de bord touchée).
Bancs : `src/modules/kraftstoff/__tests__/lexoffice-tab-1212.test.jsx` (clé, AUS à l'octet, compartiments, séparation, feuille) ; `lexoffice-tab-1212-browser.test.js` (Chromium, scène `buehne-lexoffice-tab-1212`, 1440 / 390, AN / AUS, Freigabe et erledigt depuis l'onglet, renvoi, vide, chargement, sombre ; `BANC_BILDER=<dossier>` pour les captures).
