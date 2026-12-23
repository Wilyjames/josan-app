# A4-RESSOURCEN · Fuhrpark, Fahrgemeinschaft, Kraftstoff, Material, Unterkunft

**EN COURS · lots 1 à 3** · `c4/app-a4-ressourcen-1223` @ c85b4d3d7e1 · base 630a1ddafe2 (h96e) · **une clé neuve, éteinte** : `ressourcen:zuweisen_ab_heute_1223` (fiche `docs/schalter/ressourcen-zuweisen-ab-heute-1223.md`) · aucune migration. **À réunir avec `c4/app-projekte-1223`** : la Kaution (« 1.250 » lu 1,25) est corrigée là-bas, pas ici.

39 défauts trouvés et corrigés (17 + 10 + 12). Tableau, preuves et images : `inventaire/A4-RESSOURCEN.md`.

**Ce que les gens voient de nouveau**
- Fuhrpark : une voiture attribuée jusqu'à une date le dit, « bis 25.12.2026: Name ». Avant : « niemand zugeordnet » et « frei ».
- Fahrgemeinschaft : un trajet « Problem » montre son motif, et le Zwilling ne dit plus « Alle … passen ».
- Unterkunft : une personne logée pour une partie de ses jours le voit écrit, avec le premier jour sans lit.
- Kraftstoff : la section « Tatsächlicher Verbrauch — von Tank zu Tank » apparaît, dès qu'un véhicule a deux pleins avec le km-Stand. Elle existait mais restait toujours vide. Réparée sans clé ; si le Chef préfère une clé, le dire.
- Kraftstoff, Zuordnung : le motif dit « Ziel der Fahrt » quand il n'y a pas de Schicht.
- Material : une Rückgabe se laisse freigeben quand la sortie ne porte que le nom. Lager-Abgleich : « reicht · danach noch 2 Stück ».
- Mitarbeiter, « Mein Material » : plus de « Alles sauber zurück. » quand il reste du matériel ; pourquoi un bouton est gris est écrit.

**Clé éteinte = comme avant. Allumée :** « Zuordnen » et « zuweisen » commencent aujourd'hui, plus au lundi passé.

**Tests**
- Au commit c85b4d3d7e1, **en cours** : les cinq modules entiers, zwillingRegler et 274 fichiers de garde. Le résultat suit ici.
- Au commit d'avant (5c8c391b2d1), avec les fichiers qui citent les écrans touchés : Unterkunft 3 180 verts, 1 rouge corrigé depuis et rejoué vert. Fuhrpark et voisins : 3 196 verts, juste avant ce commit.
- v2 entier, au commit 125553b22e0 : 9 029 verts, 18 rouges. 9 sont rouges aussi sur la base (`lage-desktop-1221`, `ueberwachung-r8`). 9 sont verts rejoués seuls (`c2-cles-2bis`, `registre-1217`, `perf-lauf-worker`, `zugang-c1`) : fichier temporaire disparu ou machine trop chargée.
- Rouges aussi sur la base : `n301`, `k713-1215`.
- Des textes attendus par des tests ont changé avec l'écran. Quatre gardes « ligne à ligne » portent un complément nommé A4 : `sget-ehrlich-1219`, `lexoffice-tab-1212`, `kein-falsches-gruen-1219`, `kein-falsches-gruen-basis-km-1219`.
- Pas joué : la suite entière du dépôt, la vraie base, les autres profils.

**À trancher**
1. Allumer `ressourcen:zuweisen_ab_heute_1223` ?
2. Unterkunft : « Neue Anfragen von Mitarbeitern (32) » compte des besoins du plan, personne n'a demandé. Dire « Eingeplant, noch ohne Unterkunft » ?
3. Fahrgemeinschaft : « durchgeführt » est permis à midi pour un trajet de 22 h. L'heure doit-elle compter ?
