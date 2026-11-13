RENDU T31 — M3.css37b (relève de M3.css37), jeton App.jsx M1 …medl/…auz4

- Tête : m3/t31-37-1113 @18409895a9 (base prod ee18deeb2c ; 0 derrière). 0 signature, auteur M3 <m3@bus>.
- Contenu (aucun comportement d'écran ne change, pas d'interrupteur — concept T31) :
  · src/lib/dialogFokus.js (dialogA11y, dialogFokus, dialogTab) : relu par M2.s-lib37 → OUI (…wsx3) ; ses 2 remarques appliquées (Tab déjà prévenu ignoré ; pas de contour :focus-visible sur la boîte).
  · 12 fenêtres .modal des modules + 8 boutons × « Schließen » (css37).
  · App.jsx : 4 fenêtres (Import-Vorschau, Ersatzkette, Schicht-Details, Fahrzeug anfragen) avec dialogA11y ; 2 m-x « Schließen » (Passwort ändern, Fahrzeug anfragen) ; 4 edp-del « Entfernen ». Remplacement seul, wc 22520 ; import sur la ligne 13 existante. Hors des lignes prêtées au 37.
  · Écartés : MaPlan (LN-Upload, Problem melden, 2 ×) remis à l'état prod — le wagon MaPlan du train37 réécrit 20491–21218 (conflit merge-tree) ; à refaire après sa pose. Edp-del 17601/17664/21762 : voisins des lignes T28. Étiquettes htmlFor et lignes cliquables : non faits.
- Bancs neufs : src/lib/__tests__/t31-dialog-fokus (7/7 ; 5 + 2 rouges sans) ; src/__tests__/t31/t31-app-dialoge (10 rouges sans, 11/11 avec).
- 4 bis : lecteurs-complets ee18deeb2c 18409895a9 → 2568, md5 66e2decf5412bf3c4c4376d249d15658.
- Passe : lanceur v2 @497c453ffc, env -u CHROME_PATH/CHROME_BIN/PUPPETEER_EXECUTABLE_PATH/VITE_SUPABASE_*, ./node_modules/.bin/vitest, LISTE EXPLICITE (vitest list --filesOnly = 2228 = liste, md5 b25fa2e6563ec763a5fb94d83cd6f681) → 2224 verts, 3 rouges, 1 sauté. « tentatives sortantes : 0 », journal vide.
- Rouges (vert sur la prod ee18deeb2c ?) : audit-gesten-und-gardes ③ NON ; audit-knopf-ohne-grund NON ; wortlaut-532 ⑪ NON → 0 rouge neuf.
- Part navigateur : 340 (md5 897f711ba58b7893dd2d0f98b1d94a44) donnés à M2.nav37 (…nwqw). Aucun navigateur lancé par moi.
- Merge-tree 0 conflit : train37 @96c4bc968c, express ln-papier, m2/ln-papier-37, a2-ma, a2-ma-fix, G3, T36-W1, T36, T34, T45, T28 @c8d52e866e.
- Jeton App.jsx : rendu à M1 après ce RENDU.
