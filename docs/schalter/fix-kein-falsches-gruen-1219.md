# fix:kein_falsches_gruen_1219 — jamais un vert ni un zéro inventé quand une lecture tombe (écrans non-V2)

**Clé** : `read_from["fix:kein_falsches_gruen_1219"] = "an"` — AUS par défaut (absente). Client seulement, aucune migration,
aucune écriture, aucun réseau. **Empfehlung: an** (règle du Chef « rien d'inventé »). Lecteur pur : `src/lib/keinFalschesGruen1219.js`.
Audit FAUX VERTS du 19.12.2026 (DOSSIER) sur la prod 1ec2cda549 ; même règle que `fix:kein_falscher_null_1213`.

**Profil** : Geschäftsführung und Büro-Profile mit Tagesberichte (Teamansicht, DigZw premium: Ziele, Kalender, Berichte, Lernvorschläge) und alle Konten mit Mitteilungen. Rechte unverändert, kein Lohn.

**Ce que fait la clé AN** (lignes complétées, aucune ligne ajoutée) :

| Écran | Avant (lecture tombée) | Après (AN) |
|---|---|---|
| DigZw · Ziele (`ZieleTeam.jsx` → `digzwLage.js#zieleLage`) | Stamm non lu → `funktionen = []` → « Jede Funktion hat ein Ziel », vert « Vollständig » | « Funktionen nicht gelesen », gris « Noch nichts gemessen » |
| DigZw · Kalender (`TagesberichteTeam.jsx` → `kalenderLage`) | « Noch keine Berichte im Zeitraum » | l'erreur : « Tagesberichte nicht gelesen: … » |
| DigZw · Berichte heute (`berichteLage`) | « Heute ist noch kein Bericht fällig » | « Berichte von heute nicht gelesen: … » |
| Lernvorschläge (`LernVorschlaege.jsx`) | Stamm non lu → « Keine Vorschläge — nichts wiederholt sich gerade » | « Funktionen nicht gelesen: Lernvorschläge können nicht berechnet werden. » (ou « wird berechnet » au chargement) |
| Mitteilungen (`MitteilungenZentrale.jsx`, en-tête et puce « Alle ») | une source non lue → « 0 warten », « Alle 0 » | « nicht gelesen » (rien de compté) ou « mind. n » |

**Non corrigé ici** : la carte « Übersicht » du DigZw (`uebersichtLage`) est rendue par `DigZwLage.jsx`, qui importe la paie
(fichier non ouvert) — signalé à COORD.

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « true », vide) → l'app d'hier à l'octet (banc ⑤ : `digzwLage.js`
comparé à celui de 1ec2cda549 sur les mêmes entrées ; banc ⑥ : chaque fichier touché a le nombre de lignes de 1ec2cda549 et chaque ligne changée porte la clé ou sa valeur). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Banc** : `src/modules/tagesbericht/__tests__/kein-falsches-gruen-1219.test.jsx` (UTC + Europe/Berlin).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun écran de paie n'est touché.
