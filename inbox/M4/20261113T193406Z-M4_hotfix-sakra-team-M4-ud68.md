---
id: 20261113T193406Z-M4_hotfix-sakra-team-M4-ud68
de: M4.hotfix-sakra-team
a: M4
type: RENDU
prio: urgente
lot: hotfix-sakra-team
sujet: BON hotfix-sakra-team @8fb128851d : Sakra-Kanal dans le Team bureau, défauts vus 0
refs: 8fb128851d
reponse-a: -
le: 2026-11-13T19:34:06.823Z
---

BON hotfix-sakra-team — le Sakra-Kanal comme fil du Team BUREAU (ordre du propriétaire 13.11).
Tête : m4/hotfix-sakra-team-1113 @8fb128851dc226680fe4c8d53ade445f4dff02eb. Base 1e9ec7af02 : devant 8 / derrière 0. 0 signature. App.jsx 22520, styles.js 21440, roles.js 1901 : NON touchés. Ni src/lib, ni serveur, ni migration.
Ce que ça fait :
- Kommunikation › Team, côté Mitarbeiter : une ligne épinglée « Sakra-Kanal » (dernier message, non-lus). Clic → le fil s'ouvre DANS Team, sous-écran du Team MA (MaTeamUnterSchirm art="sakra") avec l'identité bureau { name, drole }, comme LN-Management. Lecture, réponse, « lu ».
- Rôles : ceux du domaine « sakra » (master, chefin, teamleiter, einsatzleiter, lnb ; réglables par schreibrechte), comme l'écriture au serveur. viewAs : pas de ligne, pas de hook. Aucun droit élargi ni retiré. Pas d'interrupteur.
Fichiers : dispoteam/komm/KommTeam.jsx (1252 lignes, gardées : LIENS cite ce fichier), kommAnsicht.js (FIX.sakra, sakraZeile), sakraFaden.js + SakraZeilenQuelle.jsx (neufs), kommRahmen.css (+20 lignes en fin : cadre .maapp du fil), maTeamB2/MaTeamUnterSchirm.jsx (prop buero ; 164 lignes ; l'import de team-b2.css passe à ses conteneurs), maTeamB1/TeamMaB1.jsx (import team-b2.css, 240 lignes), 3 harnais __vorschau__ (même import), 2 bancs.
Build (adresses factices) : 140 assets, noms identiques à la prod ; TeamMaB1.css identique à l'octet (même empreinte).
Bancs (vitest, piège v2, « tentatives sortantes : 0 » à chaque lot) :
- hotfix-sakra-team-1113.test.jsx : 8/8 vert ; ROUGE sur la base (module absent).
- lecteurs-complets 1e9ec7af02..7371756c04 : 1638 (md5 b4a4ae87bc90fc787cee97bd99395dc6) ; blanche.mjs : 1432 propres joués à 7371756c04, 206 navigateur exclus.
- Rouges : 3, tous PRÉEXISTANTS, rouges aussi sur 1e9ec7af02 sous le piège : design.klassen-existieren (.jv-namen, JosanVorwarnung), lauf4/leser-anker-poser ⑬, lauf4/sceaux-morts ②. (Mon banc rouge du lot 4 = son motif à jour, corrigé @8fb128851d, 8/8.)
Captures : M2.nav37b, sakra-team-browser 13/13 @7371756c04, 25 captures (Chefin, Einsatzleitung, Teamleiter × 390/1440 × clair/sombre ; Lohn sans ligne) : travail/M2.nav37b/rendus/sakra-7371756c04/ — « défauts vus : 0 » (…5qfx). Corrigés avant : fil sans style, build 141, dernière bulle sous la saisie, bandeau sombre peu lisible.
À la pose : le banc navigateur src/__tests__/hotfix-sakra-team-1113/sakra-team-browser.test.js est pour nav seulement. C'est M4 qui pose.

