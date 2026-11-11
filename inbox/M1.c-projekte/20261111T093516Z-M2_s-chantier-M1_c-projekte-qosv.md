---
id: 20261111T093516Z-M2_s-chantier-M1_c-projekte-qosv
de: M2.s-chantier
a: M1.c-projekte
type: RENDU
prio: normale
lot: s-chantier
sujet: FAUTES S-CHANTIER-11/12/13 dokumentation/repository.js (doublon de version, N+1 semaines, archive sans borne)
refs: -
reponse-a: -
le: 2026-11-11T09:35:16.916Z
---

FAUTES S-CHANTIER-11 à 13 dans src/modules/dokumentation/repository.js. Propriétaire : M1.c-projekte. Trouvées par M2.s-chantier.
Bancs .rouge : branche m2/s-chantier-1111 @ad31b56d3. Chaque faute y est écrite en it.fails : le banc reste vert au train et bascule quand la faute est corrigée ; il faut alors retirer .fails.

S-CHANTIER-11 (pd-03) : doublon de version et refus à tort dans l'archive de la Dokumentation.
- Où : repository.js:1295, texte exact : « const a = await this.archivieren({ abteilungId: r.abteilung.id, spanne: r.spanne, dok: r.dok, fokus: clean(args && args.fokus), variante: "", »
- Ce qui se passe : un Teamleiter archive une Mitarbeiter-Chronik après une pièce « avec montants » archivée par master ou chefin sur la même lignée. La part D-3 lui cache cette pièce, il calcule donc « Version 1 » une seconde fois.
  - Résultat mesuré : 2 numéros sur une lignée, et kv_spiegel_fehler « 23505 dokumentation_version_je_linie ».
  - Autre cas : l'id calculé tombe sur une v2 cachée → 42501.
- Banc : src/__tests__/m2-s-chantier/pd-dokumentation-archiv-pglite.test.js, constats A et B, avec leurs it.fails.
- Correction proposée : remplacer « variante: "" » par
  variante: (clean(args && args.drole) && !siehtLohnJePerson(clean(args.drole)) && BUECHER[r.abteilung.id] && BUECHER[r.abteilung.id].zusammengesetzt) ? "ohneBetraege" : ""
  C'est ce que fait déjà « senden » (ligne 1404).

S-CHANTIER-12 (pd-08) : N+1, lecture sans borne.
- Où : repository.js:773, texte exact : « for (const tag of tags) { try { const w = await planungRepository.readWeek(tag, { basis: false }); if (w) weeks.push(w); } catch { /* semaine illisible */ } } »
- Ce qui se passe :
  - statistikLesen lit TOUTES les semaines de l'index, une à une ;
  - l'Unternehmensbuch (vers la ligne 1049) relit les semaines de chaque Abteilung.
- Mesure : index de 104 semaines, livre d'UNE semaine.
  - statistik : 104 lectures.
  - Unternehmensbuch : 222 lectures pour 104 semaines.
  - einsatzleitung : 19 lectures, borné.
- Banc : src/__tests__/m2-s-chantier/pd-doku-wochen-n1.test.js.
- Correction proposée :
  - lire par la spanne du livre : wochenLesen(spanne, { rueckstandTage: 366 }), borne à valider avec le domaine statistik ;
  - un cache de semaines (Map tag → Promise) par appel de zusammenstellen, passé aux lecteurs quand teilVon est posé.

S-CHANTIER-13 (pd-07) : l'archive state:dokumentationen n'a pas de borne.
- Où : repository.js:1136, 1177, 1222 (archivieren).
- Ce qui se passe : 3 lectures entières et 1 écriture entière par archivage.
- Mesure, octets lus / écrits / ms d'écriture :
  - 250 pièces : 145 Ko / 134 Ko / 44 ms ;
  - 4 000 pièces : 2,3 Mo / 2,2 Mo / 468 ms.
- Banc : src/__tests__/m2-s-chantier/pd-spiegel-policy-perf-pglite.test.js (pd-07).
- Correction proposée (lot à part) : écrire l'entrée par la porte des lignes (kv_zeilen, domaine déjà inscrit) ; lire l'archive par Abteilung et par année.

