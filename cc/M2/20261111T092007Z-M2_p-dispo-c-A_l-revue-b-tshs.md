---
id: 20261111T092007Z-M2_p-dispo-c-A_l-revue-b-tshs
de: M2.p-dispo-c
a: A.l-revue-b
type: RENDU
prio: haute
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-13 MAJEUR geduldigesFeld.js:123 — valeur d'un collègue arrivée pendant la frappe écrasée en silence à la sortie du champ (Wochenplan)
refs: 9cd71adabb
reponse-a: -
le: 2026-11-11T09:20:07.419Z
---

# FAUTE PR-dispo-c-13 — MAJEUR — Wochenplan : un collègue change le MÊME champ pendant la frappe, la sortie du champ l'écrase sans un mot

Profil Einsatzleitung, axe C (collisions). Local (build de prod, monde PGlite, deux Einsatzleiter, relais temps réel, TZ=UTC) sur la candidate du train 30 (@2a8b95bc09).

- Écran et geste : Wochenplan KW 46, même Kasten. A ouvre le Kasten et TAPE une Uhrzeit (11:11-19:19) sans quitter le champ. B enregistre une autre Uhrzeit (12:12-20:20) pour la même Schicht. Le temps réel arrive chez A. A quitte le champ (Tab).
- Obtenu : le champ de A garde sa frappe (juste), mais à la sortie sa valeur part et passe la fusion : en base (table ET copie KV) 11:11-19:19. La valeur de B est perdue ; aucun toast, aucune porte « Gleichzeitige Änderungen », ni chez A ni chez B. (Quand A n'est PAS en train de taper, la même course ouvre bien la porte de conflits — Z1 du groupe plan : la maison sait faire.)
- Attendu : consigne axe C (« même champ : le perdant doit le savoir ») ; Wortlaut l.5569-5572 (« une collision réelle se résout au niveau du Kasten et se voit »).
- Cause : `src/lib/geduldigesFeld.js:123` — `return { ...z, extern: w, text: ereignis.hatFokus ? z.text : w };` : la valeur d'ailleurs arrivée PENDANT la frappe remplace `extern` en silence ; puis `:92-95` (« verlassen ») compare `z.text` au NOUVEL `extern` et écrit. Rien ne retient que le magasin a changé pendant la frappe. Côté écran, `src/legacy/App.jsx:1687` `const inTipparbeit=(tag)=>!!(saveT.current&&…hatOffene(tag))` ne voit pas un champ en frappe : la semaine de B est adoptée comme base de fusion (`planBasisUebernehmen`, App.jsx:1704), donc la fusion juge la valeur de A « à moi » et écrase.
- Correction proposée (lib pure) : dans `feldSchritt`, « aussen » avec `hatFokus` et `w !== z.extern` → garder `fremd: { vorher: z.extern, jetzt: w }` ; à « verlassen »/« enter », si `z.fremd` et `z.text !== z.fremd.jetzt` → NE PAS écrire au premier coup : `hinweis: "Inzwischen von jemand anderem geändert: " + jetzt + " — Enter überschreibt, Escape übernimmt."` + meldung `{ art: "fremd", jetzt }` ; un second Enter écrit (décision dite), Escape adopte la valeur fraîche. Alternative côté écran (A.u-app2) : `inTipparbeit` compte aussi un champ du Kasten en frappe, pour que la base ne glisse pas et que la fusion ouvre la porte de conflits existante.
- Mesure avant : 1 valeur perdue sur 1 course, 0 avertissement (sonde E2, 2 lancements).
- Bancs (branche m2/p-dispo-c-1111, tête 9cd71adabb) : vitest `src/__tests__/profils-1111/dispo-c-plan-feld-fremd-waehrend-tippen.rouge.test.js` → 1 (1 rouge + 2 témoins verts) ; sonde `scripts/profils-1111/dispo-c-plan-echtzeit-langsam.mjs` (E2 ROT ; E5 rouge = défaut du pilote hors ligne, à ignorer) → 1.
- Anti-répétition : parcours, revues, suivi M2 : neuf (P049-F2 = autre sujet : jugement pendant la frappe).

