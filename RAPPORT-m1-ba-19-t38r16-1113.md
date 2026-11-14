# RAPPORT — M1.ba-19 · T38/R16 × T25, option (a) · train 37 ou 38

Branche : m1/ba-19-t38r16-1113, depuis a/chef-uniques-t38r16-36-1112 @1f509ab365 (base donnée par M1). Jamais de rebase.
Décision : DECISIONS.md, 13.11 05:05Z (M1) : option (a). Fiche : docs/t38-1112/T38-R16-restauration.md (@28b7c74965).

## Le défaut (prouvé)
audit_kette (431110) et pruefer_zugang (431120) refusent DELETE pour tout rôle. pruefer_zugang était en `betrieb` (réserve 431360) : la restauration T25 (431310 ①, « delete from ») levait
`pruefer_zugang: nur anhängen (T38 R16) — DELETE abgewiesen` (42501) et échouait EN ENTIER. Banc rouge sans la migration (T38R16_OHNE=1).

## Fait — migration 20261113432340 (numéro A.mig …ss0p), md5 du fichier dans le RENDU
1. **Classes** : audit_kette et pruefer_zugang en `system` (upsert dans tabellen_klassen). Ni sauvegardées, ni restaurées.
   **pruefer_zugang n'est pas restauré** : les accès des contrôleurs survivent à une restauration. Rien n'est retiré à personne.
2. **Maillon « reprise »** :
   - audit_kette : deux colonnes neuves, `art` ('ereignis' | 'reprise') et `sicherung_id`, avec une contrainte qui les lie (ALTER seul, aucune ligne mise à jour) ;
   - pendant la restauration, trg_98 se tait (`josan.t25_reprise` = 'an', local à la transaction) ;
   - à la fin de la restauration : UN maillon `reprise`, qui nomme la sauvegarde remise (sicherung_id) et scelle l'event_log remis (event_id = plus grand id ; inhalt_hash = sha256 de « T25-REPRISE|sicherung|nombre|empreintes ») ; écrit si db:pflichten est EIN ou si la chaîne a déjà des maillons ;
   - audit_kette_pruefen : la chaîne ENTIÈRE est toujours vérifiée (grund « kette ») ; le contenu des maillons d'avant la dernière reprise ne l'est plus (la restauration les a remplacés) ; la dernière reprise est recalculée (grund « reprise ») ; après elle, tout comme avant (« fehlt », « inhalt »).
