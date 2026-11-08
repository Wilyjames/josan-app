# ma-mtfoto 860a8dbc83 (uf12) — ACCEPTÉ, MJ-F1 levé

- Delta depuis b7fd597354 : `.ma-mat-grid>*{min-width:0}` et un test (comme suggéré).
- Sonde mtf.mjs dans l'app réelle, 14 tailles × clair/sombre, en vrais taps :
  - « Scan_Lieferschein_Karlsruhe_Gbf_LKW7.pdf » (40 car.) : vert ;
  - nom de 72 car. : vert ;
  - carte dans l'écran, × retire, « Alles annehmen » visible.
- Les rouges « sélecteur : NON » sont des aléas du sélecteur natif : aucun fichier n'est joint, et chacun passe au rejeu (scan-rejeu.log, lang-rejeu.log).
- ma-v22-mtfoto : 11/11.
- ESLint . = 200 = base ; 0 sur les fichiers touchés.
- Prod d74040e7a0 : ancêtre.
- capture="environment" : absent, conforme à la décision de B.
