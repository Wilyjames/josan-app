# hotfix:lesbar_1215 — partie AUTO-KOMM : « Alles erledigt » seulement quand tout est lu

**Clé** : `read_from["hotfix:lesbar_1215"]` = "an" (AUS par défaut), client seulement, aucune migration. Clé partagée avec HF-TEXTE
(Leitstand, Kette : sa fiche `hotfix-lesbar-1215.md`) ; ici, les autres écrans, fichiers disjoints (partage relayé par DOK 15.12).
Rückweg : clé absente ou ≠ "an" → les écrans d'hier, à l'octet (bancs : chaque cas AUS ; la Lage bureau comparée à l'octet).

**Le constat** (revue externe 15.12, section 2, « Alles erledigt » ; audit du code à ce5534b662) : plusieurs écrans disaient
« tout est fait » alors qu'une des sources qu'ils résument n'était pas encore lue ou était tombée.

**Ce que fait la clé** — un écran ne dit « Alles erledigt », « Nichts offen », « Alles im grünen Bereich » que si TOUTES ses
sources sont lues et vides ; sinon il dit ce qui manque :
- **Lage (bureau)**, « Jetzt erledigen » : une porte du profil (Bestätigungen, Leistungsnachweise, Anträge, Nachrichten) dont la
  source n'est pas lue n'avait pas de ligne, et le compte tombait à 0 → « Alles erledigt ». Désormais la pastille dit
  « Nicht gelesen: Leistungsnachweise, Anträge » ; l'en-tête dit « Noch nicht alles gemessen. » au lieu de « Alles im grünen
  Bereich. » (aussi quand la file du Kompass n'est pas lue).
- **Lage (MA)** et **Heute (MA)**, « Noch offen » : « ✓ Alles erledigt » / « Nichts offen : Schichten bestätigt, … alle
  Nachweise da » sans que tout soit lu (plan, Kompass, Nachweise, Teamgruppen tombées) → « Noch nicht alles gelesen ». Les
  horizons « Heute / 7 Tage / 30 Tage » : vide mais Kompass ou Nachweise pas lus → « nicht gemessen », plus « Nichts offen ».
- **Mein Zwilling (bureau)** : Fokus — le Katalog en lecture ou illisible (avant : traité comme vide) ; Premium et D1 — les
  étapes du Netz en lecture ou tombées → « Noch nicht alles gelesen », plus « Heute liegt nichts bei dir » / « keine offenen
  Schritte » / « Kein offener Schritt. ».
- **Mein Zwilling (MA)** : un domaine encore en lecture ou illisible → ni « Bei dir ist alles erledigt. » ni « nichts offen ».
- **Team (MA)** : la carte verte en vue empruntée (rien de lu) → « Offene Punkte nicht geladen », plus « Keine offenen Punkte » ;
  les Anträge tombés font échouer la lecture de « Für dich » (avant : liste vide → « Alles erledigt »).
- **Vérifiés sans défaut** (aucun changement) : Mein Tagesbericht (OffenePunkte, WochenVorrat), TeamCockpit,
  Kommunikation (KommRubriken : « Nichts offen » seulement lu), cockpit Netz (« Alles erledigt 🎉 » gardé par ses deux sources).

Fichiers : `src/lib/lesbarErledigt1215.js` (neuf : la clé, les mots, les gardes) ; lignes COMPLÉTÉES, aucune ajoutée :
`lib/smart/startTag.js`, `lib/smart/lageMitarbeiter.js`, `smart/components/Lage.jsx`, `smart/components/LageMitarbeiter.jsx`,
`maHeute/components/HeuteAufgaben.jsx`, `maHeute/aufgabenQuellen.js`, `ma-design/MaHeuteTor.jsx`,
`tagesbericht/components/MeinZwilling.jsx`, `MeinZwillingFokus.jsx`, `MeinZwillingPremium.jsx`, `NetzSchrittErledigt.jsx`,
`zwillingRegler/premium/MeinZwillingD1.jsx`, `zwillingRegler/premium/MaZwillingPremium.jsx`, `zwillingRegler/raccord7/MaZwilling.jsx`,
`maTeamB1/teamLeser.js`, `maTeamB1/heldImmer.js`. Rien dans App.jsx ni AssistentFrage.jsx.
Bancs : `src/__tests__/hotfix-lesbar-1215/` (UTC et Europe/Berlin), rouges sur la base, verts après. Données inventées.
Aucune donnée de paie lue, aucun montant.

## Complément du train REPRISE (15.12) — correction 11 en entier (R26, R53)

c42684a020 couvrait « jamais tout est fait quand une source n'est pas lue ». Il manquait deux morceaux de la correction 11,
ajoutés sous la même clé (AUS : l'écran d'hier à l'octet) :
- **Mein Zwilling (Fokus)**, R26 : « Alles erledigt » seulement si la liste commune le permet. Avec des points dans la liste
  commune (les mêmes que « Auch in deiner Liste ») : « Heute keine eigenen Schritte oder Aufträge offen » et « Für deine
  Funktionen ist heute nichts offen. In der gemeinsamen Liste stehen noch N Punkte. » ; liste pas encore lue : « … Die
  gemeinsame Liste ist noch nicht gelesen. » ; liste lue et vide, ou pas de liste commune (clés `zwilling:concept_reste_1213`
  / `zwilling:ein_zustand_1213` éteintes) : « Alles erledigt » comme hier.
- **Team-Cockpit** (Tagesberichte › Cockpit, design et d'hier), R53 : les offene Tage comptent aussi le jour en cours, pas
  encore dû → sous la tuile : « davon 6 fällig, 2 heute noch möglich » (période passée : « alle fällig ») ; sous les
  Gesamtstunden : « ohne die 8 offenen Tage » (les heures ne viennent que des jours avec Bericht). Les chiffres d'hier
  (quote, offen, Soll) ne bougent pas : on dit seulement ce qu'ils contiennent.

- **Mein Zwilling MA** (relu sur la capture AUTO-KOMM 1a9ca27057) : clé AN, un domaine pas lu, les tuiles « Liegt bei dir » /
  « Liegt beim Büro » montraient « 0 · noch nicht alles gelesen » — un faux 0. Désormais « nicht gemessen · noch nicht alles
  gelesen » ; tout lu : le compte, 0 compris, comme avant.

Fichiers : `src/lib/lesbarErledigt1215.js` (mzRuheTitel, mzRuheSatz, teamOffenTeile, teamLesbarZusatz, ohneAbo) ; lignes
COMPLÉTÉES : `tagesbericht/components/MeinZwillingFokus.jsx`, `tagesbericht/components/TeamCockpit.jsx`,
`zwillingRegler/premium/MaZwillingPremium.jsx` (l. 87-88).
Banc : `src/__tests__/hotfix-lesbar-1215/erledigt-korrektur11.test.jsx` (rouge sur 2cfbe7e8a3, vert après, UTC et Berlin).
Retour arrière : clé absente ou ≠ "an".
Reste hors de ces fichiers : l'en-tête « Digitaler Zwilling » (`zwilling:digzw_premium_1213`, tagesbericht/digzwLage.js)
dit encore « N Tage offen im Zeitraum » sans séparer les jours déjà fällig.