3. **Aucune migration réécrite** : 431110, 431120, 431310 (posée, train 35) intactes ; create or replace, mêmes signatures. Le code de wiederherstellung_tabellen = celui de 431310 v3 + les lignes « T38/R16 » (commentaires abrégés).
4. **431360 retirée** par A.mig : le fichier (jamais posé) quitte la branche ; 432340 porte les deux classes.
5. Droits : fonction neuve audit_kette_reprise_inhalt : REVOKE ALL FROM public, anon, authenticated. Les autres : droits inchangés.
6. Manifeste : ausstehend["20261113432340"] (8 objets, dont les 3 corps redéfinis), ajout de texte seul ; `db-manifest vergleich` sous le piège : 0 écart, rc 0.
7. Retour arrière : SANS DELETE (dans l'en-tête de la migration).

## Bancs
- Neuf : src/__tests__/t38-1112/t38r16-restauration-reprise-pglite.test.js — 8/8 vert ; T38R16_OHNE=1 : 6 rouges (① = l'erreur 42501 de la fiche).
  ⓪ classes system, absentes de la photo ; ① restauration sans échec malgré les deux tables non vides ; ② l'accès accordé APRÈS la photo survit ;
  ③ chaîne cohérente après la reprise, la reprise nomme la sauvegarde, les événements suivants s'enchaînent ; ④ retouche d'un événement remis (reprise) et d'un événement d'après (inhalt) trouvées ;
  ⑤ deuxième restauration : chaîne cohérente ; ⑥ audit_kette_reprise_inhalt : anon et authenticated → 42501 (appel réel) ; ⑦ AUS et chaîne vide : aucune reprise.
- Voisins (64 lecteurs grep de audit_kette, pruefer_zugang, wiederherstellung_*, tabellen_klassen, sicherung_tabellen, manifeste + t25-1112 + t38-1112 + feld-merge-klassen-104000) : 67 fichiers, 883/883, tentatives sortantes : 0. **feld-merge-klassen vert.**
- **Merge simple de la prod 36** (ee18deeb2c) : 74e4937d46. Manifeste = côté ee18 + blocs T38 (431100/431110/431120) + 432340, rien d'autre ; vergleich 0 écart.
- **4 bis sous le piège v2** (@497c453ffc), sur la tête fusionnée, sans navigateur : 647 fichiers, 7473/7477 verts, tentatives sortantes : 0. 4 rouges :

| banc | rouge sans mes commits ? (ee18 + base T38) | ee18deeb2c (prod 36) | a5949920d9 (prod 35) |
|---|---|---|---|
| audit-knopf-ohne-grund (4 boutons) | oui | rouge (déclaré) | rouge |
| wortlaut-532 ⑪ smart_konto_schreiben | oui | rouge (déclaré) | rouge |
| lauf4/liens ⑦ (13) et ⑧ (2) | **oui, mêmes nombres** | vert | vert |

  liens ⑦ ⑧ viennent de la base T38 (a/chef-uniques-t38r16-36-1112 : R9 dans rechnungRepository.js, rechnungLnPflicht.js, App.jsx) : le registre LIENS et le Drehbuch sont en retard sur ce code. Ils se refont par la chaîne du train (kette.sh / gate-sweep), que je ne lance pas (fichiers drehbuch interdits). Sur la base seule @1f509ab365 : rouges aussi (10 et 1).

## Essai PG16 (16.15, local, socket Unix seul, aucune écoute réseau)
Base : décor officiel (scripts/lib/migrations-bootstrap.mjs) + 930 migrations de la tête fusionnée sauf 432340 (dernière : 20261112432110) + seed. (Premier essai, avant merge : 924 migrations, mêmes résultats.) UNE adaptation, dans l'essai seulement :
20261105090100 utilise `alter column … set expression` (PG17) → remplacé dans la copie locale par drop + add de la colonne générée. Rien dans le dépôt.
Dans `begin … rollback` : 432340 posée ×2 (rejouable) ; monde inventé (db:pflichten EIN, 2 événements, 1 accès, photo, puis 1 événement + 1 accès) ; restauration ×2 :
- restauration 1 et 2 : passent (reprise_seq 5 puis 6) ; event_log revenu à la photo ; pruefer_zugang : 2 (l'accès d'après survit) ;
- 2 reprises, sicherung = la photo ; audit_kette_pruefen : bruch null (6 maillons), puis 7 après un événement neuf, bruch null ;
- anon → audit_kette_reprise_inhalt 42501 ; authenticated → 42501 ; anon → wiederherstellung_tabellen 42501 ;
- après rollback : md5(prosrc) de wiederherstellung_tabellen revenu à la valeur d'avant ; classe pruefer_zugang : aucune.
md5(prosrc) AVANT (corps 431310) : wiederherstellung_tabellen(uuid,boolean) 9a52db591c514506758f7bd5206b7254 ; audit_kette_pruefen() d4e52e4a4cf5c5d6f060e278e699bf04 ; audit_kette_anhaengen() e05ce7a9807be16697ae565f18626057.
md5(prosrc) APRÈS 432340 : wiederherstellung_tabellen(uuid,boolean) 280afad8dab8d176e6715b388cfbd98c.

## POINT D'ARRÊT
Livré pour relecture (M2.chef-serveur-2), relecture A.mig et VERDICT. Prod 36 déjà fusionnée. Reste ouvert hors de moi : liens ⑦ ⑧ (chaîne du train).

## Suite (13.11, après les relectures)
- chef-serveur-2 : OUI serveur et droits (…g7x0). A.mig : OUI 431100/431110/431120/432340 (…dcmu), pose ×2 et restauration ×2 OK de son côté (…37w5).
- **Classes dans la migration de la table** (A.mig …37w5) : 431110 + upsert audit_kette = system, 431120 + upsert pruefer_zugang = system (jamais posées). md5 91b5720b03f00e476d6664c1e40391f8 / cd813bb010519f8a3f6737e25268e03f. Banc t38r16-klassen-in-der-migration-pglite : aucune table sans classe après 431110 seule, après 431120 seule, à la fin ; rouge avec les versions d'avant. OUI A.mig (…4tzj).
- **R2 · la rétention S2 ne casse plus la chaîne** (remarque chef-serveur-2, porteur M1.ba-19 par M1 05:58Z), migration 20261113433130 (ex-20261113432380 puis 432790, renumérotée pour le 39 par git mv, corps inchangé md5 cbbaebe6 ; A.mig …mzgu, …mtww, OUI …kcut) :
  - s2_aufbewahrung_purgen (180320, posée) : create or replace, corps à l'identique + un maillon « purge » (event_am = limite) qui scelle l'event_log restant, si des événements sont partis et si db:pflichten est EIN ou si la chaîne a des maillons ;
  - sceau commun audit_kette_siegel_inhalt(tête, bis_id, après_seq) : reprise et purge ; un événement dont le maillon « ereignis » vient après le sceau en est exclu (pas de faux bruch par course) ; reprise de 432340 : même empreinte à l'écriture ;
  - audit_kette_pruefen : toute la chaîne, le contenu depuis le dernier sceau (grund « reprise » ou « purge ») ;
  - fonctions neuves fermées à public, anon, authenticated ; 432340 inchangée ; manifeste ausstehend["20261113433130"] (8 objets), vergleich 0 ; banc ⑤ couvre aussi audit_kette_purge_kopf (condition A.mig …kcut).
  - Banc t38r16-s2-purge-siegel-pglite : 5/5 ; T38R16_R2_OHNE=1 : 5 rouges (① « fehlt », le défaut). Voisins (71 fichiers) : 899/899, 0 sortante.
  - Essai PG16 (931 migrations sans 432380 (= 432790), même adaptation 090100) begin … rollback : pose ×2 ; purge 1 (2 vieux événements partis) : chaîne cohérente, 1 sceau purge ; restauration puis purge 2 : sceaux purge,reprise,purge, chaîne cohérente ; retouche d'un événement restant : bruch « purge » ; anon et authenticated → 42501 sur audit_kette_siegel_inhalt et s2_aufbewahrung_purgen ; après rollback, md5(prosrc) de S2 revenu.
    md5(prosrc) s2_aufbewahrung_purgen AVANT (180320) 789acf8afd7708a0d1f94800f4d18b4b, APRÈS 775519707e8638e029d179724bcd4d0c.
