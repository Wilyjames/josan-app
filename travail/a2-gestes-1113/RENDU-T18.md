RENDU a2-gestes · T18 Sicherung (choix C), pour le train 38. Branche m1/t18-sicherung-1113 @cb8000f4a5, depuis ee18deeb2c.

Contenu (3 commits, auteur M1.a2-gestes <m2@bus>) :
1. 4b132b3d3f : reprise de m2/t18-worker-1112 @2c794a57a5 en un commit squashé.
   - Les 5 commits d'auteur non neutre de a/t18-1112 n'y sont pas.
   - Fichiers : workers/sicherung/ (wrangler.toml, src/index.js, nacht.js, tabellen.js, package.json), scripts/sicherung/*, docs/sicherung/ (WORKER-EINRICHTUNG.md en 9 étapes, R2-EINRICHTUNG.md, WIEDERHERSTELLUNG.md, ZIELE.md), bancs src/__tests__/t18/.
   - Migrations 401800, 401810 et 401820 : identiques à l'octet (md5 696cbf22 / 33d42fe4 / 1b46223b), numéros d'A.mig. Rôle sicherung_robot minimal, REVOKE, banc anon → 42501.
   - manifest-abweichungen.json : union, la même résolution que s-wagons37b 9c05bca10b.
2. b06363bc44 : 02:17 Berlin en été comme en hiver. Deux crons, 00:17 et 01:17 UTC. La garde uhr.js passe seulement si Berlin = 02 h (03:17 le 29.03), une seule nuit par jour de Berlin (le 25.10 compris), avant toute connexion à la base. Nouveau banc t18-worker-uhr. Fiche § 6. 401800 n'est pas réécrite.
3. cb8000f4a5 : épingle cron de t18-worker-nacht ⑧ (OUI M1 07:27Z, bus 20261113T072712Z).

AUCUN secret, AUCUN déploiement. Le propriétaire suit docs/sicherung/WORKER-EINRICHTUNG.md au bureau.
Une copie archivée ne sort de la base qu'APRÈS vérification sur R2 (seule exception à « jamais de DELETE », DECISIONS.md).
s-wagons37b doit retirer T18 de son wagon 9c05bca10b (DEMANDE 20261113T074617Z). Son accusé n'est pas encore reçu.

Bancs, sous le piège v2, 0 tentative sortante partout :
- src/__tests__/t18 : 5 fichiers, 41/41 verts.
- 4 bis : lecteurs-complets ee18deeb2c..cb8000f4a5, 31 fichiers touchés, 1923 bancs sur 7581, md5 0395549917998a12346ce96be187338a.
  - Node : 1855 fichiers joués, 1848 verts, 7 rouges.
  - Navigateur : 68 bancs, pour nav37. Liste travail/a2-gestes-1113/t18-nav-cb8000f4a5.txt (md5 0269e6ed4a484c31c2e794f2b5f1d7ef).

| rouge | seul sur cb8000f4a5 | seul sur ee18deeb2c |
|---|---|---|
| audit-gesten-und-gardes | rouge | rouge (hérité) |
| audit-knopf-ohne-grund | rouge | rouge (hérité) |
| banc-ohne-prod/build-ohne-variablen | rouge | rouge (hérité) |
| lauf4/sceaux-morts-aucun-de-plus | rouge | rouge (hérité) |
| wortlaut-532-stammdaten-fiche-pglite | rouge | rouge (hérité) |
| lot-f-lesen-1111/dokumente-seit-pglite | VERT | vert (charge seulement) |
| m2-s-komm/lot4-dispo-gruppe-seit-pglite | VERT | vert (charge seulement) |
=> 0 rouge neuf.
