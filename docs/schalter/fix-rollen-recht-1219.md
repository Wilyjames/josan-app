# fix:rollen_recht_1219 — Rechte aus role_permissions statt Rollenlisten im Code (Planspiel, V2)

**Clé** : `read_from["fix:rollen_recht_1219"] = "an"` — AUS par défaut (absente). Lue par `src/lib/rollenRecht1219.js`
(`rollenRechtAn`, `rechtOderListe1219`) et sa recopie dans `src/modules/v2/anschluss/sicht.js` (feuille). Aucune écriture, aucun réseau de plus : la table des droits est déjà lue.

**Écart corrigé** : des portes jugeaient un droit sur une liste de profils écrite dans le code (ROUGES, 24 Stellen sur
planspiel3-sicht-ma). AN, elles lisent `role_permissions` (`rechtOderStandard`) ; la liste du code n'est que le repli tant
que la table n'est pas lue.

| Porte | Droit lu | Porteurs d'aujourd'hui |
|---|---|---|
| Planspiel `darfProfilInnen` (profil/kern.js), quartiers sans écran (quartiere.js), Zentrale (zentrale.js, host/montagen.js zentraleAn), lecture Autopilot (host/appDaten.jsx), miroir A5 des signaux et du Kompass (host/appDaten.jsx, planspiel:spiegel_1217, PLANSPIEL #230), sources Leitung (host/quellen.js ×3, pupitre/pupitreDaten.js, quellenLeser.js cockpit) | `sonder.vollzugriff` (existant) | chefin, master |
| Planspiel E3 « Seit deinem letzten Blick » : lecture du Verlauf et relecture au pouls (host/appDaten.jsx, planspiel:seit_blick_1218) | `verlauf.alle_lesen` (existant) | le bureau (15 profils, PLANSPIEL_PROFILE) |
| V2 Ziel `betraegeFuer` sans mandat (ziel/rahmen.js), profil des montants `betragRolle` (ansicht/inverse/reelSchalter.js) | `sonder.gewinn_sehen` (existant) | chefin, master |
| V2 `darfGeld` (anschluss/sicht.js), factures (propagation/geldAuftrag.js), agrégat de montants (propagation/sichtbarkeit.js `aggregat`) | `sonder.v2_betraege_sehen` (neu, 20261219610000) | chefin, statistiker, projektmanager |
| V2 « Auftrag geändert » (propagation/geldAuftrag.js) | `sonder.v2_auftrag_aenderung_sehen` (neu) | chefin, einsatzleiter, projektmanager, fahrgemeinschaft, unterkunft, lnb |
| V2 Maßnahmen-Zentrale, toutes les raisons (ansicht/mz/modell.js) | `sonder.v2_gruende_alle_sehen` (neu) | chefin, master, einsatzleiter, teamleiter, projektmanager |

**Profil** : jede Tür folgt den Trägern des Rechts in „ALLE RECHTE“ (Stammdaten → Rechte); der Administrator trägt zusätzlich `sonder.v2_betraege_sehen` und `sonder.v2_auftrag_aenderung_sehen`.
(règle du propriétaire 27.10.2026, « master/administrator hat immer alles ») — il porte aussi `sonder.v2_betraege_sehen` et
`sonder.v2_auftrag_aenderung_sehen` ; sous AN, table lue, il voit les montants de la V2 et les « Auftrag geändert ».

**Laissé** : `host/PlanspielTor.jsx:46` (fichier épinglé : l'import et l'usage feraient deux lignes) — même liste que `sonder.vollzugriff` aujourd'hui.

**Valeurs par défaut posées** : la saat de 20261219610000 reprend 1:1 les porteurs d'aujourd'hui. Une seule différence,
voulue par la règle du propriétaire « master/administrator hat immer alles » (déclencheur trg_rechte_katalog_nachziehen,
20261028030000) : l'Administrator porte aussi `sonder.v2_betraege_sehen` et `sonder.v2_auftrag_aenderung_sehen` — sous AN,
table lue, il voit les montants de la V2 et les « Auftrag geändert ». Changer un porteur : « ALLE RECHTE » (Stammdaten →
Rechte). Aucun montant de paie, jamais.

**Rückweg** : clé absente ou ≠ "an" → `liste.includes(profil)`, la règle d'hier à l'octet. Migration pas jouée : droit
inconnu du serveur → la liste du code, même sous AN. Inverse : `supabase/rollback/20261219610000_rollen_recht_1219_inverse.sql`. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

**Banc** : `src/__tests__/rechte/rollen-recht-1219.test.js` (égalités mesurées en PGlite, AUS à l'octet, AN lit la table).

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Empfehlung: aus** — la clé change QUI voit les montants V2 (`sonder.v2_betraege_sehen`) et les « Auftrag geändert » (`sonder.v2_auftrag_aenderung_sehen`), l'Administrator en plus : c'est le domaine Geld/Projekte, qui reste manuel (règle COORD : ne pas allumer ce qui touche la paie ou les Projekte). Elle exige aussi la migration 20261219610000 ; le banc rollen-recht ⑤ est encore rouge (compte 2, prognoseEcht.js). Décision du Chef.
**À allumer avec** : la migration `20261219610000` (droits `sonder.v2_*`), le banc `rollen-recht-1219` vert ; décision du Chef.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
