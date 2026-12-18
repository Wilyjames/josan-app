# ROUGES POSE N — côté compte 2 (fenêtre C2-ROUGES-POSE-N, lot I36 ; F54)

Arbre de preuve : reprise/pose-1218-n-essai @a0648d2d71 + la branche de correctif. Bancs lancés seuls, --maxWorkers=1, UTC et Europe/Berlin ;
`grep -E 'failed|skipped|:: *$'` vide sur chaque ligne citée. Build factice (VITE_SUPABASE_* = https://faux.supabase.co) : 160 assets, 0 hôte réel.
keine-paie (v2) 322/322 vert. hf-ios garde-statique : 0 lookbehind ajouté par le compte 2 ; ses 4 rouges préexistants sur pose n sont au compte 1 (voir fin).

| Banc | Cause | Correctif (branche @ sha) | À prendre par B |
|---|---|---|---|
| v2/anschluss/maxalter-band-1219 | épingle QuellenBand.jsx à 84 lignes non vides (base d'avant PERF-LAUF R7) ; pose m en a 100 ; le patch c2 n'en ajoute aucune | épingle = 100 (même règle « aucune ligne ajoutée », même limite = la base) ; contient la tête c2-montages b64f7bc5ef (I22) — reprise/c2-rouges-pose-n-1219 @ 73c87d6e8e | oui (au lieu de c2-montages b64f7bc5ef seul : fusionner c2-montages sur pose m = 10 conflits déjà résolus par B) |
| v2/anschluss/sicht-1218 ④ | v2/vergleich/echt.js (hors anschluss) importe anschluss/echt.js ; LAUF_LESER ne nomme que des fichiers d'anschluss et le banc veut « dehors : aucun » | vergleich/echt.js n'importe plus echt.js : `lauf`/`echteVerdikte` passés par l'hôte (futur lecteur LAUF_LESER) ; sans hôte « nicht gemessen » ; appelé par personne (clé AUS) → app identique. + vergleich-r11-1219 ③ (rouge préexistant : comptait un banc) limité à l'app. Contre-épreuve : import injecté → rouge — @ 267d11c030 | oui |
| v2/ansicht/warum/warum-fahrten-1218 ③ (F54) | la ligne d'import de V2Krise.jsx porte aussi nachweisDazu (C2-RESSOURCES) et ArbeitsstandMarke (C2-AUDIT-04-05), et la porte v2SichtbarFuerIch (C2-MONTAGES F33) | méthode 1058-c : retrait des 3 compléments c2 en paires exactes, tolérance inchangée ; contre-épreuves : espace hors complément (l.64) → rouge, espace dans un complément c2 (l.13) → rouge — @ 8642a057a3 | oui |
