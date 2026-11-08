# PREUVE ma-design-2 T13 — Plan/Stunden 9a4402f8a6 (inventaire MA ; C.rel-css)

App.jsx 22520 ✓. Horloge 09.11.2026 10:00.
- M1 : le Plan s ouvre sur **KW 46** (320, 390, 1440 ; avant : KW 41).
- M4 : « Urlaub beantragen » 256–468 × 46 px, centre atteint ; tap/clic → AntragModal « Urlaub / Abwesenheit · an Verwaltung », plein écran au téléphone, feuille centrée au bureau, sans défilement horizontal, lisible en sombre réel (urlaub-modal-*.png).
- nurLesen : d après le code (Stunden.jsx:281), le bouton est **rendu désactivé** (`disabled={!onUrlaub}`, onUrlaub=null), pas absent ; aucun setModal. Non vérifié dans le navigateur (viewAs demande la vue Dispo).
- M5 « wird geprüft » : absent du monde palette (aucune ligne) ; même classe de pastille « o » que « abgerechnet », vérifiée en sombre réel (≥ 4,5:1).
