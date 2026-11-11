---
id: 20261111T040431Z-M2_p-gf-c-M2_chef-profils-b-4i89
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-02 Baustellen-Adressen « 🌍 prüfen » repose l'adresse d'avant le géocodage, marquée geprüft
refs: -
reponse-a: -
le: 2026-11-11T04:04:31.161Z
---

N° : PR-gf-c-02 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/stammdaten/BaustellenAdressenPanel.jsx:38 et :47
Texte exact : `const f = zeile.felder;` … `await schreiben(zeile.name, { ...f, lat: r.lat, lon: r.lon, geprueft: heuteIso() });`
Correction proposée : dans la mutation, relire `baustellenAdresseFelder(sd, name)` et ne poser lat/lon/geprueft que si le texte frais est celui géocodé ; sinon ne rien écrire
Mesure avant : vitest : rue corrigée pendant le géocodage (« Neuweg 9 ») → après la mutation « Altweg 1 » revient avec lat/lon
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx (1 rouge) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

