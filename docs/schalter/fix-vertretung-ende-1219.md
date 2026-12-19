# `fix:vertretung_ende_1219` — la vue V2 d'une suppléance s'arrête à sa fin réelle

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Büro-Konto als Vertretung eines abwesenden Profils: V2-Ansicht mit dessen Rechten nur bis zum Ende der Vertretung, ohne Beträge. Server-Rechte unverändert.

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = le comportement d'aujourd'hui : le lecteur V2 (`src/modules/v2/anschluss/sicht.js#aktuellerLeser`)
  ne connaît que les droits du profil de la personne ; aucune lecture de la suppléance, même objet lecteur.
* A56 (plan 1217, 19.12.2026, fenêtre V2-SELBST ; AUDIT-11 §11 n°29). Module : `src/modules/v2/anschluss/vertretungSicht1219.js`.
* Source serveur : `public.zwilling_vertretung_bis_lesen()` (migration `20261219620000_zwilling_vertretung_bis.sql`,
  lecture seule, Büro seulement, sinon 42501) → `[{profil, durch, datum, bis}]` ; `bis` = premier jour (Berlin) où le
  profil remplacé n'est plus absent, `null` si l'absence dure au-delà de 62 jours.

## Ce qui manquait
`propagation/sichtbarkeit.js#zugriff` (accès par suppléance valide jusqu'à `bis`) n'avait aucun appelant : la V2 ne
donnait aucune vue par la suppléance, et rien ne la retirait à l'échéance (ni lien enregistré, ni assistant).

## Ce que fait la clé AN
* La source est lue une fois par compte et relue toutes les 10 minutes, par `kern/appTor.js` (aucun import de
  `supabase.js`, aucune paie).
* Pour chaque ligne, `zugriff` (la même fonction pour l'écran, le lien enregistré et l'assistant V2
  `anschluss/assistent.js`) dit si la suppléance vaut maintenant : de 00:00 Berlin du jour lu à 00:00 Berlin du jour
  du retour.
* Tant qu'elle vaut, le lecteur reçoit en plus les droits du profil remplacé, lus dans la table des droits (`leserAus`),
  jamais par un nom de rôle. Les montants ne suivent pas (`darfGeld` reste celui du profil propre).
* À l'échéance, la clé de mémo du lecteur change et le lecteur est refait sans ces droits.
* Une erreur, une fonction absente (42883) ou un refus (42501) → aucune suppléance (fermé, jamais deviné ouvert).
* Limite : l'assistant de `src/lib/assistent` (`AssistentFrage.jsx`, épinglé) ne lit aucune suppléance ; rien n'y est branché.
* Le contrôle final reste celui du serveur (RLS, portes des modules) : la clé n'ouvre aucune donnée que le serveur refuse.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : au prochain rendu, le lecteur est celui d'hier (droits du profil
propre seulement). Aucune donnée écrite. La fonction serveur peut rester (lecture seule) ; pour la retirer :
`supabase/rollback/20261219620000_zwilling_vertretung_bis_inverse.sql`.

## Bancs
* `src/modules/v2/anschluss/__tests__/vertretung-ende-a56-1219.test.js` (AUS même objet ; jour Berlin été/hiver ;
  pendant/après ; `bis` null ; verdict Fahrzeug selon l'échéance ; erreurs → rien ; autre compte → rien).
* `src/__tests__/a56-1219/vertretung-bis-pglite.test.js` (la fonction serveur, droits, inverse).
