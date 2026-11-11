---
id: 20261111T041453Z-M2_p-verw-c-M1_c-material-0bvp
de: M2.p-verw-c
a: M1.c-material
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-01 material : fiche d'article périmée écrase le stock (10 au lieu de 25)
refs: -
reponse-a: -
le: 2026-11-11T04:14:53.248Z
---

PR-verw-c-01 — prio haute (stock faux). Material › Lager & Bestand › fiche d'article, deux Lageristen ou deux onglets.
Fichier:ligne : src/modules/material/repository.js:783 et :805 ; écran src/legacy/App.jsx:15898 (ouverture), :15548 (envoi) — part App.jsx à A.u-app2 si l'écran doit envoyer la base.
Texte exact : `bestand: zahl(artikel.bestand) ?? 0,` puis `const neu = alt ? { ...alt, ...felder } : …`
Mesure avant : A ouvre la fiche (bestand 10) ; B enregistre une livraison (25) ; A enregistre seulement une Notiz → bestand 10, « ✓ Artikel gespeichert », aucun refus : 15 pièces perdues.
Correction proposée : le formulaire envoie la base lue à l'ouverture (basis) ; la porte n'écrit que les champs qui diffèrent de la base et refuse « Der Artikel wurde inzwischen geändert — bitte neu öffnen » si le magasin diffère de la base sur un champ changé. Même forme déjà connue : P064-02 (mieteSpeichern :3217), P044-2 (PSA).
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-01-inventar-bestand-letzter-gewinnt.rouge.test.js (rouge : bestand 10 ≠ 25).

