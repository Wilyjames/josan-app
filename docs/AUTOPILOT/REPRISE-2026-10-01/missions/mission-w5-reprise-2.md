# Mission W5 — REPRISE (deuxième) : l'intégration de la planification dans App.jsx, clauses 241 à 262

Tu reprends le travail de W5 EXACTEMENT où il s'est arrêté (coupé par le plafond le 30.09 vers 13h10). Sa branche : `worktree-wf_e8c88ec3-897-1`, tête `cff22542` (« WIP W5 … à reprendre, pas à refaire ») au-dessus de `dd793f21` (« Cinq Nachträge de W5 : la marque du Kasten survit, le Nachweis trouve sa Sakra, le nom du Kunde nomme son gabarit, le PDF se voit, le voile … ») et `7748d96a` (254, 255, 257, 258, le voile). Lis d'abord `git log --stat 50888d3c..cff22542` et le diff de ces commits : c'est ce qui est FAIT. Ne refais rien.

## Première chose : te mettre sur la tête d'aujourd'hui

Fusionne `v2-socle` (e21fc26c) dans ta branche AVANT tout : `git merge v2-socle`. Conflits attendus et leur règle :
- src/lib/kunden.js et src/lib/__tests__/u5-*.test.js, src/modules/ln/__tests__/u5-*.test.js : la clause 257 est DÉJÀ posée dans v2-socle (51a8b0ed : `lnwTypAusName`, `lnwTypFuerKunde`, `kundeEntscheidung` réécrite, KundenStammdaten à trois gabarits, banc wortlaut-257-lnw-typ-aus-dem-kunden). Garde la version de v2-socle ; ce que TON 257 apportait en plus (câblage dans LnwVorbereitung, autre chose), reporte-le par-dessus en le nommant.
- src/modules/phasec/PhaseCSchirme.jsx (import de geraet.js en tête) : union — la ligne `import { pdfTeilen, pdfHerunterladen, pdfAnsehen, linkOeffnen } from "../../lib/dokument/geraet.js";` puis les imports de la signature (darfZoneUnterschreiben, akteurPerson/verlaufAkteur). La signature (Wortlaut 260) est câblée dans les hôtes de la Dispo par la fenêtre voisine (65f81646) et le nom complet du signataire (`unterzeichner`) par l'intégrateur (e21fc26c) : NE LA REFAIS PAS.
- src/i18n.auto.js, src/styles.js : union (les deux côtés) ; puis `node C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/33aff0b5-b813-476f-ac3e-8f088232a30f/scratchpad/i18n-doppel.mjs` retire les clés posées deux fois, et src/styles.js doit se parser (postcss) : une union peut couper l'ouverture d'un commentaire `/* ===== ANKER-… */` (vu deux fois aujourd'hui).
- src/diagnose/gate-sweep.json, src/diagnose/schirme-nach-abbildung.json : prends v2-socle, puis régénère (`npx vitest run src/__tests__/gate-sweep`, `node scripts/v10/register-schirme-p5.mjs`).
Commit de fusion, puis continue.

## Ce qui reste de la mission W5 (mission d'origine : C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/01c956d1-0088-4f08-af1f-26fe8de825a9/scratchpad/phase-w-missions.md, section W5 et ses NACHTRÄGE ; lis-la en entier)

Vérifie chaque point contre ta branche fusionnée et fais ce qui manque :
1. 241 : la cloche de la Schicht ne va qu'aux personnes « abgerechnet als » (242 : vide = wie gemeldet) ; plusieurs planificateurs en même temps sans collision (storage.js versions/CAS, n°428) ; taper un nom propose des noms et ne crie jamais (249, W6 est fusionné : les dix-sept champs attendent la fin du mot) ; la Planungsassistenz explique et propose selon le style de l'Einsatzleiter (W2, 250 (6) : la maison d'abord).
2. 245 : les noms de tous les gabarits (LNW, Checkliste, Kontrolle) viennent de « abgerechnet als ».
3. 250 (3) : la Nr. interne FWD est un texte libre saisi pendant la planification ; 250 (4) : BED = Bediener → 400 ATWS B (dispoImport.js, dc4322a2, déjà là) ; 250 (5) : le bouton Kontrolle pour tout le monde.
4. 251 : « In der App senden » pour tous les profils (déjà dans roles.js « dokument-senden ») — vérifie que les hôtes le passent.
5. 254/255/256, 257/258 : posés par tes commits — vérifie sur la tête fusionnée qu'ils tiennent (258 : `onAnsehen` de DokumentAnsicht câblé dans les hôtes ; 257 : LnwVorbereitung et NachweisPanel lisent `lnwTypFuerKunde`/`kundeEntscheidung` de v2-socle).
6. 262 : le statut du matériel par jour est posé dans NachweisPanel et ressort dans le LN (v2-socle 50888d3c) — rien à refaire, vérifie seulement que ton App.jsx ne l'écrase pas.
7. 259/372 (W7, fusionné dans v2-socle) : la CELLULE du plan propose d'abord les noms qualifiés pour la fonction de la ligne, les autres visibles mais marqués, aucun retiré : appelle `namenVorschlaege(sd, text, { funktion })` de src/modules/einsatzsteuerung/namen.js (W3/W7) depuis la cellule d'App.jsx, à la place de la proposition actuelle. C'est ta région (la planification), pas celle de I2.
8. Les hôtes de la SIGNATURE (260) et l'hôte Mitarbeiter (Sakra-Mappe, mission M1) ne sont PAS à toi : ne touche ni au bloc `unterzeichner`/`unterschriftFuer` de PhaseCSchirme ni à SakraMappe/MaDokument.
9. Les bancs de source qui épinglent App.jsx (S01, n423, rezepte-dokumentation ⑫, u5 ⑥, p2.phasec-anker, les cinq bancs de l'Einsatzsteuerung que ton WIP a modifiés) : verts, étendus jamais affaiblis ; i18n ×5 ; S38 ; Gate Sweep `--rot` à zéro ; `npx eslint` ; `npx vite build`. RAM courte : bancs ciblés, pas la suite complète.

RAPPORT (retour structuré) : branche, sha, fichiers, bancs, api (chaque ligne d'App.jsx changée), offen, resume. Commits fréquents ; si une limite approche, « WIP … à reprendre, pas à refaire ». Jamais `git push`. Aucune donnée personnelle. `x || {}` interdit, `null ≠ []`. Deux autres intégrateurs (I1 : Lohn/Zeiterfassung/Koordination ; I2 : LN/Material/Verwaltung) éditent App.jsx en même temps dans leurs régions : reste dans la planification et n'y reformate rien.
