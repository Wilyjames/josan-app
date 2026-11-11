# RAPPORT a/parcours-040-1111 — WIP, arrêt sur ordre

Où je m'arrête : 6 fautes trouvées, bancs rouges et rapport poussés. Prochaine étape : minuit / fin de mois, deux onglets, CSV du Verlauf.

# PARCOURS 040 — Disposition · Recherche, navigation, profil, réglages, hors ligne, Papierkorb, Verlauf (11.11.2026) — WIP (arrêt sur ordre)

Branche `a/parcours-040-1111`. Fichiers neufs seulement. Local : build de prod, monde de banc PGlite + PgRest, réseau coupé hors 127.0.0.1. Comptes inventés : Disposition double profil (Einsatzleitung + Teamleiter), Disposition sans profil, comptes du monde (fuhrpark, unterkunft, kraftstoff, statistiker, fahrgemeinschaft, material, projektmanager).

| id | gravité | écran et geste | obtenu → attendu | cause | correction | domaine | banc |
|---|---|---|---|---|---|---|---|
| P040-01 | MAJEUR | ☆ Fahrzeugliste en Einsatzleitung → Profil wechseln → Teamleiter | menu FAVORITEN et loupe (Favoriten, Zuletzt) montrent « Fahrzeugliste » ; tap → refus + ligne « Zugriff verweigert » au Verlauf → caché pour ce profil, jamais effacé | listes par compte (`geraete-konto.js:234`), rendues sans `allow` (`App.jsx:5282, 5284, 5606`) | `merkSichtbar(stand, allow)` neuve dans `lib/navigation/merkliste.js` ; App.jsx 5282/5284/5606 lisent `merkSichtbar(merk,allow)` (une ligne pour une) | navigation (legacy) | `p040-01-…rouge.test.js`, schirm P040-01 |
| P040-02 | MAJEUR (décision) | Loupe, Einsatzleitung/Fuhrpark/Unterkunft/Kraftstoff/Fahrgemeinschaft/Material/Projektmanager : « rechnung », « urlaub » | factures (Nr, client, chantier, A-Nr, montant d'une saisie manuelle) et Anträge (nom, motif) lus à l'écran, grisés → absents | `src/lib/globalSuche.js:209, 216, 241` | l.209 `for (const a of (ersteErlaubte(allow, "antr") ? (antraege \|\| []) : [])) {` ; l.216/241 préfixer `ersteErlaubte(allow, "finanzen", "ln") &&`. Décision : `n281-die-lupe-las-nur-eine-tuer.test.js` ④ (l.110-116) pose la ligne grisée ; recommandation prudente : la retirer, réécrire ④ en `toEqual([])` | suche (lib) | `p040-02-…rouge.test.js`, schirm P040-02 |
| P040-03 | MAJEUR | EL : Fahrzeugliste → Mein Konto → Profil wechseln → Teamleiter → « Retour » | toast « Fahrzeugliste — nicht freigegeben (Teamleiter) » ET ligne d'audit « Zugriff verweigert » au nom de la personne → rien (geste de retour, pas une tentative) | `App.jsx:4829` (`ortAnwenden` → `go` refuse et trace, l.4712-4718) | App.jsx:4829 : si `rechtNochDa()&&!allow.includes(a.view)` → `ortZiel.current=null;ortSchreiben(ortPfadRef.current,true);return;` sans toast ni trace | navigation (legacy) | schirm P040-03 |
| P040-04 | mineur | Verlauf, ligne « Zugriff verweigert » | « 💬 Fahrzeugliste — nicht in DISPO_ALLOW[teamleiter] » (identifiant interne) → « für das Profil Teamleiter nicht freigegeben » | `App.jsx:4716` | ``grund:`${nom} — für das Profil ${DROLE_LABEL[drole]\|\|drole} nicht freigegeben`,`` | verlauf / legacy | schirm P040-04 |
| P040-05 | mineur | Compte Disposition sans profil, Mein Konto | « Kein Profil hinterlegt — bitte bei der Disposition melden. » (il est la Disposition) → « … bei Administrator oder Geschäftsführung melden. » | `src/lib/roles.js:903` | remplacer la ligne 903 (une pour une) | roles | `p040-05-…rouge.test.js`, schirm P040-05 |
| P040-06 | mineur | Teamleiter, Datencenter → 🗑 → OK, löschen → Papierkorb | « Zugeordnet von P-Dispo-Doppel » → « Entfernt von … » (la donnée est juste, szenario.16 l.444 ; le verbe est faux) | `src/modules/datencenter/components/DatencenterView.jsx:681` | `{tt(d.geloescht ? "Entfernt von" : "Zugeordnet von")}` | datencenter | schirm P040-06 |

Vérifié dans un worktree jetable : corrections P040-01/02/05 → 13/13 verts ; 16 bancs voisins (loupe, navigation, roles) : 222/223, seul n281 ④ (décision ci-dessus).

## Gestes joués sans faute
Connexion des 3 comptes ; Profil wählen / wechseln (aller-retour ×2, rechargement) ; Profil wechseln HORS LIGNE (SW actif) ; Tutorial (Lage, Mein Konto, compte sans profil) ; loupe : vide, espaces, 1 lettre, emoji, 300 caractères ; adresses directes /verlauf /plan /lage d'un compte sans profil (ramené à Mein Konto) ; Papierkorb : retirer puis Wiederherstellen ; Verlauf ouvert en Teamleiter. Pas de document recréé à chaque changement de profil.

## Non joué (arrêt sur ordre)
Minuit / fin de mois, deux onglets, CSV du Verlauf, réglages d'affichage. Déjà relevés par 020/050/070/100 (non répétés) : lien copié → Lage, hors ligne « Neue Version verfügbar », Papierkorb vide « Noch keine Dokumente », Verlauf en clés brutes.

## Bancs joués
- `npx vitest run src/__tests__/parcours-040-1111/ --maxWorkers=4` → 1 (8 rouges voulus, 5 témoins verts)
- `node src/__tests__/parcours-040-1111/p040-parcours.rouge.schirm.mjs` → 1 (6 ROUGE)
- App.jsx / styles.js / roles.js : non touchés.
