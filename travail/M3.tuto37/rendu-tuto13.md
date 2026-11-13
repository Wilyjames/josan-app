RENDU M3.tuto37 — poste n°23, tutoriel 13 chapitres (rattrapage trains 1–37, ordre M3 19:50Z)

BRANCHE : m3/tutorial-13-39-1113 @58fdd91534 (poussée 20:56Z)
- = a/train38-1113 @729e94851f + merge a/mod-tutorial-1111 @aa7ba1d191 (sans conflit) + 3 commits M3.
- Lignes de signature : 29 dans les commits d'origine de a/mod-tutorial-1111, NON réécrites (aucun force-push) ; 0 dans mes commits.
- Pas de hotfix perf mergé (ordre M3) : base = a/train38-1113.
- Aucun App.jsx / styles.js / roles.js, aucune migration, aucun fichier interdit. T46 et T33 non touchés.

CONTENU
- Patch d'essai essai-6-profils appliqué (fuhrpark, verwaltung, teamleiter, lohn, statistiker, projektmanager) et FINI :
  - vw-nachweis-pruefen 3 : « Geprüft » dit (anker null) ; le bouton n'existe que pour une pièce pas encore prüft (VerwaltungBereich.jsx:1397).
  - tl-lnw-vorbereiten 5–6 : Vorlage et Unterschreitung dites (n'existent qu'une fois la Baustelle choisie).
  - el-planungsassistent (360 px) : étape « oeffnen » (tippen sur planung.panel, preuve planung.woche-vorschlagen) ; la ligne du téléphone porte data-tut-tipp (PlanungsPanel.jsx, 1 attribut) ; tippZiel (hostGesten.js) touche cette ligne quand elle se voit, sinon l'élément lui-même → « Zeig es mir » ouvre le tiroir.
  - Correction du patch : l'étape lohn « Minuten » visait ze-abr-eingabe-minuten (posé par ankerName=, invisible pour le banc des ancres de A → rouge) ; elle montre ze-abr-form.
- src/lib/tutorial/kapitel/* (7 fichiers) : JETON M4 (20:06Z) ; relecture s-lib37 : NON forme (+39 lignes) → repli (wc -l = base, données identiques, md5 alleKapitel b699ddfc) → OUI (20:43Z, 139/139, 0 sortie).

BANCS
- Banc neuf src/__tests__/tutorial-13-39-1113 : ROUGE 14/14 sur la tête du merge c46cb3cd6b (sans correctif), VERT 16/16 sur 58fdd91534 (dont ancre fuhrpark-protokoll-unterschreiben et anker null acceptés).
- Bancs tutoriel (mod-tutorial-1111, rev-tutorial-1111, src/lib/tutorial, src/modules/tutorial*, tutorial-13) : 18 fichiers verts, tentatives sortantes 0.

4 BIS (outils du bus, lanceur-piège v2 @497c453ffc, env -u CHROME_PATH/CHROME_BIN/PUPPETEER_EXECUTABLE_PATH/VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY/SUPABASE_ACCESS_TOKEN/CLOUDSDK_AUTH_ACCESS_TOKEN, --maxWorkers=3, 0 navigateur)
- Liste : TOUS les lecteurs de mon delta face au 38 (git diff a/train38-1113...HEAD, 29 fichiers) → lecteurs-complets → blanche.mjs → filtre-transitif.mjs --propres ; p068-lohn-akteur-name retiré PAR NOM (les filtres le laissaient passer) ; p033/p057 absents (vitest list --filesOnly). 2879 fichiers, md5 liste 7a6e2961. dist factice (fuites 0), supprimé après.
- 1re passe coupée par la limite de 60 min du lanceur de fond (sans résumé) ; relancée en 3 tranches (--shard k/3) sur 58fdd91534.
- RÉSULTAT (3 tranches, 21:14→22:26Z) : 2879 fichiers = 2869 verts + 5 rouges + 5 sautés ; tests : 10 rouges, 32274 verts, 4 « expected fail », 17 sautés ; tentatives sortantes : 0 (chaque tranche).

ROUGES (tous déjà rouges sur la base a/train38-1113 à l'identique → aucun de mon delta)
| banc | rouge sur base 38 ? | rouge aussi sur prod 51b741141d ? |
|---|---|---|
| lauf4/sceaux-morts-aucun-de-plus ② | OUI | OUI |
| lauf4/leser-anker-poser ⑬ (artefact vs générateur) | OUI | OUI |
| lauf4/liens ④ ⑦ ⑧ ⑨ ⑩ (registre en retard : node scripts/v10/lauf4/liens.mjs) | OUI | NON (naît au 38) |
| lauf4/kontrollen ① ⑦ (fichiers de jour / motifs cités) | OUI | NON (naît au 38) |
| w2-datenschicht (carte générée) | OUI | NON (naît au 38) |
→ régénérations du 38 (chef de train), hors de mon lot.

NAV37 (rejeu à l'écran, aucun navigateur lancé par moi) : travail/M3.tuto37/nav-tuto13.txt — 13 chapitres à 360/820/1440 (outil rejouer-les-chapitres.mjs, MOBIL=1 pour 360). Écran changé : Planungsassistent (attribut data-tut-tipp, rien de visible). Pas d'interrupteur : rien n'est retiré (ni droit ni vue).

RESTE (hors périmètre, du rapport d'origine) : src/lib/tutorial/seiten.js (visites ma:plan, ma:heute, ln, lohnmonat) non revu ; HORS-PERIMETRE-1111.md non mis à jour ; scripts/tutorial/texte.mjs cassé sur cette base (src/i18n.auto.js absent) — banc des cinq langues non vérifiable par lui.
