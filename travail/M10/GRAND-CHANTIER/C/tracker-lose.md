# C4 tracker-lose — rapport (M10-C4, grand chantier 04.12, équipe C Offenbach)

État : LIVRÉ (bancs seuls, aucun code applicatif). PGlite Berlin : voir § Bancs (dernière ligne mise à jour à la fin).

## Branche
`m10/c-tracker-lose-1204` @ **ad5aaa9a33** (poussée), base prod `ecb654f141` (m3/hotfix-pjband-1204). Commits signés M10-C4 <m10@bus>, sans attribution.
- 9a26859a27 — WIP de l'agent précédent (5 fichiers de bancs, repris tels quels).
- ad5aaa9a33 — bancs rouges voulus des 9 défauts + constats verts.

Clés : aucune. Migrations : aucune. Edges : aucune. Fonctions redéfinies : aucune. Fiche schalter : aucune (aucun comportement neuf). Pas de banc AUS md5 : aucun code applicatif touché (N/A). Dépendances d'allumage : aucune.

## Reprise (ordre REPRISE + ENRICHIR)
- Repris de l'agent précédent, jugé juste : `fixtures/offenbach-tracker-1204.js`, `offenbach-tracker-1204-moteur.test.js` (49), `-kreis.test.js` (19), `-ecrans.test.jsx` (22), `-pglite.test.js` (11) — tous rejoués sur la tête finale, verts en UTC et Berlin (PGlite : voir plus bas). La ligne « PGlite jamais vu tourner » de RELAIS-tracker-lose.md est périmée : il avait fini 11/11 en UTC, je l'ai rejoué.
- Fini l'inachevé : le fichier des bancs rouges (deux fichiers, harnais écrans et harnais dépôt), les entrées de DEFAUTS.md, Berlin, eslint, ce rapport.
- Chaque défaut D1–D6 de la passation a été vérifié par moi (sonde + banc) avant d'être écrit. Corrigé par rapport à la passation : D3a — la cloche « juste » sous le modèle n'est pas « aucune » mais « Prognose » seulement ; le banc compare donc les cloches avec et sans budget commandé.
- Retiré (temporaire, désigné par la passation) : `_tmp-c4-sonde.test.jsx` (jamais commité), rendus de sonde `aus*.html`, `an-*.html`, `leer.html`, `sonde.txt` du scratchpad ; ma sonde `_tmp-c4-sonde2.test.jsx` et `sonde2.json`. Rien d'autre supprimé.

## Ce que les bancs prouvent (données inventées : projet E990000010, Los 010, 17 positions, LN X-AAAA-NNNN)
Ce qui marche (verts) :
- 1 Los de 17 positions dans l'ordre du LV, LV netto 108 983,50 € / brutto 129 690,37 €, NT-<Los>-NNN.
- Consommation par position à partir des LN saisis dans le Los : statuts Bezahlt / RE offen / RE fehlt, payé 54 712,90 €, reste 54 270,60 € (49,8 %), 4 positions en alarme, 1 Achtung — calculés à la main puis comparés.
- Budget par Los : sous le modèle, le « Budget netto (bestellt) » est une information (écart affiché) ; case AUS (T51), il remplace le LV netto.
- Bestell-Nr. : saisie dans Parameter, relue sur le Los et dans l'en-tête du NT-Antrag ; absente (010–012 en prod) = rien ne casse.
- Case « Nachtrag-Modell » : AN = vues du modèle seules ; AUS = écran d'hier, données intactes ; seule la Leitung coche (serveur : 42501 pour les autres, PGlite).
- Dépassement → NT-Antrag (max(seuil, besoin)) → registre NT-010-001 prix figés → Genehmigt : Menge et budget du Los montent.
- PGlite : les 6 profils « projekte » écrivent LN, Bestell-Nr., budget, prix ; la case réservée à la Leitung (aussi en écriture combinée) ; Nachtrag du Los écrit et relu.

