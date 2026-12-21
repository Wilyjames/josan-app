# P-INNEN-QUELLEN — pourquoi l'intérieur Kraftstoff arrive vide en prod (ordre n°86 / n°87)

20.12.2026, compte 3, fenêtre P-INNEN-QUELLEN-CAUSE. Code lu : prod fde5da020d. La prod n'a pas été lue (interdit) : ce qui dépend de son contenu est marqué « nicht gemessen ».

## Le chemin des sources (de PlanspielTor à l'intérieur)
1. `host/PlanspielTor.jsx` (épinglé, lu seulement) → `appDatenLaden` → `host/spaet.js` → `host/appDaten.jsx#appDatenLaden`.
2. `appDaten.jsx` (clé `planspiel:innen_ansicht_1218`) : `app._innenQ = innenQuellen(q, Stammdaten)` — carte, schalter, dossiers, Wochenplan, Mitarbeiter, Baustellen. RIEN du Kraftstoff ici.
3. `host/innenMotor.jsx#innenMotorBauen` → `lesen(ref)` → `host/innen.js#innenLesen(ref, { quellen: app._innenQ })`.
4. `innenLesen` → `jeLaden` = `host/innenQuellenJe.js#innenQuellenJe` : SEULE porte des lectures d'écran (`JE_DOMAENE`, Kraftstoff : `kraftstoffRepository.leitstand()` et `.fahrzeuge()`), clé `planspiel:innen_quellen_1218`, et seulement si le profil a la vue du lecteur (`fuel`).
5. Le lecteur `lesen/innen/kraftstoff.js` : source absente → « leitstand: nicht gelesen ».

Preuve banc (TZ=UTC, dépôt réel du banc, clés AN, profil chefin) : `leitstand` et `fahrzeuge` sont lus et passés ; restent « nicht gelesen » : `signale` (toujours), `baustellen` et `mitarbeiter` si l'hôte ne les donne pas.

## Les causes
1. **Données de banc seulement** pour la référence : les captures du 18.12 (`docs/planspiel-1215/jumeau-1218/captures/innen/*`) sont faites par `scripts/planspiel-1218/ansicht-captures.mjs` sur `lesen/innen/ansicht/__tests__/bankdaten.js` (« inventées ») : le lecteur reçoit ses sources à la main, l'hôte n'y passe pas. Elles ne prouvent rien sur la prod.
2. **Une seule porte, jamais mesurée** : sans `planspiel:innen_quellen_1218` = "an" dans la carte de la prod, `innenQuellenJe` rend l'objet reçu → leitstand et fahrzeuge « nicht gelesen », 0 objet, 0 carte — exactement la capture. Son état prod vient des ordres (n°65), pas d'une mesure (PLANSPIEL-PROD-1220 § 0). **À mesurer en premier par COORD2.**
3. **Lecture tombée prise pour vraie** : `sGet(state:fuelreq)` ne jette pas ; tombée, `leitstand()` rend un Leitstand vide → 0 objet SANS « nicht gelesen ». L'écran Leitstand s'en garde (`leseFehlerFuer`), l'intérieur non. Corrigé sous `fix:planspiel_innen_quellen_1220`.
4. **Droit** : sans la vue `fuel`, rien n'est lu (voulu). La GF (chefin) a `fuel`.
5. **Dans le lecteur (hors de ce lot, déclaré)** : un Fahrzeug n'est montré que s'il est lié à une Anfrage, et sans date il sort d'une semaine qui n'est pas la semaine en cours ; 6 Abläufe (nachfassen, Postfach-Tankbeleg, Lexoffice, Auswertung, Notfall, LN-Tankbeleg) sont écrits « nicht gelesen » en dur ; `signale` n'a aucune lecture (NICHT_HIER). Ce sont les « nicht gelesen » qui RESTENT même avec toutes les sources.
6. **Mitarbeiter et Baustelle n'ont jamais rien reçu de `innenQuellenJe`** : leurs lecteurs n'exportent pas `ANSICHTEN`, et la porte `darfInnen(rechte, mod.ANSICHTEN)` rend l'objet reçu. Seuls les lots `fix:planspiel_innen_listen_*_1220` (porte propre) leur donnent quelque chose. Sous la clé 1220, le point d'accroche y passe ; chaque entrée vérifie son écran.
7. **Paie** : `leitstand()` porte `lohnabzuege`, `konten`, `bewegungen` ; le lecteur ne les lisait pas, mais elles voyageaient jusqu'à lui. Sous la clé 1220, elles sont retirées avant.

