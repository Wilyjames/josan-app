# HF-TEXTE · mission « ce qui est caché » (DOK, 14.12.2026 ~09:05Z) — ordre de la propriétaire : « donne ce travail à une autre fenêtre »
Source : travail/Z1/CACHE-PAR-Z1-1214.md (a5dd88c610), points 2 et 3. LECTURE + CAPTURES SEULEMENT : aucun code, rien posé, aucune clé.

## Point 2 — montrer à la propriétaire le Regler › Übersicht › « Erweitert » et le Netz-Cockpit
- Code = PROD dfa3a8d662 (worktree détaché ; pas ta branche). Outil : src/__tests__/integration-ecrans-1213/browser/rundgang.mjs
  (app construite, PGlite, données inventées), `--konto chefin`, `--schalter "$(cat CARTE-PROD-1214-0740Z.schalter.txt)"`
  (fichier : travail/DOK/ sur ce bus ; les 1580 clés de la carte prod relevée à 07:40Z), `--erkunden` d'abord pour les libellés.
- Écrans : (a) Netz-Cockpit (Abläufe · Netz) tel qu'il est en prod, avec la ligne-renvoi « Die Einstellungen des Netzes … stehen
  jetzt im Regler » ; (b) Regler › Übersicht, section « Erweitert: Einstellungen des Netzes » REPLIÉE ; (c) la même OUVERTE
  (« Erweitert öffnen ») avec les 5 cartes : Steuerung, Verbindungen, Höchstlast je Funktion, Kanal und Ruhezeiten, Pause.
- 1440 et 390, clair et sombre. Mesures : débordement, texte technique, <select>, date native, erreurs console.
- Rendu : captures sous travail/HF-TEXTE/cache-1214/ + CACHE-1214.md : pour chaque écran, où on clique pour y arriver
  (chemin exact), ce que fait chacune des 5 cartes en une phrase simple, et la question à la propriétaire :
  « Die 5 Karten zurück ins Cockpit, oder im Regler › Erweitert lassen ? » (elle décide ; on ne change rien avant).

## Point 3 — préparer l'annonce du retrait de l'ancien chemin (zwilling:alt_rueckbau_1213, « an » en prod)
- Lire l'en-tête et la fiche de la clé (docs/schalter/…alt-rueckbau…, code à dfa3a8d662) et le concept (étape 8, règle M4.8 :
  « une semaine sans erreur, annoncé avant »). Écrire dans CACHE-1214.md, en français simple, 10 lignes au plus :
  ce qui a été retiré (Kompass, bande « Josan denkt mit », « Meine Schritte », moteur des Abläufe ne décident plus qui reçoit quoi),
  ce qui décide maintenant (le catalogue), ce qui n'a PAS changé (paie et absences sur l'ancien chemin), depuis quand c'est allumé,
  et comment revenir en arrière (la clé). Aucun chiffre non mesuré ; chaque chiffre avec sa source.

## Règles
Les règles dures habituelles (paie intouchable ; App.jsx et AssistentFrage.jsx sans ligne ; pas de git add -A/. ; pas de stash,
--no-verify, force-push, PR ; aucun nom réel ni secret ; TZ UTC et Berlin si tu lances des bancs). Pousse seulement sous travail/HF-TEXTE/.
