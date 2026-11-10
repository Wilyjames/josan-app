# Revue 43 — statistik (11.11.2026) : fautes HORS périmètre, à router

## P018-D1 — « Monat & Statistik » tait les Schichten pas encore konstatiert

- Où : `src/legacy/App.jsx:12616` (MonatView) — hors du périmètre statistik
  (`src/modules/statistik`), App.jsx est à invariant de lignes.
- Obtenu : novembre 2026, 4 Einsätze / 1 Mitarbeiter ; la Wochenbilanz d'une
  semaine du même mois montre 7 Schichten / 5 Mitarbeiter. MonatView ne compte
  que `e.wirk.zaehlt` (l. 12532) ; une Schicht planifiée non konstatiert
  (depuis `KONSTAT_PFLICHT_AB`, 01.10.2026) disparaît sans un mot.
- Attendu (recommandation la plus prudente, délégation de Wilfrid du 10.11) :
  aucun calcul ne change ; si N > 0, la tuile dit « + N noch nicht konstatiert ».
- Correction proposée — REMPLACER la ligne 12616 (une pour une, 22520 lignes
  gardées) :

      <Kpi l={(n=>n>0?`${tt("Einsätze")} (+${n} ${tt("noch nicht konstatiert")})`:"Einsätze")((mode==="quartal"?monatsQuelle:monatsQuelle.filter(e=>monthKey(e.date)===mk)).filter(e=>!e.wirk.zaehlt).length)} v={agg.count} c={C.prim}/>

  (`monatsQuelle` = les Schichten PLANIFIÉES, l. 12535 ; en mode Quartal la
  même portée que `list`, l. 12561.) Mot « davon » écarté : ces Schichten ne
  sont PAS dans le compte affiché. Banc à écrire par la fenêtre qui tient
  App.jsx : un monde de 2 Schichten konstatiert + 1 planifiée non konstatiert
  → tuile « Einsätze (+1 noch nicht konstatiert) », valeur 2.

## C1 — un chantier à Erlös NÉGATIF (Gutschrift seule) et des coûts

- Où : `src/modules/statistik/logic.js:1561-1563` (`defizit` exige
  `erloesCt > 0`, `erloesFehlt` exige `erloesCt === 0`).
- Obtenu : Erlös −200 €, Kosten 500 € → ni « defizit » ni « Erlös fehlt » ;
  au GF-Cockpit (`baustellenVerdikt`) compté « ohne Bewegung ».
- Attendu : c'est une perte. Décision métier (le même verdict pilote l'écran
  Rentabilität et le Cockpit) — non changé ici.

## Décisions tranchées (délégation de Wilfrid du 10.11, recommandation la plus prudente)

1. **P018-D1** : pas de décision à prendre ici. La correction vit dans `App.jsx`, hors du
   périmètre statistik : la ligne de remplacement ci-dessus est à appliquer par la fenêtre
   qui tient App.jsx. Elle ne change aucun calcul.
2. **Erlös négatif** : TRANCHÉ — aucun changement. Le verdict d'aujourd'hui (« ohne
   Bewegung ») est gardé, le même au Rentabilität et au GF-Cockpit. Banc
   `rev-1111-02-erloes-negativ-verdikt`. Alternative écartée : le compter « im Minus », qui
   change la tuile et la liste de chaque profil.
3. **Interrupteur de la cloche d'un Befund (audit 31)** : POUR WILFRID, non tranché. C'est un
   interrupteur, et le faire passer au motif `app_config` le règlerait en prod. Il reste
   ÉTEINT, dans le `localStorage`.
4. **Position du sammler sans date (H1)** : POUR WILFRID, non tranché. `sammler.js` est tenu
   par un autre lot, et la correction change des montants de la Statistik. Rien n'est modifié.
