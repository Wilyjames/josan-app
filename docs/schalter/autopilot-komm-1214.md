# autopilot:komm_1214

(Nommée `autopilot:kommunikation_1214` jusqu'au 14.12 ; renommée pour le lecteur unique d'AUTO, code de domaine `komm`. Jamais posée sous l'ancien nom.)

**Clé** : `read_from["autopilot:komm_1214"] = "an"` (AUS par défaut), **en plus** de la clé maîtresse
`zwilling:autopilot_1214` (posée par AUTO). AUTO-KOMM pour Z1, 14.12.2026 : « tout le système tourne seul, von allein,
sauf la paie » — domaine Kommunikation & Smart (Glocken, Chat, Tagesbericht : rappels, Übergabe, Vertretung ; Koordination).

**Serveur** (`20261214190000_komm_autopilot_1214.sql`, additif ; aucun corps existant redéfini) :
- `komm_autopilot_1214_ticken()` (service_role, job pg_cron `komm-autopilot-1214`, xx:11 et xx:41) :
  - **Vertretung** : appelle `tagesbericht_uebergabe_glocken(true)` (jusqu'ici appelée par aucun job) sous les clés du
    module (`tagesbericht:modul`, `:vertretung`, `:uebergabe`) — cloche au porteur du jour, « ungedeckt » à la Leitung ;
  - **Glocke erlischt** : cloche d'une Weitergabe décidée ou passée retirée (jamais un DELETE). Les cloches
    `netz:motor:<aktion>` : leur retrait revient au moteur du Netz d'AUTO (décision DOK 14.12, demandé à AUTO par message) ;
  - **Weitergabe** (délai de la propriétaire, 14.12 : « 3 jours, avec plusieurs cloches ») : personne absente ce jour-là
    → refusée tout de suite ; sinon Erinnerung à +24 Std., dernière cloche à +48 Std. (« in 24 Std. automatisch
    übernommen »), acceptée à 72 Std. ; toute réponse arrête la chaîne ; plafond 3 cloches de rappel / destinataire / jour ;
    déjà la tâche → refusée. À la décision, cloches à l'offrant et à la personne.
  - **Quittung** (A4) et **Rückgabe** (A5) : une cloche à soi, « Übergabe offen » (`komm_autopilot_1214_uebergabe_glocke`,
    quelle `komm:uebergabe-erinnerung`), posée par le tic les jours ouvrés entre 07 et 19 h, une par personne, relancée au plus
    une fois par jour, aux mêmes destinataires que le rappel du Tagesbericht. `tagesbericht_auto_glocke_1128` n'est PAS touchée
    (relevé m02 des écarts anciens, décision DOK 14.12 soir). Sous les deux clés (et `tagesbericht:uebergabe_quittung` /
    `tagesbericht:rueckgabe`), plus rien d'ouvert → elle se retire. L'accusé et le texte restent humains.
    Forme acceptée par DOK (14.12 soir) : une cloche vivante par personne, relance au plus une fois par jour, jours ouvrés
    07–19 h (Berlin), retirée quand plus rien n'est ouvert. **Texte exact de la cloche** (notification, priorité « wichtig »,
    type `tagesbericht_erinnerung`, ouvre « Mein Tagesbericht ») :
    - Titre : `Übergabe offen`
    - Texte : `Übergabe: ` + les lignes ouvertes jointes par `; ` + `.` (360 caractères au plus), une ligne par cas :
      - A4 : `Übergabe von <Funktion> lesen und „Gelesen und übernommen“ bestätigen`
      - A5 : `Rückgabe-Notiz für <Funktion> schreiben (bis TT.MM.)`
    - Relance, même texte encore ouvert : lue un jour précédent (jamais deux fois le même jour), ou retirée puis rouverte →
      le texte, puis ` · erneut TT.MM. HH:MM` (heure de Berlin). Non lue : rien (« unveraendert »).
    - Exemple : `Übergabe: Übergabe von Disposition Nord lesen und „Gelesen und übernommen“ bestätigen; Rückgabe-Notiz für
      Einsatzplanung Ost schreiben (bis 18.12.).`
- trace `komm_autopilot_1214_spur` (classe `system`, jamais effacée, jamais un nom) ;
- écran `komm_autopilot_1214_heute()` (compte bureau actif) : `automatisch_heute`, par sorte, et `wartet` (les offres
  de Weitergabe encore dans le délai, pour la personne qui lit).

**Lot 3 retiré** (décision DOK 14.12, après le contrôle des doublons) : la clôture automatique des Aufgaben (K1 — « Erledigt »
est un choix de la propriétaire, eig=true) et le fait « Problem melden » côté serveur (K2 — doublon de la règle
problem_gemeldet du navigateur) n'existent plus ; la migration 20261214190100 est supprimée (jamais posée).

**Règles** : un identifiant stable par geste, avec son **niveau requis** sur l'échelle unique « Selbstständigkeit » 1–5
(AUTO : 1–2 proposer, 3 préparer et attendre un « Ja », 4–5 agir seul avec le délai du geste) et son délai
(`komm_autopilot_1214_regel()`). Le **niveau réglé** se lit chez AUTO : `autopilot_darf('komm', niveau requis)` (maîtresse ∧
`autopilot:komm_1214` ∧ niveau ≥ requis). Sans les migrations d'AUTO : les deux clés seules.

| identifiant | classe | niveau requis | délai | autres nombres |
|---|---|---|---|---|
| `komm:vertretung_glocke` | person | 2 | — | |
| `komm:glocke_erloeschen` | person | 2 | — | cloches de Weitergabe seulement |
| `komm:weitergabe_abwesend` | plan | 4 | — | |
| `komm:weitergabe_erinnern` | plan | 3 | — | cloche toutes les 24 Std., 3 / destinataire / jour |
| `komm:weitergabe_uebernehmen` | plan | 4 | 72 Std. | sous 4 : la cloche dit seulement « Bitte annehmen oder ablehnen. » |
| `komm:quittung_erinnern` | person | 2 | — | dans le rappel du Tagesbericht (08:30 / 16:00) |
| `komm:rueckgabe_erinnern` | person | 2 | 168 Std. (fenêtre) | dans le rappel du Tagesbericht |

**AUS** (l'une des deux clés ≠ "an") : le tic rend `{"an": false}` sans rien lire ni écrire ; l'écran `{"an": false}`.
**Paie** : rien lu, rien changé. **Inverse** : `supabase/rollback/20261214190000_komm_autopilot_1214_inverse.sql`.
**Client** : KommTeam range les fils de chantier par heures en jeu (`src/modules/dispoteam/komm/kommNachStunden.js`) ;
carte `KommAutopilotKarte`. **Banc** : `src/modules/tagesbericht/__tests__/komm-autopilot-1214-pglite.test.js` (UTC et Europe/Berlin).
