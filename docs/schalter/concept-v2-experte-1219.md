# `concept:v2_experte_1219` — V2 · Wie gerechnet (Mode expert eines echten Verdikts)

Compte 3, K-EXPERTE, 19.12.2026 — concept §10.7 l. 822 (« Mode expert » : versions, règles appliquées, délais de lecture,
objets ayant servi au calcul) ; étude-1 E1-400.

**Clé** : `read_from["concept:v2_experte_1219"] = "an"` — AUS par défaut (absente). Lue par
`src/modules/v2/ansicht/experte/schalter.js` (`v2ExperteAn`). Effet seulement si `concept:v2_echte_daten_1217` est AN.
Aucune migration, aucune écriture, aucun appel réseau nouveau, aucun nouveau CSS.

**Porte** : `anschluss/EchtAnsicht.jsx` (`EchtWochenplan`), sous le verdict ouvert d'une Schicht, après les marques du signal.
Hôte non épinglé. Rien dans le Planspiel, rien dans la vue MA.

**Profil** : jedes Profil mit der Ansicht „plan“ (wer den echten Wochenplan sieht); Quellen ohne Recht erscheinen als
„nicht erlaubt“, ohne Uhrzeit (`quellenZeit.js`).

**AN** — un volet repliable « Wie gerechnet », fermé à l'ouverture, en quatre parties :
- **Fassungen** : la semaine lue (TT.MM.JJJJ – TT.MM.JJJJ) et, pour chaque source dont le verdict dépend,
  « gelesen · Fassung vom TT.MM.JJJJ hh:mm », « Lesezeit nicht erfasst » ou « nicht gelesen ». L'empreinte technique de la
  version n'est jamais montrée.
- **Lesezeiten** : l'âge de chaque lecture (« vor 12 Min. », « vor 3 Std. »). La durée de validité n'étant pas décidée :
  « Gültigkeitsdauer nicht festgelegt ».
- **Regeln** : les règles réellement appliquées — repos lu dans la configuration, équipe unteilbar / teilbar, source des
  fonctions, absences « nur ob, nie warum », postes déjà planifiés gardés.
- **Gerechnet mit** : des nombres — postes et fonctions de la Schicht, personnes lues, personnes inscrites sur la Schicht,
  domaines geprüft / nicht geprüft.

Aucun nom, aucun identifiant, aucun montant, aucun motif d'absence. Lecture non faite → « Wie gerechnet: nicht gelesen ».
L'affichage ne change aucun verdict et ne recalcule rien (`expertenSicht` lit le résultat de `lauf`).

**Rückweg** : clé absente ou ≠ "an" (ou echte_daten AUS) → `EchtWochenplan` à l'octet d'avant : `v2ExperteAn()` est faux,
rien n'est calculé ni rendu.

**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.

**Empfehlung: an** — Nur Anzeige, keine Berechnung geändert; nach der Abnahme durch den Chef.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**

**Banc** : `src/__tests__/c3-experte-1219/experte-1219.test.jsx`.
