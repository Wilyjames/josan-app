# LOT L (sécurité, 11.11.2026) — fautes hors périmètre et décisions nommées

Ce fichier porte ce que le lot n'a PAS corrigé lui-même : soit la correction élargit une lecture ou retire un geste
(décision du propriétaire), soit la faute appartient à un autre chantier. Chaque ligne : où, obtenu → attendu, correction exacte.

## Décisions du propriétaire

1. **Interrupteurs posés à AUS par ce lot** (commande de bascule dans `docs/schalter/lot-l-sicherheit.md`) :
   `ln_einreichen_streng`, `dispoprofile_fremd_fest`, `inaktiv_ohne_identitaet`, `glocke_fremde_fest`,
   `personalakte_datei_folgt`, et l'armement du projecteur « zeitbefunde ».
2. **`ln_anfragen_select`** — `supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:808`.
   Obtenu : `where e.anfrage_id = id` se résout en `e.anfrage_id = e.id` (jamais vrai) : le destinataire d'une demande de LN ne
   la lit pas par la table. Attendu : `where e.anfrage_id = ln_anfragen.id`. Correction exacte : recréer la politique avec la
   colonne qualifiée (modèle : `20261111111000`). Non fait : cela ÉLARGIT une lecture d'un Mitarbeiter.
3. **`verlauf_anhaengen`** — dernière définition `supabase/migrations/20261105030100_audit_e4_verlauf_am_begrenzt.sql` (fonction `public.verlauf_anhaengen(jsonb)`).
   Obtenu : tout compte actif écrit n'importe quelle `aktion`, dont `eintrag_richtiggestellt` (l'écran `VerlaufView` marque
   alors l'entrée visée « richtiggestellt »). Attendu : la Richtigstellung réservée à qui lit le journal. Aucun droit serveur
   ne le nomme aujourd'hui et le Mitarbeiter écrit légitimement le journal (KV `state:eventlog` compris) : il faut décider du
   droit (p. ex. `verlauf.richtigstellen`), puis le tester dans la boucle (`if v_aktion = 'eintrag_richtiggestellt' and not
   public.authorize('<droit>') then raise … 42501`) et dans la garde du KV.
4. **Portraits `foto:d:<email>`** — `app_state_ma_lesen_urteil` (pas de ligne `foto:*` dans `app_state_ma_leseliste`, mais une
   `app_state_ma_schreibregel`). Obtenu : un Mitarbeiter liste les objets `foto:d:<email>` (les e-mails des comptes de bureau)
   et lit tous les portraits. Attendu : pas d'e-mail dans un nom d'objet. Correction exacte : renommer les objets en
   `foto:d:<uuid du profil>` (client `src/lib/dateienSpeicher.js` + reprise des objets existants) — change un nom de donnée,
   donc décision ; les portraits eux-mêmes servent aux fils Team.
5. **Propriété d'un fichier jugée par le nom** — `app_state_ma_datei`, `app_state_ma_lese_datei`, `app_state_datei_gesundheit`
   (repli `namensschluessel(name)` quand `maId` est vide). Obtenu : deux Mitarbeiter homonymes lisent les pièces LN/Antrag l'un
   de l'autre quand l'entrée n'a pas de `maId`. Attendu : repli par nom seulement si le nom est unique dans `mitarbeiter`.
   Correction exacte : ajouter `and (select count(*) from public.mitarbeiter m where public.app_state_ma_namensschluessel(m.name)
   = <clé>) = 1` aux trois replis, ou mieux poser `maId` sur les entrées anciennes (réparation `src/lib/reparatur/r7IstMaId.js`).
   Non fait : sans mesure des entrées sans `maId` en production, un homme perdrait la lecture de sa propre pièce.
6. **Brouillon `v2:kraftstoff:entwurf:<maId>`** (`src/modules/kraftstoff/components/KraftstoffAnfrage.jsx:102`) et la file
   `ausstand:*` : gardés à la déconnexion à dessein (doctrine B : une saisie non envoyée ne se jette pas). Les effacer retire
   un geste ; décision.

### TRANCHÉ le 11.11 (délégation annoncée par le coordinateur ; choix le plus prudent)

- 2 `ln_anfragen_select` : INCHANGÉE. Aucun écran ne lit `ln_anfragen` par la table (grep `from("ln_anfragen")` : rien) ;
  corriger élargirait une lecture pour personne. Alternative écartée : recréer la politique avec la colonne qualifiée.
- 3 Richtigstellung : LIVRÉE derrière interrupteur `verlauf_richtigstellung_recht` (migration `20261111111930`, banc l12).
  Règle retenue : celle de « tout lire » de `verlauf_seite`. Alternative écartée : un droit neuf `verlauf.richtigstellen`.
- 4 `foto:d:<email>` : INCHANGÉ. Renommer demande de reprendre des objets existants (donnée) — reste au propriétaire.
- 5 Repli par nom : LIVRÉ derrière interrupteur `datei_name_eindeutig` (migration `20261111111940`, banc l13).
  Alternative écartée : poser `maId` sur les entrées anciennes (écriture de données).