Ce qui manque ou casse : 9 défauts, un banc rouge chacun, détaillés dans `/home/user/rapports/C/DEFAUTS.md` (section « C4 tracker-lose ») :
| n° | défaut | gravité | poste |
|---|---|---|---|
| D1 | aucun pont LN libéré → Los : un LN freigegeben (X-2027-0004) n'arrive jamais dans LV & Lose ; tout repose sur la saisie manuelle ou l'import Excel | majeur | C5 + M13/M11, décision propriétaire |
| D2 | tuile Cockpit GF « LV & Nachträge » (`lvCockpit.js:26`) : 0 alarme / 100 % de reste contre 4 / 49,8 % | moyen | M11 |
| D2b | en-tête « Alle Lose » (`LvLosePanel.jsx:240`) : Rest 108.983,50 € contre 54.270,60 € dans le Cockpit du même écran | moyen-mineur | M11 |
| D3a | cloches (`LvWaechter.jsx:35` → calcul T51) : budget commandé bas → « Alarm — Budget-Rest 3,1 % » alors que le modèle dit OK | moyen | M11 |
| D3b | cloches : LN-Nr. en double → le modèle alarme (1re ligne comptée), la cloche se tait | moyen | M11 |
| D4 | PDF du NT-Antrag : « Nachtrag-Nr. N-001 » au lieu de « NT-010-001 » | moyen-mineur | M11 |
| D5 | accord partiel : `betrag` garde le montant demandé (160 € au lieu de 40 €) → Erlös, cloche, PDF faux | moyen | M11 |
| D6a | une ligne LN enregistrée ne se corrige ni ne se supprime (`lnFeldPatch` refuse `mengen`) | moyen-mineur | M11 |
| D6b | quantité LN négative acceptée (`eingabe.js:58`) | mineur | M11 |

## Bancs (tête ad5aaa9a33, `--maxWorkers=1`)
| fichier | UTC | Berlin |
|---|---|---|
| offenbach-tracker-1204-moteur.test.js | 49/49 | 49/49 |
| offenbach-tracker-1204-kreis.test.js | 19/19 | 19/19 |
| offenbach-tracker-1204-ecrans.test.jsx | 22/22 | 22/22 |
| offenbach-tracker-1204-pglite.test.js (sous flock) | 11/11 | en file derrière le verrou (1er essai coupé à 30 min d attente, relancé) |
| offenbach-tracker-1204-defauts.test.jsx (rouges voulus) | 8 rouges / 5 constats verts | idem |
| offenbach-tracker-1204-defauts-kreis.test.js (rouge voulu) | 1 rouge / 1 constat vert | idem |
Total vert : 101 + 6 constats ; rouges voulus : 9 = 9 défauts. eslint sur les 7 fichiers : 0. Aucun banc existant relancé (aucun code applicatif touché). Pas de build (aucun asset touché).

## Pour la fiche propriétaire (C5)
Sous le modèle : budget par Los = information ; « Bezahlt am » se lit du LN-Management sous `rechnung:bezahlt_1130` (Zuordnung bestätigt avec date), sinon tout reste « RE offen » ; Bestell-Nr. dans Parameter ; case réservée à la Leitung ; LN à saisir à la main dans la vue du Los tant que D1 manque. (La fiche actuelle de C5 le dit déjà, vérifié.)

## Questions (propriétaire / M3 / M10)
1. D1 : un LN libéré arrive-t-il dans le Los automatiquement à la Freigabe, ou par un geste du bureau ? Quelle table entre les lignes du LN (Tätigkeit, heures, suppléments) et les 17 positions ?
2. 4 projets à 1 Los, ou un projet « Offenbach » à 4 Lose (Cockpit « Gesamt », « Lose im Vergleich ») ? Aujourd'hui aucune vue sur les 4.
3. Qu'est une ligne LN du Tracker : un LN par poste (F-AAAA-NNNN) ou une période de facturation ? Une facture couvrant plusieurs LN marque les suivants « ⚠ Doppelt » (exclus).
4. Budget commandé par Los = information seulement sous le modèle : voulu pour Offenbach ?
5. Les factures Offenbach entreront-elles dans le Rechnungsausgang (state:rechnreg) et seront-elles bestätigt avec date dans le LN-Management ? Sinon rien ne compte comme payé sous `rechnung:bezahlt_1130`.
6. M3 : Bestell-Nr. 010–012 et budgets à saisir ; qui coche la case ?
7. M10 : D3, D4, D5, D6 touchent les fichiers de M11 (projekte) : C5 corrige-t-il (correction minimale + merge-tree contre m11/projekt-format-1204) ou M11 ?
Mineurs (non classés défauts) : date « voraussichtlich erschöpft » passée pour une position déjà dépassée ; la vue Parameter du modèle ne dit pas à côté du champ que le budget commandé est une information.

## Non lu en entier
`ANFORDERUNGEN-WORTLAUT.md` (9 651 lignes) : lu la section 1536–1765 et les paragraphes Nachtrag de 1765–2399 (grep) ; aucune mention LV/Los/Bestell. `ETAT.md`, PROMPT §1, brief, sources M3/M11, NACHTRAG-TRACKER-SPEC, fiches schalter OF-1/OF-2/OF-3/ln-mail/nachtrag : lus en entier. CMP-PAIE : les dernières entrées seulement (comme demandé).
