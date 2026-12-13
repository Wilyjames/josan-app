# zwilling:ein_zustand_1213

**Clé** : `read_from["zwilling:ein_zustand_1213"] = "an"` (AUS par défaut). Z1, étape 2 du Josan Zwilling (« Un seul état »,
concept ch. 7 raccordements 1 et 2, ch. 13).

**Serveur** (`20261213050000_zwilling_ein_zustand.sql`, additif, RLS, aucune table existante modifiée, aucune table de paie lue) :
- `zwilling_fakten` : la file unique — Kompass de tous les postes, étapes ouvertes du Netz, constats d'assistants, événements ;
  identifiant déterministe, objet relié (person, schicht, baustelle, lv_position, fahrzeug, unterkunft, ln, dokument, projekt,
  ablauf), ligne du catalogue ; champs d'affichage seulement (liste fermée : aucun montant) ; jamais effacé, fermé.
- `zwilling_fakt_klingel` : un fait ne sonne qu'une fois par personne (`neu` à la première lecture).
- `zwilling_fakten_melden(quelle, herkunft[], fakten)` : un navigateur publie ce qu'il a MESURÉ ; un fait se ferme quand
  plus aucun témoin ne le redit ; non redit depuis 24 h, il ne s'affiche plus. Faits protégés (paie, absence, Krankmeldung,
  Lohn-Prüfassistent) : un témoin ne peut nommer que ses propres profils ; jamais servis à la Vertretung.
- `zwilling_ereignis_melden` (8 événements du ch. 13, profils fixés côté serveur) ; `zwilling_fakt_schliessen` (titulaires, Leitung).
- `zwilling_fakten_lesen` : recopie les étapes ouvertes du Netz, puis rend la file du poste (catalogue + Vertretung du jour +
  titulaires).
- AUS : toutes les portes répondent 55000.

**Client, AN** : `entscheidungenFuer` (donc Kompass, Lage, bande, pastilles) = la file locale d'hier + la file du serveur,
sans doublon, pour le compte connecté ; la mesure locale est publiée au plus une fois par minute, seulement si elle change.
`assistentMelden(name, constats)` et `ereignisMelden(...)` : les portes pour les assistants et les événements.

**AUS** : à l'octet comme avant.

**Bancs** : `src/modules/zwillingZustand/__tests__/ein-zustand-1213.test.jsx`, `…-pglite.test.js`.

**Retour** : clé ≠ "an" ; inverse serveur (ferme les portes, n'efface rien) :
`supabase/rollback/20261213050000_zwilling_ein_zustand_inverse.sql`.
