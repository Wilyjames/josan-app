# autopilot:kommunikation_1214

**Clé** : `read_from["autopilot:kommunikation_1214"] = "an"` (AUS par défaut), **en plus** de la clé maîtresse
`zwilling:autopilot_1214` (posée par AUTO). AUTO-KOMM pour Z1, 14.12.2026 : « tout le système tourne seul, von allein,
sauf la paie » — domaine Kommunikation & Smart (Glocken, Chat, Tagesbericht : rappels, Übergabe, Vertretung ; Koordination).

**Serveur** (`20261214190000_komm_autopilot_1214.sql`, additif ; aucun corps existant redéfini) :
- `komm_autopilot_1214_ticken()` (service_role, job pg_cron `komm-autopilot-1214`, xx:11 et xx:41) :
  - **Vertretung** : appelle `tagesbericht_uebergabe_glocken(true)` (jusqu'ici appelée par aucun job) sous les clés du
    module (`tagesbericht:modul`, `:vertretung`, `:uebergabe`) — cloche au porteur du jour, « ungedeckt » à la Leitung ;
  - **Glocke erlischt** : cloche `netz:motor:<aktion>` retirée quand l'étape est close ou le geste hinfällig / abgelehnt /
    eingespruch / sans destinataire ; cloche d'une Weitergabe décidée ou passée retirée (jamais un DELETE) ;
  - **Weitergabe** : personne absente ce jour-là → refusée tout de suite ; sinon acceptée après `einspruch_stunden`
    du moteur du Netz (24 h) ou le jour même ; déjà la tâche → refusée. Cloches à l'offrant et à la personne.
  - **Quittung** (A4) : la Vertretung qui n'a pas confirmé « Gelesen und übernommen » → une relance par note et par
    jour, dès 10:00, jours ouvrés (sous `tagesbericht:uebergabe_quittung`) ; **Rückgabe** (A5) : une relance unique aux
    personnes qui ont remplacé, dans les 7 jours après la fenêtre (sous `tagesbericht:rueckgabe`). L'accusé et le texte
    restent humains ; les relances s'éteignent seules.
- trace `komm_autopilot_1214_spur` (classe `system`, jamais effacée, jamais un nom) ;
- écran `komm_autopilot_1214_heute()` (compte bureau actif) : `automatisch_heute`, par sorte, et `wartet` (les offres
  de Weitergabe encore dans le délai, pour la personne qui lit).

**AUS** (l'une des deux clés ≠ "an") : le tic rend `{"an": false}` sans rien lire ni écrire ; l'écran `{"an": false}`.
**Paie** : rien lu, rien changé. **Inverse** : `supabase/rollback/20261214190000_komm_autopilot_1214_inverse.sql`.
**Client** : KommTeam range les fils de chantier par heures en jeu (`src/modules/dispoteam/komm/kommNachStunden.js`) ;
carte `KommAutopilotKarte`. **Banc** : `src/modules/tagesbericht/__tests__/komm-autopilot-1214-pglite.test.js` (UTC et Europe/Berlin).
