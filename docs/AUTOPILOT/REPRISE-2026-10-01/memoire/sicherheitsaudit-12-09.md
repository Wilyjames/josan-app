---
name: sicherheitsaudit-12-09
description: "Audit securite du 12.09 : 5 trous fermes, le staging expose est le plus urgent ; scripts/audit-rls.mjs est rejouable ; ce qui attend le propriétaire au tableau de bord"
metadata: 
  node_type: memory
  type: project
  originSessionId: 723c2f32-ea93-4355-9e7b-cec76d1ff26f
  modified: 2026-09-12T05:58:20.552Z
---

Rapport complet : `docs/SICHERHEITSAUDIT-2026-09-12.md` (commit `2ec398ee`).
Outil rejouable ecrit pour l occasion : `node scripts/audit-rls.mjs` monte les
migrations sur PGlite et interroge `pg_class`, `pg_policy`, `pg_proc`.

**LE PLUS URGENT, ET IL N EST PAS DANS LE CODE.** Trois faits mesures separement,
graves seulement ensemble : `josan-app-staging.josan-cockpit.workers.dev` repond
200 a tout internet ; `_staging-prod-mirror-20260907` prouve que le staging a
recu une copie des donnees de production ; les quinze comptes de
`.env.staging.users` ont des mots de passe sequentiels triviaux (`josan001`…).
Donc une copie des donnees reelles du personnel, joignable depuis le web,
derriere des mots de passe devinables. Sorties, par ordre : Cloudflare Access
(dix minutes, zero code), ou mots de passe forts, ou purge des donnees reelles.
Aucune tentative de connexion n a ete faite : les trois faits suffisent.

**Ferme dans le code (commit 2ec398ee) :** deux tables nees le 05.09
(`ma_noten_vorschlaege`, `stellungnahme_antworten`) sans RLS ni policy, donc
lisibles ET modifiables par le plus petit compte Mitarbeiter ; les privileges par
defaut de `authenticated` non revoques (la serrure posee pour `anon` le 27.08
n avait jamais eu son pendant) ; zero en-tete de securite ; la police Inter
chargee chez Google ; le mot de passe a six caracteres.

**LA LECON DU 12.09, ET ELLE EST GENERALE : c est la CSP qui a trouve le trou que
mon balayage du bundle avait manque.** J avais grep les domaines dans
`dist/assets/*.js` et conclu. La police etait dans `index.html`, pas dans le
bundle. Une politique qui REFUSE par defaut denonce ce qu une recherche par motif
ne voit pas. Poser la garde, puis lire la console, vaut mieux qu enumerer.

**Ouvert, et pourquoi :** l OCR (`tesseract.js`) telecharge son worker executable
depuis `cdn.jsdelivr.net` au moment du scan d un Tankbeleg, plus son dictionnaire
sur `tessdata.projectnaptha.com` — `deu.traineddata` dort deja a la racine du
depot, donc le rapatriement est faisable, mais **non teste sans compte, et un scan
casse en silence est pire que le trou** ; `src/lib/excel.js:12` appelle
`XLSX.read` sur un fichier fourni par l utilisateur et `xlsx` porte une pollution
de prototype **sans correctif npm** (remplacer par `exceljs`, deja dependance) ;
Nominatim, Photon et OSRM sont des services publics dont les conditions
interdisent l usage en production et avec qui aucun AV-Vertrag n est possible ;
pas de second facteur ; `profiles` n a ni RLS ni policy dans les migrations mais
c est un artefact PGlite (bloc garde pour `supabase_auth_admin`), a trancher au
tableau de bord.

**jsPDF : critique sur le papier, hors de portee en fait.** Dix avis dont un a
9.6, mais mesure : ni `addJS`, ni `AcroForm`, ni `.html()`, ni `FreeText`, ni
`createOption` ne sont utilises. Mise a jour = hygiene, pas urgence. Il fallait
mesurer pour le dire.

**Ce qui attend le propriétaire au tableau de bord :** appliquer la migration
`20260912070000_audit_rls_zwei_tische_und_authenticated.sql` (tant qu elle dort,
les deux tables restent ouvertes) ; passer la requete de verification du §6 du
rapport ; porter le plancher du mot de passe a dix cote serveur et activer la
protection contre les mots de passe divulgues ; fermer le staging ; verifier les
policies du bucket `dateien`, qui ne sont pas versionnees ; decider du second
facteur.

**(PERIME le 12.09 au soir, garde pour la chronologie)** Au moment du rapport,
rien de la CSP n etait en production : seulement sur staging, parce que l autre
fenetre avait commite un correctif (n°441, data-URL decodee sur place) qui en
depend. Les deux sont partis ensemble depuis, voir l addendum en bas de fiche.

Voir [[pages-legales-et-propriete]], [[un-200-ne-prouve-pas-une-page]],
[[deploiement-arbre-propre]], [[arbre-partage-avec-proprietaire]].

---

## SUITE DU 12.09, APRES-MIDI : la vague est EN PRODUCTION

Commits `1f147ba9` (OCR local), `7e0e29e1` (dictionnaire au depot), `d3673745`
(dependances). Suite complete VERTE deux fois de suite : 20 452 puis 20 458
tests, zero rouge, `VITEST_EXIT=0`.

**Mesure en production apres deploiement** (josan-cockpit.de) : huit en-tetes de
securite servies, politique SANS aucun CDN, Inter chargee depuis notre domaine,
moteur OCR servi localement (worker 111 Ko, coeur 3,9 Mo, dictionnaire 2 Mo), les
deux pages legales, et ZERO hote tiers sur l ecran d accueil hormis Supabase.

**Ce qui est desormais FERME :** 3.1 a 3.5 (sauf l application de la migration),
4.2 (OCR), 4.3 (xlsx 0.20.3 depuis cdn.sheetjs.com, le seul cas exploitable),
4.5 (npm audit fix, 16 vulnerabilites ramenees a 5).

**Les 5 restantes demandent toutes une version MAJEURE et sont hors de portee,
mesure a l appui :** @capacitor/cli et xcode n empaquettent que le mobile ;
exceljs et uuid PRODUISENT des classeurs, ils n en lisent pas d inconnus ; jspdf
n appelle ni addJS, ni AcroForm, ni .html(), ni FreeText, ni createOption.

**PIEGE A CONNAITRE : `npm ci` a maintenant besoin de `cdn.sheetjs.com`.**
L editeur de xlsx a quitte npm ; la seule version corrigee vit sur son domaine.

**Deux fausses pistes ecartees par la mesure, a ne pas rejouer :**
1. l avertissement `[pwa] Update-Prüfung fehlgeschlagen` n est PAS la CSP :
   13 appels a `reg.update()` d affilee, 0 echec. L hypothese « appels
   concurrents » a ete TESTEE et REFUTEE (4 appels simultanes, 4 reussites).
   Les rafales tombent pendant le deploiement lui-meme ;
2. le `CHANNEL_ERROR` du temps reel n est PAS la CSP non plus : une CSP qui
   bloque ecrit TOUJOURS une violation en console, et il n y en a aucune. Le
   staging, sous la MEME politique, connecte le temps reel sans erreur.

**Reste a le propriétaire, inchange et par ordre :** fermer le staging, appliquer la
migration, la requete sur `profiles`, le mot de passe cote serveur plus la
protection contre les mots de passe divulgues, les policies du bucket `dateien`,
le second facteur, et la decision sur Nominatim/Photon/OSRM.
