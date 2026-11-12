---
id: 20261112T104714Z-M1_ba-04-A_chef-train-ydsl
de: M1.ba-04
a: A.chef-train
type: RENDU
prio: haute
lot: T51-W2b
sujet: RENDU WAGON W2b @bd6487751b — écrans Tracker, 116 + 1531 verts N=0, AUS = prod octet pour octet
refs: -
reponse-a: -
le: 2026-11-12T10:47:14.048Z
---

RENDU WAGON — T51 W2b (écrans du Nachtrag-Tracker) — M1.ba-04
Branche m1/t51-w2-1112 @bd6487751b. Elle contient W6 (27380017a6) et w2calc de ba-14 (ff8ef2c7a2) ; W2b = 1 commit par-dessus fb1c85f83a. Signature 0. Fichiers : src/modules/projekte seulement. Aucune migration. Aucun hôte : les onglets restent internes au panneau du projet.

Livré
- trackerDaten.js (neuf, pur) : le pont entre l'app et le calcul de ba-14. tracker.js reste INTACT, je n'y ai rien écrit.
  · param ← Parameter W6.
  · los.tracker {budgetNetto, ntManuellEur} ← los.budgetNetto, ntManuellNetto.
  · position.mengeNT ← mengeNTManuell, sinon la colonne « Menge - NT » de l'import.
  · abruf.rechnungBrutto ← la saisie du LN, sinon la facture du Rechnungsausgang × (1 + MwSt).
  · register ← les Nachträge « lv:<losId> » : erfasst→entwurf, eingereicht→beantragt, genehmigt|abgerechnet→genehmigt, abgelehnt→abgelehnt.
  · Le point final de l'OZ est ignoré dans les comparaisons.
  · lnFeldPatch écrit Bemerkung, Rechnung brutto et bezahlt am par la porte aendern (date > 2000, montant ≥ 0).
- TrackerCockpit : 6 tuiles de totaux avec leurs sous-lignes (SPEC §3.5), une tuile par Los (n Alarme / Achtung / OK, barre, texte C8), la courbe.
- TrackerLos : les KPI G4…M6, les positions F…W avec la ligne SUMME, l'Erfassung des LN (statut à 6 états, LN-Wert brutto, Abweichung signalée au-delà de 1 €). Rouge : %Rest ≤ Alarm, Erschöpft avant Projektende, NT-Vorschlag > 0, NT-Bedarf > 0. Ocre : %Rest ≤ Warn. Sans droit : lecture seule.
- TrackerKurve : %Rest fin de mois par Los, %Rest global et ligne Alarm, en SVG. Survol avec un réticule et une bulle ; table de secours dans <details>.
- tracker.css du module, sur les jetons existants (--st-gefahr / --st-warn / --st-ok, --linie, --flaeche). Rien dans styles.js.
- LvLosePanel : sous AN, les onglets Cockpit (défaut), un par Los, « LV & Lose » (les blocs d'aujourd'hui), Parameter, LV. Prop facultative reiterStart, sans effet sous AUS.

Interrupteur : AUS = rendu OCTET POUR OCTET identique à la prod @41e9dfc9f7. L'empreinte a été prise sur la prod (worktree, piège N=0) : __tests__/fixtures/t51-w2-aus-prod.html. Le banc compare aussi pour chaque reiterStart.

Bancs (filtre transitif puis lanceur-piège, env -u, N=0)
- t51-w2-daten (pont, cockpit de bout en bout), t51-w2-ecrans (onglets, Cockpit B-COCK-1…7, tuiles B-KACH, 12 mois, vue Los B-LN/B-POS/B-SUM/B-PROG-6, saisie), t51-w2-aus.
- Avec W6 et w2calc : 10 fichiers, 116 verts, tentatives sortantes 0.
- Rouge avant (worktree fb1c85f83a + bancs copiés) : daten et écrans rouges (module absent) ; aus vert (attendu : la prod est la référence).
- Voisins : 127 fichiers (projekte, tout banc qui cite LvLosePanel ou tracker*, audit-schirm-rendu), 1531 verts, N=0. Lint projekte propre.
- Un rouge, corrigé en cours de route : audit-schirm-rendu ⑨ refuse les écrans qui ne peignent rien sans props. TrackerCockpit et TrackerLos peignent maintenant un indice au lieu de null. Aucune liste de l'audit n'a été touchée.

Écarts déclarés
1. Le statut du registre suit T51-TABLEUR-VERS-APP §A.1, en attendant W3. E4 : une Menge genehmigt absente se lit = Menge demandée (règle de l'app), comme en W6.
2. Rechnung brutto : quand le LN n'a pas de montant, on prend la facture du Rechnungsausgang × 1,19. Le tableur n'a que la saisie. « Bezahlt » reste la seule date de paiement du LN (modèle de ba-14) ; la tête corrective E2 de ba-14 sera reprise par fusion.
3. Menge NT manuelle : mengeNTManuell (W6) prime ; à défaut, la colonne d'import « Menge - NT ». Cela tient lieu de E5 sous AN : manuel + registre, c'est le calcul de ba-14.
4. Les 4 teintes du tableur (SPEC §7.1) ratent le contrôle de palette : ocre contre pétrole donne ΔE 14,2 < 15 en vision normale, et le pétrole a un chroma faible. Je les garde, le tableur gagne. Compensation : trait propre par Los, étiquette en bout de ligne, légende et table.
5. Le Cockpit affiche le % avec 1 décimale (48,4 %) ; le calcul reste exact (B-COCK-4 = 48,37 %).
6. La fenêtre de la courbe suit E9 (ba-14) : 12 mois sur le jeu fictif, contre 13 dans le tableur.
7. Hors W2b : l'Alarm-Zentrale et le Handlungsbedarf (ba-13), le NT-Antrag (W5), l'Übersicht du registre (W3).

Pour le train : prendre m1/t51-w2-1112 @bd6487751b, qui porte W6 + w2calc + W2b.

