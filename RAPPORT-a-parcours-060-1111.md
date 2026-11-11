# RAPPORT a/parcours-060-1111 — Lohnbuchhaltung · navigation/recherche/profil/hors ligne (INACHEVÉ, arrêt sur ordre)

- Fini : parcours joué (390×844 et 1366×768), 6 fautes avec cause fichier:ligne et correction proposée → `docs/PARCOURS-1111/060.md`.
- OÙ JE M'ARRÊTE : aucun banc `*.rouge.test.js` écrit ; aucun fichier existant modifié.
- PROCHAINE ÉTAPE : écrire dans `src/__tests__/parcours-060-1111/` trois bancs rouges purs — F1 `startWacheEntscheid({bootSichtbar:true,durchNotausgang:true,offline:true})` ≠ "anmelden" ; F3 `sucheAlles("M-77",{fin, allow: DISPO_ALLOW.lohn})` sans « € » ni « offen » ; F2 rendu de la `Grenze` (FaulerBildschirm) avec `navigator.onLine=false` sans « soeben aktualisiert ». Puis instruire le calage sous horloge simulée au 31.12.
- Bancs joués : aucun banc vitest (sondes Playwright locales seulement, non commitées).
- Fautes hors périmètre : F4/F5 (Mein Konto, App.jsx), F6 (décision du propriétaire sur « Link kopieren »).
