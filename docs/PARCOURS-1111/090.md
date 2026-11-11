# PARCOURS 090 — Material / Lager · Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf (WIP, arrêté sur ordre)

**OÙ JE M’ARRÊTE (arrêt sur ordre du coordinateur) :** une faute trouvée (P090-01), banc rouge, cause et correction décrits ; restent à jouer : deux onglets, minuit / fin de mois, réglages (zoom, « Nach Nutzung ordnen »), saisies fausses du profil.

Local seulement : build de prod, monde de banc `scripts/r33/boot-bank/welt.mjs`, Playwright réseau coupé hors 127.0.0.1, compte `p-rolle-material@bank.test`, bureau 1366×768 et téléphone 390×844.

| id | gravité | écran et geste | obtenu → attendu | cause | correction proposée | domaine | banc |
|---|---|---|---|---|---|---|---|
| P090-01 | MAJEUR (droits, données personnelles) | Ctrl K › « Urlaub », « krank » | ligne grisée « Dorian Hellmann — urlaub · Urlaub: Familienfeier », « … — krank · Krank 2026-11-11 » lisible par le Lagerist, qui n'a ni `antr` ni `abwesenheiten` → aucune ligne Antrag | `src/lib/globalSuche.js:208-214` ajoute l'Antrag même quand `ersteErlaubte(allow,"antr")` vaut null | l.209 (une pour une) : `for (const a of (ersteErlaubte(allow, "antr") ? antraege \|\| [] : [])) {` — à trancher par le propriétaire si la règle ④ de n281 (factures grisées « pour situer ») doit valoir aussi pour les Anträge ; ma recommandation : non (santé, DSGVO) | navigation (lib) | `src/__tests__/parcours-090-1111/p090-01-lupe-antraege-ohne-recht.rouge.test.js` (2 rouges voulus, 3 témoins verts) |

## Gestes joués sans faute
Connexion bureau (6 s) et téléphone ; menu (15 entrées, aucune Verlauf/Papierkorb/Personal) ; liens directs /verlauf, /papierkorb, /stamm, /dokumente → accueil (règle du 05.11) ; loupe : « Verlauf », « Papierkorb », « Lohn », « Fahrzeug », emoji → « Nichts gefunden » ; « Material », « Lager », « Akte » → matériel et écrans permis ; Mein Konto lisible, rôle « Materialwirtschaft » ; retour arrière navigateur cohérent ; rechargement → Lage ; téléphone sans débordement (scrollWidth 390) ; hors ligne : bandeau « Kein Netz », Material / Material-QR / Mein Konto en cache, loupe hors ligne marche, « Speichern » du nom hors ligne mis en file puis écrit au retour du réseau (relu en base).

Déjà trouvés par 070/100 et revus ici (non dupliqués) : écran hors cache hors ligne → « Neue Version verfügbar » (Abweichungen) ; « Mein Konto » groupé « TEAM » dans la loupe ; Profil/Passwort/Einstellungen introuvables à la loupe.

## Non joué (arrêt sur ordre du coordinateur)
Deux onglets, minuit/fin de mois, réglages zoom/« Nach Nutzung ordnen », saisies fausses du profil (couvertes par 010/070/100 pour d'autres profils).

## Bancs
`npx vitest run src/__tests__/parcours-090-1111/ --maxWorkers=4` → code 1 (ROUGE VOULU). Aucun fichier existant modifié.
