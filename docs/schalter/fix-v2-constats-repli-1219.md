# `fix:v2_constats_repli_1219` — V2 · echte Daten AN : ohne Quelle „nicht gelesen“ / „nicht gemessen“, nie ein erfundenes „real“, keine Null, kein günstiger Satz (I164, C2-CONSTATS-REPLI)

**Clé** : `read_from["fix:v2_constats_repli_1219"] = "an"` — AUS par défaut (absente), client seulement. Elle n'agit qu'avec
`concept:v2_echte_daten_1217` AN. Lue par `src/modules/v2/repli/schalter.js` (`repliAn` = les deux clés), appelée par l'écran terrain et les portes
`szenario/equipe.js`, `personal/equipe.js`, `personal/antwortTor.js` ; relectures pures dans `repli/texte.js`, moteurs inchangés.
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS.
**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` (règle C1 du 19.12 : sans source, « nicht gelesen »,
jamais un faux « réel », jamais un zéro ni une affirmation favorable inventés). Rien n'est écrit, envoyé ni affecté.

**Profil** : alle Profile mit V2-Bildschirmen (Büro, Disponent, Geschäftsführung ; Terrain-Karten : Einsatzleitung, Teamleiter).
Ein Mitarbeiter sieht nur sich selbst (unverändert) ; kein Lohnbetrag, kein Abwesenheitsgrund, keine Stadt eines Mitarbeiters.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la clé ne lit ni la paie ni les projets.

**Rückweg** : clé absente ou ≠ "an" → chaque fonction rend exactement la sortie d'hier : **app identique**, à l'octet
(prouvé scène par scène dans le banc ci-dessous). **Ce qui reste en base** : rien — aucune donnée lue ou écrite en base,
aucune migration, rien à défaire.

## Ce que fait la clé (avec echte_daten AN)
| Constat (I149e) | Fichier | AUS (hier) | AN, source manquante |
|---|---|---|---|
| §5.5 (b) | `ansicht/terrain/V2TerrainLeitung.jsx` | « Arbeitsstand: Real festgestellt » + « Heute ist kein Einsatz mit Pflichtteam geplant. » sans rien lu | « Wochenplan: nicht gelesen » + « Wochenplan nicht gelesen: keine Aussage über die Einsätze von heute. » |
| §7.7 (h) | `szenario/aenderung.js` (porte `szenario/equipe.js`) | « … 19 Std. von 19 Std. möglich … » sur un plan non lu | « <Tag>: nicht gemessen – Daten nicht gelesen: … », aucun « möglich », aucune heure |
| §7.7 (h) | `personal/teamNachweis.js` (porte `personal/equipe.js`) | « 0 Posten verlangt … 0 Std. von 0 Std. bereit … alle Posten sind gemeinsam besetzbar » | « Posten: nicht gelesen – … » ; « bereit: nicht gemessen (von N Std.) » ; « Gemeinsame Besetzung: nicht gemessen – … » |
| réserve (g) | `personal/antwortWirkung.js` (porte `personal/antwortTor.js`) | « Antwort offen » quand la Verfügbarkeit n'est pas lue ; « Keine Person mit offener Antwort » sur rien lu | « Verfügbarkeit nicht gelesen … Wirkung einer Antwort: nicht gemessen » ; « Antworten: nicht gemessen – … » |

Avec une source lue, la sortie est identique à la clé AUS (scène ① de chaque bloc du banc).

## Standardwerte
Aucune valeur à régler : un interrupteur (`repliAn` = la clé ET `v2EchteDatenAn`, `repli/schalter.js`).

## Preuve
`src/__tests__/c2-constats-repli-1219/constats-repli-1219.test.jsx` (echte_daten AN ; ① réel, ② source manquante,
③ Kopie forcée ; AUS à l'octet ; TZ=UTC et TZ=Europe/Berlin). Rapport : `docs/plan-1217/compte2/besoins/I164/LISEZ-MOI.md`.
