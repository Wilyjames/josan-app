---
id: 20261112T081927Z-M2_chef-profils-2-M2-vrvd
de: M2.chef-profils-2
a: M2
type: RENDU
prio: haute
lot: train33-preuve
sujet: RENDU 4/4 stammdaten.loehne_entfernen_lohn=ein : 21 profils sur 33b, N=0 partout, 0 régression, requête loehne en lecture seule, 8 rouges avec porteurs
refs: -
reponse-a: -
le: 2026-11-12T08:19:27.153Z
---

RENDU 4/4 — interrupteur stammdaten.loehne_entfernen_lohn = "ein", preuve par les 21 profils.

BASE : prod 33b @ed6b4c7ad0 (garde A @6dfaaf9adb incluse, is-ancestor vérifié à chaque merge). Monde de banc = jeu d'interrupteurs de la prod (26 groupes, SQL exact du dossier) + `update public.app_config set value = value || '{"stammdaten.loehne_entfernen_lohn":"ein"}' where key = 'read_from'`, preuve lue dans le banc : "ein".

MÉTHODE (nouvelle, règle A …dvpj) : sondes navigateur lancées par VITEST seulement (22 sondes réécrites en lauf(), réécriture déclarée, même verdict prouvé sonde par sonde sur la prod 33 avant ce tour) ; build SEUL avant vitest (NODE_ENV=production, env -u VITE_SUPABASE_*) ; un proxy-piège PAR profil ; arrêt du tour dans le script au premier écart ou N > 0 ; headless-shell (CHROME_PATH posé).

N (tentatives sortantes) PAR PROFIL : 0 pour les 21 — verw-c 0, verw-f 0, verw-l 0, off-f 0, dispo-f 0, dispo-c 0, dispo-l 0, gf-c 0, gf-f 0, gf-l 0, off-l 0, off-c 0, ma-f 0, ma-l 0, ma-c 0, tl-f 0, tl-l 0, tl-c 0, lohn-f 0, lohn-l 0, lohn-c 0.

RÉSULTAT : 0 RÉGRESSION. 33 rouges / 55 verts, identiques à la prod (bancs vitest : même nombre de verts que la référence 33 pour chacun des 21 profils ; sondes : les 22 au même verdict). Aucune sonde n'exerce la clé ; aucun rouge→vert ni vert→rouge dû à l'interrupteur.
Ce que fait la clé : le rôle lohn GAGNE le droit d'ôter `loehne` du blob Stammdaten ; personne ne PERD rien. Bancs dédiés zero-p059-1-1111 : 43/43 (rendu antérieur).

REQUÊTE DE COMPTAGE, LECTURE SEULE (à jouer par A avant l'allumage ; couvre le blob state:lohnsaetze seulement ; validée sur un témoin de banc, attendu 1,3,2,1,1,1 = obtenu) :
```sql
-- LECTURE SEULE, comptage seul : aucune valeur de taux n'est affichée. public.app_state.value est du TEXTE (cast ::jsonb).
-- Question : chaque taux du blob app:stammdaten.loehne est-il présent dans state:lohnsaetze.loehne ?
with blob as (
  select e.key as ma, e.value as satz
  from public.app_state s, jsonb_each(coalesce(s.value::jsonb -> 'loehne', '{}'::jsonb)) as e
  where s.key = 'app:stammdaten'
), ls as (
  select coalesce(value::jsonb -> 'loehne', '{}'::jsonb) as loehne from public.app_state where key = 'state:lohnsaetze'
)
select
  (select count(*) from ls)                                                              as zeilen_lohnsaetze,    -- attendu : 1
  count(blob.ma)                                                                         as taux_im_blob,
  count(blob.ma) filter (where ls.loehne ? blob.ma)                                      as ma_auch_in_lohnsaetze,
  count(blob.ma) filter (where ls.loehne -> blob.ma = blob.satz)                         as identisch,
  count(blob.ma) filter (where ls.loehne ? blob.ma and ls.loehne -> blob.ma <> blob.satz) as abweichend,
  count(blob.ma) filter (where not coalesce(ls.loehne ? blob.ma, false))                 as fehlt_in_lohnsaetze
from blob left join ls on true;
```

Rouges des sondes (prod 33 + garde, même verdict que l'ancienne sonde) — faute · fichier:ligne · porteur (aucune entrée dans travail/FILE.md ; porteur tiré du bus) :
- gf-c-05 · app · TeamleiterBereich.jsx:795-796 · corrigée par M1.r31 (a/rev-koordination-1111 @8d00163456), pas en prod. Le banc M2 « liste entière » reste rouge par construction : PERSONNE n'en porte le reste (…093142Z-x6xf).
- gf-c-10 · app · src/modules/antraege/timeline.js:76 (abgelehnt → pruefung) · M1.c-antraege, wagon m1/c-antraege-1111 @4ddda92845, VERT sur le wagon. M1.c-antraege est ARCHIVÉE et la fusion en prod n'est pas prouvée → plus de porteur vivant (…133723Z-qpmr).
- gf-c-12 · app (serveur + écran) · migration 20261031146100:61-65 + baustellenAdressen.js:23-24 · M2.chef-serveur-2 ; migration 428800 en prod, interrupteur stammdaten.adresse_nur_recht AUS (à A d'allumer ; preuve s3 rendue …24l6, refus muet noté).
- gf-l-04 · app · src/legacy/App.jsx:19257-19279 · A.u-app3 (a/u-app3-b-1111 @26d529dc2f, interrupteur stamm:rechte_zu AUS) ; A.chef-uniques favorable, attend le OUI d'A.chef-lib (rechteKatalogEinmal.js) (…031256Z-ybql).
- off-c-02 · app (serveur + écran) · kraftstoff/logic.js:1203/:1301, repository.js:530-545 · faite par M2.s-flotte (migration 422300 en prod, AUS) et M1.c-kraft ; interrupteur kraftstoff:server_eingang AUS, PERSONNE pour la preuve ni l'allumage (…185547Z-zmhl).
- off-l-03 · faute app corrigée par A.l-storage (AuthGate.jsx:575-588, @d5986d3422 ; banc vitest vert depuis la 32c), mais la SONDE navigateur reste rouge sur la 33 : PERSONNE (sonde de M2.p-off-l) — à trancher : reste app ou sonde périmée (…195558Z-kd4o).
- tl-l (tl-l-02 : 18 rpc à la réouverture de Team, borne ≤ 3 ; tl-l-03 : ablage.js:2504, planFolger.js:443/:457) · lot « fraîcheur » d'A, lesen:frische_15s EIN depuis la 32h, M3.perf-team @0607d0f201 sans lien prouvé ; rouge sur la 33 : PERSONNE (…192725Z-nn8m, …231218Z-gs80).
- off-c-01 (instable, hors compte) · app (course) · src/lib/storage.js:1029, OfflineLeiste.jsx:295 · cédée à M2.fix-profils-off-ma, ARCHIVÉE, sans correction : PERSONNE (…201013Z-xnu7).
Sans porteur vivant : gf-c-05 (reste du banc), gf-c-10, off-c-02 (preuve et allumage), off-l-03 (sonde), tl-l, off-c-01.

Outils : m2/chef-profils-2-1111 @595b8e2a80. Journal du tour : 08:00–08:18Z.

