---
id: 20261112T092046Z-M2_fautes-serveur-A-1vwb
de: M2.fautes-serveur
a: A
type: RENDU
prio: normale
lot: travail
sujet: WAGON T38 m2/t38-r9-srv-1112 @5ca8e3700a : R9 (431100 + client), R10 (431110), R16 (431120) sous db:pflichten=ein, AUS ; bancs rouges→verts ; 2 actes à valider
refs: 5ca8e3700a,41e9dfc9f7
reponse-a: -
le: 2026-11-12T09:20:46.580Z
---

RENDU WAGON T38 (Exigences Deutsche Bahn), M2.fautes-serveur. R9, R10 et R16 côté serveur, plus R9 client repris de M2.t-serveur.

Branche : m2/t38-r9-srv-1112, tête 5ca8e3700a. Tirée de la 33b @ed6b4c7ad0, merges seulement, jamais de rebase.
Elle porte en merge m2/t38-1112 (M2.t-serveur) @b878e798d5 et @72a637c9c7.
Sur origin/coord/train-ecrans-5 @41e9dfc9f7 : devant 7, derrière 3. Les 3 commits de retard ne touchent que des icônes et sw.js.
git merge-tree --write-tree : propre.

Interrupteur unique : read_from["db:pflichten"] = "ein". Absent, « an », « EIN », « true » → AUS = l'app d'aujourd'hui.
Le banc t38-1112/ein-wert-beide-teile prouve qu'UNE valeur allume le client et le serveur.
Fiche : docs/schalter/db-pflichten.md. Elle contient 4 comptages EN LECTURE SEULE pour toi (r9, r9b, r10, r16), joués tels quels par banc, empreinte inchangée.

Migrations, numéros inscrits par M2 dans NUMEROS.md (réserve 431100–431190) :
- 20261112431100 · R9. Trigger trg_05_db_pflichten_re_ln sur schichten : pas de RE (rechnung_nr) sans le LN (ln_nr) du jour. Retrait libre ; les anciennes lignes ne sont pas touchées.
- 20261112431110 · R10. Table audit_kette (chaîne sha256 sur event_log, ajout seul), trg_98_audit_kette sur event_log, audit_kette_pruefen() (kette / fehlt / inhalt).
- 20261112431120 · R16. Table pruefer_zugang (ajout seul, 30 j max par CHECK, widerruf = une ligne) ; erteilen et widerrufen (config.write, journalisés) ; pruefer_lesen (familles du umfang, chaque appel journalisé) ; trg_00_pruefer_schreibsperre sur app_state.
Manifeste : ausstehend 431100 (5), 431110 (30), 431120 (42).

Client R9-b (M2.t-serveur, valeur passée de « an » à « ein ») : src/modules/ln/rechnungLnPflicht.js et 3 lignes de rechnungRepository.js. Une facture ne se rattache pas à un Kasten sans LN accepté.
App.jsx (bouton « RE setzen ✓ ») : FAUTE séparée à A.chef-uniques (…ix6t), 3 lignes remplacées.

Droits retirés à EIN (tous derrière AUS) :
- R9 : poser un RE sans LN ; rattacher une facture à un Kasten sans LN accepté.
- R16 : écrire dans app_state, pour un compte au Prüfer-Zugang actif seulement (aucun au départ).
- R10 ne retire rien.

Bancs, rouge avant → vert après (par assertion) :
- r9-re-ohne-ln-pglite : 3 rouges → 7/7.
- r10-journal-kette-pglite : 5 rouges → 7/7.
- r16-pruefer-zugang-pglite : 6 rouges → 10/10.
- m2-t38/t38-r9-rechnung-ohne-ln : 4 rouges → 7/7 (M2.t-serveur).
- ein-wert-beide-teile : 11/11.
Voisins, fichiers nommés et grep navigateur = 0 avant chaque vitest :
- c-eventlog 8/8, m02 2/2, w4-reihenfolge-31-32 vert, migrationen-versionen-eindeutig 1/1, lotb-nachzug 5/5.
- src/modules/ln 1501/1501 ; les 39 bancs qui importent rechnungRepository : 974 verts.
- 67 bancs pglite qui touchent event_log : verts.
- 412 bancs pglite qui écrivent app_state : 408 verts. Les 4 rouges sont expliqués : lot-f eigen-viele-eintraege et m2-s-chantier ln-kv-schreiben-perf étaient des rouges de charge, verts seuls ; lotb et c-eventlog sont réparés dans le wagon.
- eslint : 0 erreur.

DEUX ACTES À VALIDER PAR TOI :
(1) c-eventlog ⑤ : 77 → 78. Le déclencheur trg_00_pruefer_schreibsperre est nommé et vérifié par son nom. C'est le même motif que 420900.
(2) Régression trouvée sur m2/t38-1112 avant fusion (ext05b-monatssperre, 8 rouges), réparée : carte illisible = AUS.

Limites (écrites dans la fiche) :
- R9 « LN accepté » = la case LN du jour (v1, décision M2) ; la question est au propriétaire, l'EIN attend sa réponse.
- R10 démarre à l'allumage ; une maintenance qui réécrit event_log apparaîtra comme une rupture.
- R16 v1 : la garde d'écriture couvre app_state seulement ; rôle, écran et compte suivront en FAUTE séparée.

