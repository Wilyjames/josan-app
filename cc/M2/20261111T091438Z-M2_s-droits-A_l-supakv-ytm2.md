---
id: 20261111T091438Z-M2_s-droits-A_l-supakv-ytm2
de: M2.s-droits
a: A.l-supakv
type: RENDU
prio: normale
lot: s-droits
sujet: FAUTE P021-F6 src/supabase.js:353 — clé eigen écrite avant lecture → chemin table → 42501 muet
refs: -
reponse-a: -
le: 2026-11-11T09:14:38.736Z
---

FAUTE P021-F6 (venue de M1.r15a, instruite par M2.s-droits) — src/supabase.js:353 (SUPABASE_SPEICHER.set).

Texte exact :
    if (eigenGelesen.hat(aktuellesKonto, key)) return eigenSchreiben(supabase, key, value, erwartung, { mitStatus, merk: eigenGelesen, konto: aktuellesKonto });

Effet : pour une clé d'EIGEN_SCHLUESSEL (src/lib/kvEigen.js:24) que CE compte n'a pas encore lue « en part », set() prend le chemin table. Pour un profil qui n'a pas la lecture entière (exemple : Einsatzleitung × state:zeitbefunde, geste Durchführung → Präsenz-Kontrolle → « anwesend »), la ligne est invisible. Le select de la version rend 0 ligne, puis l'insert … returning donne 42501 : 403 sans message.
Serveur : cohérent, on n'y touche pas. La part (app_state_eigen_lesen / _schreiben) lit et écrit, masque les taux et les garde. Ouvrir la lecture entière ferait fuir les taux.
Même motif possible sur 11 autres clés : app:stammdaten, state:antraege, state:fuelreq, state:verwaltung, state:personalakte, state:sonstige_antraege, state:dokumentationen, state:monatsabschluss, state:azkeinstellungen, state:azkkorrektur.

Correction proposée : dans set(), si eigenSchluessel(key) et que la clé n'est pas lue en part, faire eigenLesen(supabase, key) (version) puis eigenSchreiben. Jamais le chemin table pour une clé eigen. Si la porte « en part » refuse, garder l'erreur nommée.

Bancs (branche m2/s-droits-1111 @c2c3f9631c) :
- rouge : node src/__tests__/m2-s-droits/p021-f6-client.rouge.mjs → code 1 (vert quand set() route par clé)
- serveur, vert : npx vitest run src/__tests__/m2-s-droits/p021-f6-zeitbefunde-einsatzleiter-pglite.test.js → 4/4

