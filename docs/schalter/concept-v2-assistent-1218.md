# concept:v2_assistent_1218 — V2 · Josan-Assistent lit le modèle V2 (plan 1217, fenêtre V2-RACCORD, concept 15.3)

**Clé** : `read_from["concept:v2_assistent_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/anschluss/schalter.js` (`v2AssistentAn`). Aucune migration, aucune écriture, aucun appel réseau.

**Porte** : la liste des domaines de Josan, `aktiveDomaenen` (`src/lib/assistent/wissen/stellen.js`, ligne existante
complétée par `v2DomaeneDazu`). `AssistentFrage.jsx` : aucune ligne touchée.

**Profil** : jedes Profil, das die Ansicht „plan“ hat (Recht = Ansicht „plan“ des Profils).

**Rückweg** : clé absente ou ≠ "an" → `aktiveDomaenen()` rend la même liste (même objet) : Josan identique.

## Ce que fait la clé
- Domaine « v2_verdikte » (`src/modules/v2/anschluss/assistent.js`), droit = la vue « plan » du profil.
- Réponse en LECTURE : Schichten de la semaine, « nicht möglich », « zu bestätigen », Doppelbelegungen, par les moteurs
  V2 sur l'état que l'Assistent a déjà chargé ; question d'investissement : P0/P1 du Vergleich (Kosten nicht gemessen).
- Cadre T-D (`gedaechtnis/assistent.js` `antwortRahmen`) : date, périmètre, source, calcul, données manquantes ;
  `ausgefuehrt: false` toujours ; une demande d'action reçoit « Ausführen kann ich das nicht ».
- Limite dite : Qualifikationen et Abwesenheiten non lues → aucun verdict « bereit » ; Fahrzeug, Unterkunft, Material, Büro,
  Katalog non vérifiés. Paie : rien lu.

## R9.1 — « Personal einstellen? » (fenêtre V2, 18.12.2026 ; concept 15.3, E2-272 à E2-277)
- Question reconnue par `src/modules/v2/gedaechtnis/einstellen.js` (`istEinstellenFrage`) ; les six types du tableau 15.3
  (`FRAGETYPEN`, toujours 6) passent d'abord.
- Réponse : trois chiffres qui mesurent des choses différentes (Deckung je Funktion · V1 einzeln je Block · V2 gemeinsam),
  les dates et fonctions qui justifieraient un renfort, l'hypothèse « Bestätigungen offen », ce qui a déjà été essayé (Vergleich,
  copie) ; conclusion : « Ob der Bedarf dauerhaft ist, bleibt offen » tant que les semaines suivantes ne sont pas lues.
- Deux gestes : « Gemeinsame Prüfung dieser Woche öffnen » (Wochenplan, ancre `v2.dossier.172`) et « Als Übung öffnen (Kopie) »
  (ancre `v2.vergleich`). Une demande d'embauche « exécutée » n'est jamais faite : « du entscheidest ».
- Deckung je Funktion : aucune source dans l'état de l'Assistent → « nicht gelesen » (jamais −53 inventé).
- Droits : la 2e question est rejugée avec le profil courant (E2-272) ; sans la vue « plan » : refus, aucun lieu.

## Restes notés (ordre COORD 18:36 : pas maintenant)
- `WirktAuf.jsx` (V1) : montrer aussi une association négative et « n von m gemeinsame Wochen · kleine Stichprobe » (E2-242).
- Garde serveur du niveau 5 : aucun ajustement de seuil fondé sur moins de N paires (E2-243).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Lesen ohne Schreiben; in der Allumage-Liste (allumage-pose-l-reste.md).
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
