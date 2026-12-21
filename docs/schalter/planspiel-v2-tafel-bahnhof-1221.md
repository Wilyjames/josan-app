# planspiel:v2_tafel_bahnhof_1221 — Planspiel : la Tafel V2 dans les gares (C3, 21.12.2026, ordre n°138, lot L2 P-V2-TAFEL-BAHNHOF)

**Clé** : `read_from["planspiel:v2_tafel_bahnhof_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/tafelBahnhof1221.js` (`tafelBahnhofAn`), appelée par le pied `host/pied1221/tafelBahnhof.js` (registre `host/innenPied1221.js`, lu par `host/innenMotor.jsx#oeffnen`).
**Retour** : « aus » ou absente → la couche des intérieurs ne reçoit aucun pied (`fuss` absent), le morceau `host/TafelBahnhof1221.jsx` n'est jamais chargé : Planspiel identique à l'octet. Aucune donnée écrite.

**Pourquoi** : ordre du Chef n°138 (« tout le concept dans le Planspiel »). La carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` classe §4.2, §6.2, §6.3, §6.4, §6.6, §6.7 en MANQUE : leurs écrans V2 n'existent que dans le Leitstand (Tafel, Ressourcen/Nachweis, Regler).

**Profil** : wer heute das Innere eines Bahnhofs öffnen darf (gleiche Rechte, gleiche Lesung ; Tafel = die Rechte der Tafel V2 selbst).

## Ce que fait la clé AN

Planspiel › Karte › clic sur une gare 2…7 › l'intérieur d'hier, puis dessous la section **« Tafel V2 dieses Bahnhofs · Bahnhof n · <Glied> »** :
- « Was hier zu sehen ist » : une ligne par partie, « eingeschaltet » ou « ausgeschaltet, nicht gezeigt » selon la clé qui la porte déjà (aucun ✓) ;
- la Tafel V2 montée telle quelle (`v2/ansicht/tafel/V2Tafel.jsx`, avec `tafelZusatz`) : §6.4 Zähler/Nenner + Verlust/Korrekturen (`concept:v2_verlust_korrektur_1220`), §6.2 Art jedes Werts (`concept:v2_messwert_art_1220`), §6.3 Gewinn je Maßnahme (`concept:v2_gewinn_marginal_1220`, droit « plan »), §6.7 bedrohte Stunden au clic (`concept:v2_distinkt_klick_1220`). Données : celles de la Tafel (copie 17.2 marquée « Kopie », ou réel si `concept:v2_echte_daten_1217` AN ; les ajouts 6.2/6.3/6.7 n'existent que sur données réelles) ;
- §6.6 « Zwei Kennzahlen abgleichen » : `zwillingRegler/q6/WirktAuf.jsx` pour LE maillon de la gare, sur le Verlauf que le Planspiel a déjà lu (`leitstand.historie`) ; pas lu → « Verlauf der Kette: nicht gelesen. » (`hotfix:wirkung_datum_1215`) ;
- §4.2 « Belege und Nachweis » : `ressourcen/V2BelegStand.jsx` (`concept:v2_beleg_stand_1220`) et, si `concept:v2_ressourcen_1219` AN, `ressourcen/V2Nachweis.jsx`.
- Gare 6 (Freigegeben, paie-1) : « nur sichtbar », rien n'est lu ni monté. Gare 1 (Projekte) : Projekte reste refusé, pas d'intérieur, la fiche d'hier.
- LV-Ursache (§4.2, `concept:v2_lv_ursache_1220`) : les alarmes LV viennent de Projekte (refusé) : pas montées.

## Empfehlung

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218` et les clés `planspiel:innen_<domaine>_1218` des gares (wochenplan, berichte, finanzen) ; sans elles, l'intérieur ne s'ouvre pas.

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/tafelBahnhof1221.js`, `host/TafelBahnhof1221.jsx`, `host/pied1221/tafelBahnhof.js` (le registre et les lignes « PLANSPIEL 1221 » de `host/innenMotor.jsx` / le prop `fuss` de `host/innenSchicht.jsx` restent tant qu'un autre pied existe), la ligne de `src/modules/v2/pilot/plan.js`, cette fiche.

## Fichiers

`src/modules/planspiel1215/host/{tafelBahnhof1221.js,TafelBahnhof1221.jsx,pied1221/tafelBahnhof.js,innenPied1221.js,innenMotor.jsx,innenSchicht.jsx}` (le registre `innenPied1221.js` et les lignes de `innenMotor.jsx` / `innenSchicht.jsx` sont IDENTIQUES dans les branches L2, L8, L9 : fusion sans conflit de code), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche. Aucun fichier épinglé touché.

## Bancs

`src/modules/planspiel1215/host/__tests__/tafel-bahnhof-1221.test.jsx` (AUS = aucun pied, même HTML ; AN : chaque partie présente, gare 6 nur sichtbar, g1 rien, Verlauf non lu). Captures : `scripts/planspiel-carte-1221/carte-390.mjs --lot=tafel-bahnhof`.

## Standardwerte

Aucun seuil, aucune durée, aucun prix.
