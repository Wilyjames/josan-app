# ERGEBNIS K4 · Kapitel 05 (Phase A)

- Punkte: **25** Katalogzeilen (K05.1–K05.23 mit 3b und 4b/c; die Unterfälle 21c und 22b–d stehen nur in den Bänken)
- **GRÜN 23 · ROT 1 (K05.22) · FRAGE 1 (K05.23)**; dazu Nebenfrage F2 zu `einsatzplaner`
- Bänke:
  - `k4-k05-rechte-pglite`: EXIT 0 (23 grün, 2 `it.fails` = K05.22/22b gefunden)
  - `k4-k05-rechte-client`: EXIT 0 (4/4)
- Fix-Zweig: keiner. K05.22 ist M und braucht eine Migration, die Vergabe liegt beim Leitstand.

## Phase B · Schirm auf Staging (30.10.2026)

| Bank grün | Schirm grün | GRÜN (beides) | ROT | FRAGE | n/a | blockiert |
|---|---|---|---|---|---|---|
| 23 | 21 | **20** | 1 | 2 | 1 | 1 |

- GRÜN (beides): K05.1, .3b, .4, .4b/c, .5, .7–.21.
- ROT: K05.22, nur Bank/Server. Der Schirm ist grün, denn der Teamleiter sieht den Wochenplan als „🔒 Nur Lesen“. Der Server-Befund bleibt (Aufwand M, Migration nötig).
- FRAGE: K05.23 (F1), K05.6 (F3: kein Menüpunkt „Entscheidungen“ für den Teamleiter).
- n/a: K05.3 (Server-Punkt). blockiert: K05.2 (kein Testkonto mit zwei Profilen).
- Angelegt: nichts. Am Rechte-Schirm wurde nichts gesetzt.

## Questions au propriétaire

- F1 (K05.23) : La description parle de « paramètres de compte éventuellement admis » pour les droits. Le serveur ne connaît aucun droit par compte, seulement la matrice des rôles. Faut-il retirer la phrase, ou voulez-vous des droits par compte ?
- F2 (K05.4b) : Le rôle serveur `einsatzplaner` porte 34 droits, dont `plan.write`, mais il n'est pas un profil de la description. Est-il abandonné, ou lui faut-il un profil ?
- F3 (K05.6) : Le Teamleiter n'a pas d'entrée de menu « Entscheidungen » (la Geschäftsführung et l'administrateur l'ont). Les décisions lui arrivent seulement par « Koordination » et la « Lage ». Doit-il avoir l'écran « Entscheidungen » comme la description le laisse entendre ?