## Le branchement
Point d'accroche : `JE_QUELLEN_1220` dans `src/modules/planspiel1215/host/innenQuellen1220.js` (domaine → source → lecture). Clé `fix:planspiel_innen_quellen_1220` (AUS), derrière `planspiel:innen_quellen_1218`. Fiche : `docs/schalter/fix-planspiel-innen-quellen-1220.md`.

## Tableau intérieur × source (Kraftstoff)
| source | avant (prod, 1218 AN) | avant (1218 AUS ou absente) | après (1218 + 1220 AN) |
|---|---|---|---|
| leitstand | lu ; tombé → 0 objet pris pour vrai ; paie jusqu'au lecteur | nicht gelesen | lu ; tombé → nicht gelesen ; sans paie |
| fahrzeuge | lu | nicht gelesen | lu ; pas une liste → nicht gelesen |
| baustellen, mitarbeiter | Stammdaten (innenQuellen) | idem | idem |
| signale | nicht gelesen | nicht gelesen | nicht gelesen (aucune lecture) |

## Mitarbeiter × source
| source | avant | après (1218 + 1220 AN) |
|---|---|---|
| tankanfragen | nicht gelesen (jamais lue) | lue depuis le Leitstand, [{ ma, datum, status }], avec `fuel` |
| unterkunft, fahrgemeinschaft | lot fix:planspiel_innen_listen_quellen_1220 | inchangé |
| schichten, dossiers | innenQuellen (Wochenplan, dossiers) | inchangé |
| antraege, tagesberichte, ln, nachrichten | nicht gelesen | inchangé : pour les sonnets A et B |

## Tableau final intérieur × source (clés 1218 + 1220 AN ; « avant » = prod 604d75f117)
| intérieur | source | avant | après |
|---|---|---|---|
| Kraftstoff | leitstand | lu (avec la paie en mémoire ; lecture tombée = 0 pris pour vrai) | lu sans paie ; tombée = nicht gelesen |
| Kraftstoff | fahrzeuge | lu | lu |
| Mitarbeiter | tankanfragen | nicht gelesen | lu (fuel) |
| Mitarbeiter | antraege | nicht gelesen | lu (antr ; state:sonstige_antraege par sGet, sans Schicht-Abgleich) — A |
| Mitarbeiter | tagesberichte, ln, nachrichten | nicht gelesen | nicht gelesen — BESOIN : lien compte ↔ Mitarbeiter |
| Baustelle | fahrzeuge | nicht gelesen | lu (fzliste) |
| Baustelle | material, lager, tagesberichte, ln | nicht gelesen | nicht gelesen — BESOIN : material/ln n'existent que dans le Wochenplan (days.mat, days.ln, exclus par la liste blanche de _schichten.js) ou dans des lectures par Baustelle non relevées ici |
| Berichte | tbStand | nicht gelesen | lu (berichte ; RPC tagesbericht_stand, le serveur refuse hors QM/Leitung) — A |
| Fuhrpark | fahrten | nicht gelesen | lu (sommes par véhicule) — A |
| QM | nichtkonformitaeten | lu BRUT (forme ≠ lecteur : status non calculé) | lu en forme du lecteur (nkStatus) — B |
| tous | signale | nicht gelesen | nicht gelesen — BESOIN |
| QM | einweisungen ; Wochenplan sperren ; Signale meldungen | nicht gelesen | nicht gelesen — BESOIN (B) |

## À capturer sur staging (COORD2, après déploiement, bouchon de paie actif)
1. Carte `read_from` : valeur de `planspiel:innen_quellen_1218`, `planspiel:innen_kraftstoff_1218`, `planspiel:innen_ansicht_1218`, `fix:planspiel_innen_quellen_1220`.
2. Profil chefin, 390 et 1440 : Mein Zwilling › Planspiel › Kraftstoff, clé 1220 AUS puis AN : en-tête « Objekte / Abläufe laufen / Signale / Gesten », nombre d'objets, liste des lignes « … : nicht gelesen ».
3. Même chose sur l'écran Kraftstoff-Leitstand (nombre d'Anfragen) : il doit égaler le nombre d'objets « Anfrage » de la semaine.
4. Profil kraftstoff (vue fuel), puis un profil sans `fuel` : l'intérieur ne lit rien (refusé).
