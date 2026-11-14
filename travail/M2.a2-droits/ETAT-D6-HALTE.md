# D6 « Stunden ohne Person » — ÉTAT À LA HALTE (M2.a2-droits, 14.11 04:55Z)

ARRÊTÉ sur ordre (M4 …u9ye, propriétaire 04:50Z). Rien n'est monté, rien n'est posé. La branche reste telle quelle.

Branche m2/a2-droits-d6app-1114 @ede743d3c6, base : tête du 39 @e62014b12c, qui contient la prod @86cba9abef.

## Fait (commits)
- 546168c6c3 serveur :
  - migration 20261113433120_d6_ist_person_zuordnen.sql (md5 actuel 23e4426b) ;
  - droit sonder.ist_person_zuordnen (administrator, geschaeftsfuehrung, lohn) ;
  - RPC ist_person_zuordnen sous read_from zeit:ist_person_zuordnen (AUS) ;
  - manifeste ausstehend (vergleich : 0 écart), fiche docs/schalter/zeit-ist-person-zuordnen.md ;
  - bancs serveur et « monde d'aujourd'hui ».
- d7efa48c7f banc ROUGE puis 8b49f249f6 correctif — la marque « zugeordnet » :
  - la RPC la pose avec maId ;
  - istSetzen et le repli setIst gardent le maId d'une case marquée quand la cellule n'en a pas ;
  - repository.js : 5 lignes remplacées ; istMaId.js : 3 lignes remplacées + istMaIdWahl ajoutée en fin.
- b72dba16b2 écran :
  - istOhnePerson.js, IstOhnePerson.jsx ;
  - Zeiterfassung.jsx : 2 lignes remplacées ;
  - rien n'est rendu sous AUS.
- ede743d3c6 décisions M4 04:43Z :
  - refus zelle_hat_andere_person ;
  - épingles IST_MAID_SHA256 recalculées et déclarées (OUI écrit M4 …k3kv ②).

## Bancs (piège v2, 0 sortante)
- Serveur : 6/7. Le 7e (⑥, catalogue serveur = client) attend le jeton src/lib/rechteKatalog.js (M4).
- Module zeitbefund : 542/544. Les 2 rouges, d6-ohne-person ② ③, attendent le même jeton.
- r7-ist-maid-pglite vert.

## Reste à faire (quand le programme le dira)
1. Jeton rechteKatalog.js : l.115 et l.174 remplacées.
2. 4 bis.
3. Rendu navigateur chez nav37 : bouton et fenêtre, AUS / AN, 390 / 1440.
4. Relecture A.mig (branche + md5).
5. Montage par chef-37. Allumage seulement sur un ordre écrit.
