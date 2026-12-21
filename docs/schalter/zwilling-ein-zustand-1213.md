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

## Correctifs du 13.12.2026 (audits B et C) — migration `20261213110500_zwilling_ausfall.sql`, part en prod avec la clé allumée
- **Ausfall sans motif** (ch. 12, 13, 16) : `zwilling_ausfall_melden(p_schicht_ref, p_tag, p_handelt)` — la Schicht (référence hachée par le poste), la date, le profil qui doit agir. Aucun motif, diagnostic, type d'absence, nom ni texte libre (titre bâti par le serveur : « Schicht ohne Besetzung · TT.MM.JJJJ »). Destinataires : Geschäftsführung, Einsatzleitung + le profil qui agit. Seuls ceux qui mènent le plan l'émettent (GF, Administrator, Einsatzleitung, Teamleiter). Le poste l'émet depuis la réconciliation d'absence d'hier (`rueckRepository.abwesenheitAbgleichen`, pont `src/modules/zwillingZustand/ausfall.js`) pour TOUTE absence qui découvre une Schicht confirmée : Krank, Arbeitsunfall, Urlaub ou « nicht verfügbar » donnent le même fait.
- **Planänderung** : après un envoi réussi du plan (`PlanSendenKnopf.jsx`, `src/modules/zwillingZustand/planAenderung.js`), un événement `planaenderung` pour la semaine (référence hachée, aucun nom) → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark, Projektmanager.
- `zwilling_ereignis_melden` (même signature) : `krankmeldung`, `arbeitsunfall`, `ausfall` refusés (42501) ; le titre libre est ignoré (titre fixe par événement) ; un fait fermé par son destinataire ne se rouvre plus au chargement suivant, seulement si sa date change.
- `zwilling_ereignis_profile` : `krankmeldung` n'est plus adressé à lnb ; `ln_abgelehnt` reçoit aussi `sakra` (ligne du catalogue a20c807223, Glocke ln_abgelehnt). Le Sakra n'a pas de compte du bureau : il l'apprend par cette Glocke, pas par la file.
- Les blocs b) et c) du miroir (`if false`) restent neutralisés.
- Inverse : `supabase/rollback/20261213110500_zwilling_ausfall_inverse.sql` (corps d'hier, porte de l'Ausfall fermée, rien d'effacé). Bancs : `src/modules/zwillingZustand/__tests__/ausfall-1213-pglite.test.js`, `ausfall-1213.test.js`.
