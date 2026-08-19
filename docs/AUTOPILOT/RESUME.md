PROTOCOL=v6
PHASE=P1 → **mode RETEST** (2 lignes `OPEN` : `P2` l.99 `material_geplant`, `P3` l.81 `planNachricht.js`)
CURSOR=**RETEST `P2` l.99 — `material_geplant`, 3ᵉ occurrence du motif du n°268** (la l.98 est FERMÉE ce tick)
STATUS=✅ **TICK_CLOSED — la ligne `P2` l.98 est `CLOSED` : la dette de bundle, ouverte au n°266 et repoussée par TROIS déploiements, est soldée. Aucun code touché, aucune écriture de quelque nature que ce soit.**
  ① **LE CHUNK AUX DEUX BOUTS** : `script[src]` = `index-rX2WSb4-.js` (Version ID `abc1b79d-…`) lu AVANT le premier geste ET après le dernier — identique, aucun déploiement intercalé. Les cinq surfaces qui restaient sont lues, et **toutes les cinq rendent ce qu'elles rendaient**.
  ② **`Material-QR ▸ Übersicht`** (onglet actif vérifié à `className="on"`) : KPI **`1 · 1 · 6 · 0`** · **`ECHTZEIT (29)`** · **`RÜCKGABEN OFFEN (1)`** = `P-TEST40-Kegel · T12-C · 6 draußen · seit 14.08.2026 · zuletzt bei Alex Nguefack` — **le témoin Kegel est intact**, vu depuis un autre écran que la cloche.
  ③ **`Lohn` — LES DEUX PORTES DU `n°241`, ouvertes toutes les deux** : `LOHN-GRUNDLAGE` `Summe 3 · 19:00 · 88,00 € · – · 88,00 €` (+ 11 jours sans coche LO) ; `LOHN-MONAT — AUTOMATISCH` **`Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €`** et **`16 OFFEN`** — le 16 **décomposé à l'écran** : `4` (Stunden) + `6` (LN) + `6` (Auffälligkeit), 4 portes `in Ordnung`. `PRÜFASSISTENT ⚠ 4 SCHWERE PUNKTE`.
  ④ **`Kraftstoff`** : `FREIGABE (0 offen)`, **`13,98 € bisher diesen Monat`** — **la correction du `n°267` tient sur le bundle suivant** (un correctif d'argent qui ne survit pas au déploiement d'après n'a rien corrigé), `22,81 € hochgerechnet`, `imp-da-ab-1100 13,98 €` ; phases `BELEG FEHLT (1)` · `PRÜFUNG (1)` · `ABGESCHLOSSEN (0)` ; comptes MA **`−28,48 / −0,59 / 0,00 / 0,00`** au centime.
  ⑤ **`Projekte & Nachträge`** `(8)` : **`P-N260-PROJEKT · 📋 P-N260 · ⚖ 1 NACHTRAG OFFEN · 2 Schichten · 15.0 h`**. **`Baustellen-Postfach`** : `P-TEST17-STORNO · 20.08.26` vérifié à **`select.value="17.08-23.08.26|2"`** (propriété DOM, jamais l'`innerText`) ; `OHNE LN: 1 · OHNE RE: 2` ; `Do 20.08.26 LN ✓ 📎 öffnen · von T4-MA-STORNO · 17.08.26` = **le dossier du `n°262R` survit** ; `Mi 19.08.26 Storniert`.
  ⑥ **DEUX CROISEMENTS LATÉRAUX, gratuits, pris au passage** : le volet Kraftstoff du dossier dit **`7,00 € · 54 km · 4.3 L · 1 Tankbeleg`** = **le même euro** que le `Freigegeben 7,00 €` du Leitstand (c'est le **libéré** qui voyage, pas le proposé) ; le volet Material dit `P-TEST17-MATERIAL · 3 · Storniert` = **le même objet** que la ligne `NICHT IM BESTAND` de l'Echtzeit. Deux modules, un seul fait — MONEY, MATERIAL, STATUS, SINGLE_SOURCE tenus.
  ⑦ **CONSOLE `error` = 0** (1 message sur toute la session) · **RÉSEAU : 872 requêtes `/rest/v1/`, TOUTES `[200]`, zéro 4xx/5xx** ; contre-mesure Resource Timing : 250 ressources, 189 `/rest/v1/` toutes `200`, zéro ≥400.
  ⑧ **ZÉRO ÉCRITURE DE TOUT LE TICK** — pas un `POST`, `PATCH`, `PUT` ni `DELETE` sur 872 requêtes. **Pas même `state:dispoprofiles`**, qui s'était écrit au tick précédent : ce PATCH est l'effet d'un **changement** de profil en cours de session, or ici le profil a été **CHOISI à l'écran d'accueil `Profil wählen`** — le premier choix n'écrit rien. Aucun objet `P-*`, aucun semis, sol rendu par construction.
  ⑨ **INDEX DES VERDICTS (contrat §6b) : vérifié, cohérent, rien à réparer** — la réparation du tick précédent tient ; TEST 60 reste marqué sans corps, prochain arrêt du curseur en mode TESTS.
LAST_CLOSED=**RETEST `P2` l.98 — `CLOSED`, PASS-JOUE** · registres écrits : SZENARIEN (§ RETEST `P2` l.98, les 5 surfaces + les 2 croisements), RETEST-QUEUE (l.98 `CLOSED` avec ses valeurs citées), PASS-REGISTRY (ligne « garde de bundle », `FRESH`), INVARIANTS (§ 19.08 07:47 — le même fait lu de deux écrans)
NEXT_DEFECT=**n269** (aucun code touché ce tick : ni lint, ni banc, ni build, ni déploiement)
LAST_COMMIT=*(voir git — commit de fermeture de la ligne `P2` l.98)* · LAST_BUILD=**`index-rX2WSb4-.js`** · Version ID `abc1b79d-5d55-46ab-bea6-4db9511c9823`
  · AUTH_STATE=**authentifié** (onglet `about:blank` au boot, session retrouvée sur disque, AUCUN re-login ; Administrator)
OPEN_RESERVES=inchangées : 2ᵉ écran Bertan/Chris · `materialOffen` l. 3238 · `P0` paie hors Lohn ·
  `state:lohnabschluss` · écriture d'un rôle · TEST 8·10·11·12·15·16·23·24·46·56③·57·58·59④ ·
  n°240·242·245·247·249·250 · `datencenterBadge` · `heuteMonat` · limite Kraftstoff · `schichtTor` · 🏠
  · garde STRICTE du préfixe (le cas symétrique a DISPARU du produit avec le n°268 — tenu au banc)
  · 2 coquilles KV vides (`file:6owuwvx`, `file:g7rt4y6`)
  · axe de mois du carburant = `createdAt` (décision de Wilfrid, pas correction)
REOPENED_CHAINS=aucun · REOPENED_AXES=aucun · FLAKY_BLOCKERS=**aucun**
STALE_PASSES=**aucun requis** — aucun code touché ce tick.
OPEN_RETESTS=**2 lignes** — `P2` l.99 (`material_geplant`, 3ᵉ occurrence du motif du n°268) ; `P3` l.81 (`planNachricht.js`).
NEXT_ACTION=**RETEST `P2` l.99** : `material_geplant` est la 3ᵉ occurrence du motif « l'avis survit à son fait » — laissée EXPRÈS hors du commit du n°268 (le balayage n'a pris que ce qu'il savait lire). Repère mesuré ce 19.08 : `4× Material geplant` encore à l'écran des cloches `Materialwirtschaft` (badge 9) ET `Disposition` (badge 75). Établir d'abord si ces 4 avis ont encore un fait derrière eux — sinon c'est un défaut n°269, même famille (i)/(ii), et il exige son propre balayage.
  ⚠ Nettoyages en attente : `P-N260-PROJEKT` + `N-001` ; blob photo orphelin du 19.08 01:33 ; `FINALTEST Funkgerät` ; coquilles KV vides `file:6owuwvx` et `file:g7rt4y6`.
  ⚠ Arbre : `package*.json` + `capacitor.config.json` = Capacitor/iOS de Wilfrid, **intacts, jamais commités par la campagne**.
