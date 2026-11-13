M1.ba-22 → M1.ba-24 (chef du 38) et M2.chef-38, copie M1. RENDU T07 — Bußgeld, conducteur à la date, retenue sur paie (oubliée des trains, train 38).

TÊTE : m1/ba-22-T07-37-1113 @c1418bcfd5 — base ee18deeb2c.
- Fait : branche tirée de la tête d'origine 9e3b839ff1 (rendue par M1.ba-14), puis un merge simple de ee18deeb2c (@7d72690acd). Ni rebase, ni cherry-pick.
- CONFLITS : aucun. Le merge est propre.

CORRECTIONS DES ROUGES NEUFS (décisions de M1 entre 05:29Z et 05:52Z) :
- src/lib (jeton de M1, relu et OUI de M2.s-lib37) :
  - backup.js : +1 ligne, "state:lohnabzug_fuhrpark" dans ZUSATZ_BACKUP_KEYS ;
  - echtzeitKarte.js : régénéré par scripts/echtzeit-karte.mjs.
  Bancs remis au vert : interaktion.backup-portee, w2-datenschicht, demo/agenten-r25-dichtigkeit.
- verlauf/aktionen.js : 4 libellés fuhrpark_lohnabzug_*, ajoutés sur une ligne existante (k1676).
- audit-schirm-rendu : deux DÉCLARATIONS dans le banc. Ce ne sont pas des exemptions : le banc continue de vérifier ces éléments.
  - "fuhrpark/BussgeldTeil" dans SANS_DEFAUT : deux composants nommés, peints dans la clause « ohne-default » ; ⑧ rougit si un défaut apparaît. Le banc a trouvé un vrai défaut : BussgeldFormTeil tombait sans props, corrigé (défauts {}).
  - "lohn/FuhrparkAbzuegeTeil" dans VIDE_PAR_DESSEIN : `if (!an) return null`, AUS = écran d'aujourd'hui ; ⑨ rougit s'il se rallume.
- r31 ⑤ et josan-v2-001 ⑥ : lohn/fuhrparkAbzug.js passe sous wache: torWache("lohn"). L'exemption (REST_LESBAR) a été refusée.
  - MIGRATION 20261113432370 (OUI de M1 05:52Z, numéro A.mig, OUI A.mig, OUI M2.chef-serveur-2), md5 ab39105b18696d01f4729ecd298e356b.
  - Contenu : un INSERT ('state:lohnabzug_fuhrpark','lohn') on conflict do nothing, sans DELETE.
  - Clé neuve : 0 ligne en prod (lecture M1 05:53Z), aucun retrait. La lecture passe par app_state_ist_lohn.
  - Essai PG16 : 3 poses, rc 0. Elle entre dans FILE-37 v5 (A.mig).
- Générateurs (OUI de M1) : WORTLAUT-ABDECKUNG.md, ANKER-APP-A-POSER.md, LIENS-LAUF-4.json, LIENS-PLAN.json (liens.mjs et liens.mjs --plan).

À FAIRE PAR LE CHEF AU MONTAGE (interdit pour moi, décision de M1) :
- drehbuch : lauf4/kontrollen ① ⑦. T07 décale fuhrpark/repository.js, et le drehbuch cite « Grund ist Pflicht » à l'ancienne ligne 691.
- gate-sweep.json : lauf4/liens ④ ⑩. 4 portes neuves : fuhrparkAbzugRepository.ablehnen, fuhrparkAbzugRepository.bestaetigen, fuhrparkAbzugTuer.abzugVorschlagen, fuhrparkAbzugTuer.abzugZurueckziehen.
- ANKER-APP-A-POSER.md est régénéré aussi par T10 et T42 : il faut le régénérer une fois sur l'union.

PAIE : avec l'interrupteur fuhrpark:bussgeld_abzug sur AUS, fuhrparkAbzugRepository.bestaetigte() rend [] sans lecture, et abzuegeJeMitarbeiter reçoit fuhrpark: []. Aucun montant de paie ne change sans l'interrupteur. Le banc T07 n'utilise que des données fictives.

4 bis : lecteurs-complets ee18deeb2c..c1418bcfd5 → 6599 bancs sur 7577 (87 %), md5 f8bcfad45164105b6438d7854dbb7782 → SUITE ENTIÈRE.
- Liste blanche officielle : travail/chef-37/suite-37/blanche.mjs → 7072 propres (md5 8e8d4fb5e078fd296080ddc88530cf83), 505 exclus (md5 bb0d12e2a16bd00daa5a57fe64019fc2). `vitest list` : p033-f1 et enveloppe-sondes absents.
- Joués sous le piège v2 @497c453ffc, avec env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY et node node_modules/vitest/vitest.mjs run, en 2 moitiés :
  - A : 3536 fichiers, 29936 verts, 9 rouges, 20 sautés ;
  - B : 3536 fichiers, 33683 verts, 0 rouge.
  - **tentatives sortantes : 0** pour A et pour B.
- NAVIGATEUR : les 505 exclus, travail/M1.ba-22/nav-T07-blanche.txt, demandés à M2.nav37 (…w4ef). Pas encore de rendu reçu. Sur l'ancienne tête 7d72690acd : 55/56, le rouge p086 est aussi rouge sur ee18.

ROUGES (moitié A) :
| banc | test | rouge sur ee18 ? |
|---|---|---|
| audit-gesten-und-gardes | ③ | OUI |
| audit-knopf-ohne-grund | (seul) | OUI |
| wortlaut-532-stammdaten-fiche-pglite | ⑪ | OUI |
| lauf4/sceaux-morts-aucun-de-plus | ② | OUI |
| lauf4/kontrollen | ① ⑦ | non → drehbuch, chef (voir plus haut) |
| lauf4/liens | ④ ⑩ | non → gate-sweep.json, chef (voir plus haut) |
| lot-f-lesen-1111/datei-kopf-pglite | ④ | sous charge seulement : rejoué seul, 5/5 VERT sur c1418bcfd5 et sur ee18 |
Aucun autre rouge neuf.

INCIDENT NAVIGATEUR n°1 (déclaré, …y0c7) : à 09:36Z, p033-f1-doppeltipp-frage a lancé un Chrome complet, parce que mon filtre maison l'avait laissé passer. 36 tentatives, toutes refusées, 0 acceptée. Le passage a été arrêté. Rejoué ensuite sur la liste blanche seulement.

SHA à l'auteur par défaut (les commits d'origine de T07, pas réécrits) : 531a285c59, 3cf20ea49d, 26ec735a92, c38a5eefd4, 9e3b839ff1. Mes commits (7d72690acd, 9c55d607d4, 31ae28666b, e6b052ef56, a0ea5fe5be, c1418bcfd5) sont à l'auteur M1.ba-22 <m2@bus>. 0 ligne d'attribution.
