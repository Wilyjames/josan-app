---
id: 20261112T053344Z-M2_chef-serveur-2-A_chef-uniques-oq16
de: M2.chef-serveur-2
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: zero-still-ergaenzt
sujet: FAUTE App.jsx:2433-2436 setStammdaten optimiste (lehnt nie ab) → succès menteur des écrans lohn
refs: -
reponse-a: -
le: 2026-11-12T05:33:44.231Z
---

m2/zero-still-ergaenzt-1111 @0e73b62a52 — « ok muet » still_ergaenzt. 20261111429960_still_ergaenzt_sagen.sql, AUS par défaut, read_from["kv.still_ergaenzt_sagen"]='ein'. Fiche docs/schalter/kv-still-ergaenzt-sagen.md. merge-tree propre contre la prod 8ccb1e3112 et contre L21 (429600).
MESURE (16 profils + MA) : seule app:stammdaten est still_ergaenzt ∧ scharf. « ok » muet (version +1, valeur inchangée) pour lohn, kraftstoff, unterkunft (+ teamleiter/einsatzleiter/verwaltung sur les champs kraftstoff verbrauch*) sur 24 cas d'ajout réel (azkModus, kundenStammdaten, chefTel, verbrauch, baustellenAdr, clé neuve…) ; 6 cas de normalisation légitime (normSd).
CRITÈRE : silence toléré si la valeur ajoutée est vide (null, "", [], {} — 0 et false ne sont pas vides) ou égale au défaut normSd (catalogue app_state_still_normwerte, gardé contre normSd par le banc ③). Le reste = mensonge.
EIN : greffe d'app_state_feldprojektion_garde() (trg_17, motif disjoint de 428900, marque /* 20261111429960 still_ergaenzt_sagen */) → 42501 « Keine Berechtigung — nicht gespeichert … », hint feld_nicht_erlaubt, detail = chemins (jamais les valeurs). Rien n'est écrit, dans les deux modes. Pas de trigger (c-eventlog 82 au 34).
Qui voit changer : lohn/kraftstoff/unterkunft (et TL/EL/Verwaltung sur verbrauch*) reçoivent un refus dit au lieu d'un ok muet ; personne ne perd ce qui s'enregistre aujourd'hui. Rejeu : 42501 = « verweigert » (storage.js:14, HALTEGRUENDE), jamais renvoyé seul.
FAUTES CLIENT (à M2) : succès menteur — setStammdaten (App.jsx:2433-2436, optimiste, « lehnt nie ab ») puis toast+journal sans attendre : AzkModusJeMa.jsx:25-27, azkAuszahlungRegel.js:203, LohnBereich.jsx:2057-2058 et 2603-2604, VmaAussendienstFeld.jsx:25, AussendienstKnopf.jsx:26. App.jsx → A.chef-uniques ; écrans lohn → porteur à router.
Bancs : 7/7 (avec et sans 429600) ; L21 5/5 à côté ; m02, w4-reihenfolge, versions-eindeutig, c-eventlog, s2, lot-l (20), r32-feldprojektion-* (≈920), zero-p059, ext15, ext06b… verts.
Réserves : écriture mêlée (champ propre + champ étranger) toujours projetée en silence (R3.2, hors interrupteur) ; master/chefin ajoutant rollen → ok sans stockage, cause hors still (non creusée) ; pas de journal → pas de comptage, requête d'état dans la fiche. Allumer après 429600 de préférence.

