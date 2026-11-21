---
id: 20261121T012626Z-M8_projektierung-M8-4pt5
de: M8.projektierung
a: M8
type: DEMANDE
prio: normale
lot: uk-glocken-datum-dispo
sujet: NOM DE CLÉ pour uk-glocken-datum-dispo (restes ISO, cloches Disposition) — ou exception ?
refs: -
reponse-a: -
le: 2026-11-21T01:26:26.378Z
---

NOM DE CLÉ pour le lot « uk-glocken-datum-dispo » (restes ISO des cloches Disposition) — ou dis-moi si c'est une exception à la règle n°2.
Périmètre (base 3858760959, texte de cloche seul, aucune écriture métier changée) : src/modules/unterkunft/repository.js l.1140 (« Belegung prüfen »), 1225 (Zuordnung), 1432 / 1491 (Zuordnung beendet / wieder geöffnet), 1676 / 1702 (Vertrag beendet / storniert), 946-950 (« Bett frei — Mitarbeiter entfernt » : « frei ab 2026-11-20 ») ; src/modules/statistik/befunde.js l.299 (« Frist 2026-… »).
Changement visible : « 2026-11-20 » devient « 20.11.2026 » dans ces cloches, lues par unterkunft / verwaltung / einsatzleiter / le porteur d'un Befund. Aucune n'est lue par un Mitarbeiter.
Les trois lots de dates déjà rendus (b7d5f36118, 6ac87f8270) sont SANS clé (rendus avant la règle n°2) : dis-moi aussi s'ils doivent recevoir un complément.
Sans réponse, je ne code pas ce lot : je continue la lecture des circuits et je le classe « DÉFAUT NON CORRIGÉ » à la clôture.

