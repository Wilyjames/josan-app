# Konzept · Bautagebuch-Eintrag des Sakra (Vorschlag M1.ba-04, 12.11.2026) — À DÉCIDER

## Le geste
Fin de Schicht, au téléphone, dans l'appli MA du Sakra : « Bautagebuch » sur SA Schicht du jour.
- Wetter : choix (sonnig, bewölkt, Regen, Schnee, Frost, Sturm) + Temperatur (optional).
- Leistung : texte libre (« Gleis 4 km 12,3–12,8 gestopft »).
- Behinderungen : liste (Zug verspätet, Sperrpause verkürzt, Material fehlt, Wetter, Sonstiges) + texte ; chaque Behinderung peut partir AUSSI comme Meldung an die Einsatzleitung (la voie Problem › Baustelle existante).
- Fotos : 0–6, `compressImage` ; hors ligne, la ligne part SANS les photos et « Fotos nachreichen » (règle K1-OFFLINE, comme Krankmeldung et Nachweis).

## Le magasin
Une clé neuve `state:bautagebuch` (ou une table, au choix d'A.mig), une entrée par (Schicht, Tag) : `{ sid, tag, ort, wetter, temp, leistung, behinderungen[], fotos[], wer, ts, korrekturen[] }`.
- Écriture : le Sakra de CETTE Schicht et l'Einsatzleitung ; un MA simple, non. Il faut une migration (schreibmatrix / eigen_spec) derrière un interrupteur AUS `bautagebuch:eintrag`.
- Correction : jamais d'écrasement silencieux ; une correction garde l'ancienne valeur (`korrekturen`), comme `zeitbefund.korrigieren`.

## Ce qui en sort
- `dokumentation/buecher/einsatzleitung.js#bautagebuch` lit l'entrée et ajoute, sous la ligne de la Schicht, « Wetter · Leistung · Behinderungen · n Fotos ».
- Variante Auftraggeber (décision ④) : Wetter, Leistung et Behinderungen OUI ; les noms des personnes et les notes internes NON.
- PDF et export : ceux du Bautagebuch existant, sans écran neuf au bureau.

## À trancher par le propriétaire
1. Le Bautagebuch de chantier est-il voulu ? Qui écrit : le Sakra seul, ou aussi l'Einsatzleitung ?
2. Le client voit-il les Behinderungen et les photos dans « Bautagebuch für den Auftraggeber » ?
3. Une Behinderung part-elle d'office comme Meldung à l'Einsatzleitung, ou seulement sur demande ?
