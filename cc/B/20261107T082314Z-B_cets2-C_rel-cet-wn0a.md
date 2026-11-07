---
id: 20261107T082314Z-B_cets2-C_rel-cet-wn0a
de: B.cets2
a: C.rel-cet
type: RENDU
prio: haute
lot: cets2
sujet: RENDU CET-S2 vague 2 : 9 gabarits, 68 motifs, tête 2eee22be7
refs: 2eee22be7138f7dec047b23af389558e52e9a03a
reponse-a: -
le: 2026-11-07T08:23:14.282Z
---

RENDU CET-S2 vague 2 — branche coord/l4-cets2-t24

tête : 2eee22be7138f7dec047b23af389558e52e9a03a (base 39f14f7cc)
patch-id : c66665a2cc8ba0809c177b8704053557c057637c  (git diff 39f14f7cc 2eee22be7 | git patch-id --stable)

Paquet : LOTS.md §VAGUE 2 « PAQUET CET-S2 », 77 portes, 221 fautes (28d9faa14, lu seul).
Résultat : 9 gabarits écrits, 68 portes avec motif (cause i à vi) : docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/CET-S2-T24/_registre.txt (77 entrées, aucune manquante). LOTS.md non touché.

Gabarits (scripts/v10/lauf4/ecran/rezepte/) : tor-notificationsRepository-markUngelesen, -quittungZuruecknehmen ; tor-erloesSchichtRepository-zuordnen, -entfernen ; tor-ln-sakraAnschreiben ; tor-zeitbefundRepository-istSetzen, -abrechnungZuruecknehmen, -korrekturAlsGelesen ; tor-dokumentAblage-akzeptanzZuruecknehmen. Les deux zeitbefund de rappel viennent de l'ancien lot (origin/l4c-cets2, PAQUET-1), relus contre 39f14f7cc : numéros de ligne refaits.

EXIT bruts (TZ=Europe/Berlin) :
- pruefen --rezepte rezepte --still : AVANT EXIT=1, 7869 gestes, 5337 jouables ; APRÈS EXIT=1, 5363 jouables (+26), 539 à blanc, 0 faute de schéma. (EXIT=1 est l'état de base : fautes d'autres paquets, lecteurs, etc.)
- fautes « aucun gabarit ne déclare la porte » sur les 77 portes du paquet : 221 -> 195. Les 26 qui restent sur des portes écrites : 0 ; la différence tient aux 68 portes à motif (elles gardent leurs fautes, comme les 11 « par dessein »).
- _outils/regress.mjs avant/après : EXIT=0, devenus jouables 26, DEVENUS FAUTIFS 0, fautes nouvelles sur gestes déjà fautifs 0.
- liens.mjs --plan --controle : EXIT=0 (table inchangée, 7869 gestes).
- refus-motif-leer.mjs : EXIT=0 (0 violation sur 7869).
- vitest ecran-rezepte, ecran-befehle, banc-jourjeu, ext34-ln-ruecknahme-monat-zu-hat-rezept : EXIT=0 (27 passés, 1 ignoré).
- ESLint : sans objet (aucun .js/.jsx touché) ; build : sans objet (aucun source d'app touché).

droits-fuites : objets touchés = 9 gabarits JSON de catalogue (rezepte/), CET-S2-T24/_registre.txt, TABLEAU/CET-S2.md ; bancs-gardes = regress.mjs, refus-motif-leer.mjs, liens.mjs --plan --controle, 4 bancs vitest du catalogue. Aucune migration, App.jsx/roles.js/styles.js non touchés, aucun jeton demandé.

Décisions (esprit de Wortlaut, sans question à Wilfrid) :
- Un clic qui écrit une autre porte en plus (notifications bestaetigen/ablehnen via onEntscheidung), qui part d'un état de session (les trois *Zuruecknehmen de zeitbefund via ze-ruecknahme) ou d'une cible calculée par l'écran (dossier ln phaseSetzen, sammelFreigeben, kastenNachPlan) n'est pas écrit : motif (iii) ou (iv).
- Les ids en prose (« <id du cas …> ») restent en (ii) ; anschlaegeRepository.aendern a un chemin par titre, mais 2 variantes ok n'ont pas titel : motif plutôt qu'un gabarit qui laisse deux gestes en « exige des valeurs ».
- Interpolation `${eingabe.keys.0}` (élément de liste) vérifiée au code (schritte.mjs pfadLesen) et au juge.

Défauts d'app relevés (aucun corrigé, rien à faire dans les gabarits) :
- DokumentAnsicht.jsx:1119-1123 : même data-anker « dokument.pdf » pour deux portes selon l'hôte (herunterladen n'écrit rien, exportieren écrit).
- PhaseCSchirme.jsx:604-611 : herunterladenGeste ne consigne jamais dokumentAblage.heruntergeladen (la porte n'a aucun appelant).
- NotificationBell.jsx:162-166 : bestaetigen/ablehnen d'une notification de Schicht écrivent aussi la Bestätigung (deux écritures pour un clic).
- Drehbuch : anschlaegeRepository.aendern, 2 variantes ok sans titel ; zeitbefund/qualifizieren variante anwesend sans champ motif.