- 6 Brouillon Kraftstoff / file `ausstand` : GARDÉS (doctrine B). Alternative écartée : les effacer à la déconnexion.
- P009-03 / P010-2 : LIVRÉE derrière interrupteur `stammdaten_ma_fremd_ohne` (migration `20261111111920`, banc l11).
- P082-1 (heures écrites par Materialwirtschaft / Kraftstoff / Fuhrpark) : LIVRÉE derrière interrupteur
  `stunden_ohne_plan_write` (migration `20261111111950`, banc l14). DÉPASSÉ (décision n°18, portée par `…1950` ET `…1960`
  depuis la relecture du 11.11, banc l14b) : à EIN le LN-Manager GARDE `state:wa`. Reste NON tranché : la lecture de `state:ln` / `state:wa` par les profils Dispo (select direct, hors matrice
  de lecture) n'est pas fermée.
- Décisions du 11.11 00:25Z (relayées par le coordinateur) :
  - n°18 : `20261111111960` — à EIN le LN-Manager GARDE `state:wa` ; pertes = Material / Kraftstoff / Fuhrpark seulement.
  - n°19 : lecture de `state:ln` / `state:wa` par les profils Dispo INCHANGÉE.
  - n°4 (`state:dokumente` lu entier par le Mitarbeiter) : DÉJÀ LIVRÉ au dépôt avant ce lot — migration
    `20261101566000_r3638_dokumente_ma_lesen.sql`, interrupteur `e16_01` (AUS), banc
    `src/__tests__/r3638/dokumente-ma-lesen-pglite.test.js`. Rien à écrire de plus ; il reste la bascule.
  - P085-3 : `20261111111970`, interrupteur `antraege_daten_nur_ansicht`, banc l15.
  - n°20, P082-3 (Anträge d'autrui dans la recherche) : fichier CLIENT, NON codé ici. `src/lib/globalSuche.js:209` —
    obtenu : `for (const a of (antraege || [])) {` ajoute les Anträge pour tous (le verrou ne fait que les griser) ;
    attendu : aucun Antrag pour un profil sans la vue ; correction exacte (1/1) :
    `for (const a of (allow.includes("antr") ? (antraege || []) : [])) {`. Non fait ici : le parcours 085 (P085-2, P085-6)
    corrige la même boucle (ligne 212) — une seule main sur ces lignes ; et à EIN de `antraege_daten_nur_ansicht` le
    serveur ne livre déjà plus les motifs à ces profils.

POUR LE PROPRIÉTAIRE : la bascule de chaque interrupteur et la pose des migrations.

## Vérifié sans faute (annoncé à tort comme faute dans le premier rapport)

- `unterwegs:mappe` EST effacée à la déconnexion voulue : `src/AuthGate.jsx:847` (`mappeVerwerfen()`).
- `tankbeleg_einreichen` : `p_datei_id` est tenu par la clé étrangère `tankbelege_datei_id_fkey`.

## Hors périmètre, corrigé quand même (banc rouge rencontré en route)

- `dokumente_ablauf_pruefen` — `supabase/migrations/20261108120000_sante_prod_s1_dokument_ablauf_ohne_zwilling.sql`.
  Obtenu : `v_tage := r.ablauf_am - current_date` (jour UTC). Attendu : `(now() at time zone 'Europe/Berlin')::date`.
  Corrigé par `20261111111910` ; `src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js` était rouge entre 00:00 et
  01:00 heure de Berlin, avec et sans ce lot.

## Relecture du 11.11 (M1.lot-l1 / M1.lot-l2)

- F-L2-2 — CORRIGÉ par `20261111419500` (fichier neuf), derrière `read_from.antraege_eigen_strikt` (AUS). Tranché par
  M1.chef-lots (PROTOCOLE §5, par analogie avec la décision n°18) : à EIN, « la mienne » = `maId` seul, plus le nom.
  Le lieu exact : le projecteur MA `app_state_ma_antraege_sicht` (branche « maId vide et même nom ») — pas
  `app_state_eigen_lesen_ohne` : les demandes qui portent un `maId` étaient déjà fermées à l'homonyme. Interrupteur
  propre (et non `datei_name_eindeutig`) : EIN retire aussi à l'auteur sa propre demande ancienne sans `maId` ;
  décision du propriétaire, requête « avant EIN » au runbook. Banc lot-l-f-l2-2 : rouge avant 3/6, vert après 7/7.
- `…1500` : la sonde `dokumente_wache_probe` est réalignée par la migration elle-même (défaut trouvé au banc entier,
  `lauf4/wache-sonden-t26` ③, corrigé en place avant toute pose).
- Hors périmètre, constaté par M1.lot-l2 : `dokument_status_wert` compte encore depuis `current_date` (UTC).

## Non vérifiable depuis le dépôt

- `verify_jwt` des fonctions edge (fixé au déploiement, `scripts/v10/balayage/rz-fonction-deployer.mjs`).
- Le drapeau `public` du bucket `sicherung-privat` (créé hors migration).
- La liste des URL de redirection d'Auth (`redirectTo` d'`invite` / `resetPassword` est transmis tel quel).
