# zwilling:katalog_ueberall_1213

**Clé** : `read_from["zwilling:katalog_ueberall_1213"] = "an"` (AUS par défaut). Z1, correctif après l'audit (ch. 10
« Qui reçoit quoi », 13.12.2026). Suppose `zwilling:katalog_verteilung_1213` allumée (le catalogue lu).

**Pourquoi** (audit B, points 3 et 4) : le catalogue ne pilotait que 130 lignes sur 1535 (règles, modèles, étapes de
chaîne). Les cloches de la Glocke — celles qu'émettent la Mitarbeiter-App, le Chat et chaque module — et les événements de
la file unique partaient à l'adresse écrite dans le code. Et la Vertretung ne jouait pour personne : table vide en prod,
seule la fenêtre d'absence du Tagesbericht comptait.

**Rattachement** (`src/modules/zwillingRegler/anker.js`, recopié dans `zwilling_anker` par
`scripts/zwilling/katalog-ueberall-sql.mjs`, `on conflict do nothing`) :
- 132 types de cloche → la ligne « notifications » du catalogue qui nomme ce type (`GLOCKE_ANKER`) ;
- `chat_nachricht` → rattachement NON SÛR (la ligne la plus proche décrit qui peut répondre, pas qui doit sonner) : les
  destinataires du Chat restent ceux que la propriétaire a fixés le 12.09 — à trancher par elle ;
- 7 événements (neuer_auftrag, baustellenende, aufnahme, nachweis_ablauf, ln_abgelehnt, krankmeldung, arbeitsunfall).
  `planaenderung` n'a pas de ligne propre : profils d'hier.
- Aucune ligne du catalogue n'est modifiée, aucun choix `eig`.

**Client, AN** (`src/modules/zwillingRegler/ueberall.js`, accroché sur une ligne existante de
`src/modules/notifications/repository.js`, comme `signalEinmalAnbringen`) : à l'ENVOI, une cloche adressée au bureau
(`dispo`, `dispo:<profil>`) dont le type est rattaché part aux profils que rend `zwilling_glocke_ziele` (les profils de la
ligne, et la Vertretung d'un profil dont tous les comptes sont absents — la règle de `zwilling_verteilung`). Même id, même
texte, mêmes gestes ; le retrait de l'émetteur retire toutes les adresses (table `notifications` : une ligne par
destinataire et par id).
- RÈGLE DU PROFIL PRINCIPAL (tranchée par Z1 le 13.12, même règle que `fix:nur_hauptprofil_1213`) : envoyée depuis le
  bureau, la cloche va aux COMPTES dont le profil principal (`drole`) est celui de la ligne (`konto:<id>`), jamais à ceux
  qui ne l'ont qu'en profil secondaire (`droles`) ; aucun tel compte : la cloche d'hier. Envoyée depuis la
  Mitarbeiter-App, le serveur refuse `konto:` à un Mitarbeiter : l'adresse reste `dispo:<profil>`, que `glocke_empfaenger`
  résout encore par `drole` ET `droles` (limite nommée : à régler dans `glocke_empfaenger`, hors de ce correctif) ;
- étape 8 allumée (`zwilling:alt_rueckbau_1213`) : le catalogue seul ; sinon il AJOUTE ses profils, sans rien retirer ;
- une cloche `kritisch` (Notfall) ne perd jamais un destinataire ;
- chemin d'hier : type sans ligne, rattachement non sûr, paie / absence / santé (`GLOCKE_GESCHUETZT`), destinataire nommé
  par l'acte (`GLOCKE_ZIEL_VOM_AKT` : tâches, objectifs, décisions, relais…), cloche à un Mitarbeiter (`ma:`) ou à un
  compte (`konto:`), ligne sans profil du bureau, serveur muet, et backend KV quand il faudrait deux adresses sous un id.
- Les cloches émises par le serveur lui-même (tics, Edge Functions) ne passent pas par le client : chemin d'hier.
- La bande « Josan denkt mit » suit déjà le catalogue par la file (`kompassFuerProfil`) ; rien à y changer.

**Écran Verteilung, onglet Vertretung, AN** : pour chaque profil sans Vertretung, une « Vorschlag » (le profil voisin du
même domaine, `src/modules/zwillingRegler/vertretungVorschlag.js` : Teamleiter ↔ Einsatzleitung, Kraftstoff ↔ Fuhrpark,
Verwaltung ↔ QM, LN-Management ↔ Projektmanager, Unterkunft ↔ Fahrgemeinschaft, Administrator → Geschäftsführung,
Geschäftsführung → Teamleiter, Statistiker → Projektmanager, Materialwirtschaft → Fuhrpark, Lohnbuchhaltung →
Geschäftsführung). En tête, quatre chiffres clés : profils avec Vertretung (n / 15), propositions ouvertes, absents du
jour, absents sans Vertretung (en rouge). La Leitung la confirme d'un geste (« Übernehmen », ou « Alle Vorschläge übernehmen ») par la porte
d'hier `zwilling_vertretung_setzen`. RIEN n'est écrit sans ce geste ; une Vertretung réglée n'est jamais remplacée.

**Serveur** (`supabase/migrations/20261213110000_zwilling_katalog_ueberall.sql`, additif) :
- contrôle de `zwilling_anker.art` élargi à `glocke`, `ereignis` ; rattachements insérés sans rien réécrire ;
- `zwilling_abwesenheit_zeitraeume()` (security definer, aucun appel direct) : les absences APPROUVÉES de l'Abwesenheit
  (`state:antraege`, statut `genehmigt`, non archivées) d'un compte du bureau — ne rend QUE `(konto, von, bis)`. Ni le type
  (Urlaub, Krank), ni le motif, ni le nom ne sortent ; aucune table de paie lue ;
- `zwilling_konto_abwesend` : AN, l'absence approuvée compte comme la fenêtre d'absence (donc la Vertretung joue) ;
- `zwilling_glocke_ziele(ids)` : tout compte actif ; par ligne `{ profile, konten }` — `konten` = comptes dont le profil
  PRINCIPAL est celui de la ligne (et de sa Vertretung du jour), rendus au seul bureau ; au Mitarbeiter, les noms seuls ;
- `zwilling_ereignis_profile` : AN, un événement rattaché va aux profils de sa ligne (étape 8 : à eux seuls ; sinon en
  plus) ; Krankmeldung et Arbeitsunfall gardent leurs profils d'hier.

**AUS** : la Glocke d'hier (aucune lecture serveur, aucune adresse changée), l'écran d'hier au caractère près (banc), la
fenêtre du Tagesbericht seule, les événements d'hier ; `zwilling_glocke_ziele` répond 55000.

**Bancs** : `src/modules/zwillingRegler/__tests__/katalog-ueberall-1213.test.js` (rattachement, règle, accroche,
proposition) ; `…-pglite.test.js` (serveur sur l'arbre entier : le motif ne sort pas, Vertretung, droits, inverse) ;
`…-schirm.test.jsx` (AUS au caractère près, proposition, geste).

**Retour** : `read_from` sans la clé (ou ≠ "an"). Inverse serveur (n'efface rien : rattachements et contrôle restent,
corps d'hier remis, porte des cloches fermée) : `supabase/rollback/20261213110000_zwilling_katalog_ueberall_inverse.sql`.
