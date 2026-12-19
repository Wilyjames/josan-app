# fix:dossier_audit_1219 — Neu in Team, Fahrzeugakte-Journal, Plan-Wirkung LV : eine nicht gelesene Quelle ist kein « leer »

**Clé** : `read_from["fix:dossier_audit_1219"] = "an"` — AUS par défaut (absente). Client seulement, aucune migration,
aucune écriture, aucun réseau en plus. Lecteur pur : `src/lib/dossierAudit1219.js`.
**Empfehlung: an** — même règle que `fix:kein_falsches_gruen_1219` (« rien d'inventé ») ; trouvé à l'audit §5 de la reprise
(DOSSIER, 19.12.2026, prod e975655dc8) : les trois correctifs du lot B de `fix:kein_falsches_gruen_1219` ne se déclenchaient
jamais, la lecture tombée n'arrivant pas comme une erreur.

**Profil** : Mitarbeiter (Heute · Neu in Team ; Team : fils et Disposition), Einsatzleitung (Anträge), Disposition / Geschäftsführung (Fuhrpark · Fahrzeugakte · Journal ;
Wochenplan · Wirkung dieser Änderung · LV). Rechte unverändert, kein Lohn, aucun montant.

**Ce que fait la clé AN** (lignes complétées, aucune ligne ajoutée) :

| Écran | Avant (lecture tombée) | Après (AN) |
|---|---|---|
| Heute · Neu in Team (`ma-design/neuInTeamDaten.js` → `NeuInTeamKarte` de `ma-design/MaHeute.jsx`, la vue que l'app monte) | un fil de Schicht non lu → « alles gelesen » + « Noch keine Nachrichten. » (le correctif du lot B était dans l'ancienne vue `maHeute/NeuInTeamQuellen.jsx`) | « nicht gelesen » + « Nachrichten nicht gelesen. » (`heute.neu-in-team.nicht-gelesen`) quand aucun message n'est montré ; les messages lus restent affichés |
| Fuhrpark · Fahrzeugakte · Journal (`fuhrpark/components/FahrzeugAkte.jsx`) | Verlauf lu en partie (`unvollstaendig`, jamais `isError`) → « Journal (0) » + « Keine Einträge » à côté de « Journal unvollständig » | « Journal (—) » (ou « Journal (mind. n) ») ; « Keine Einträge » n'est plus dit ; l'avertissement reste |
| Wochenplan · Wirkung dieser Änderung · LV (`einsatzsteuerung/planWirkung/PlanWirkungBand.jsx`) | `projekteRepository.liste()` rend le repli `[]` quand la lecture tombe (sGet, jamais `isError`) → « LV: nicht berührt » + « Keine LV-Position eines Projekts ist betroffen. » | la lecture passe par `sGetStand` : tombée → « nicht gelesen » + « Projekte nicht gelesen — LV-Wirkung nicht geprüft. » (même texte que le lot B) |
| Team · fils de Schicht / Abteilung / Baustelle (`chat/hooks.js` useKonversation → `maTeamB1/TeamFil.jsx` (MA), `chat/components/MaChatSchichten.jsx`) — **lot 2** | fil lu par `chatRepository.nachrichten` → sGet rend `{ messages: [] }` → « Noch keine Nachrichten (in diesem Baustellen-Team …) » | `useKonversation` rend `gefallen` (registre des Lesefehler, `chat:konv:<id>*`) → « Nachrichten nicht gelesen. » |
| Team · fil Disposition du MA (`maTeamB1/DispoFaden.jsx`) — lot 2 | `state:msgs` tombé (repli `[]`) → « Noch keine Nachrichten mit der Disposition. » | « Nachrichten nicht gelesen. » |
| Anträge · Schicht-Tausch, Vorschüsse, Check-in-Protokoll (`antraege/components/SonstigeAntraegeBereich.jsx`) — lot 2 | `state:sonstige_antraege` tombé (sGet, repli) → « (0 offen) », « Keine offenen Tauschanträge. / Vorschüsse. », « (0) », « Noch keine Check-ins. » | « (— offen) », « Anträge nicht gelesen. », « (—) », « Check-ins nicht gelesen. » ; aucun montant |

**Lot 2, non traité** (signalé) : Abwesenheit (la vue des statuts est `AbwesenheitenView.jsx`, fichier de paie, jamais ouvert) ;
Wochenplan (la lecture tombée du plan est déjà dite par `wochenplan.unvollstaendig` et « Der Wochenplan ist nicht gelesen ») ;
Personalakte (répartie dans `legacy/App.jsx`, fichier épinglé) ; `chat/components/AlleMitarbeiterKanal.jsx` a déjà son état « gelesen » (LOT M) ;
`chat/components/DispoChatFaeden.jsx` (gardé par `ma-chat-sprache-ui` : « Team DISPO non touché », garde non affaiblie), `DispoPosteingang.jsx`, `KommTeam.jsx`, `DatencenterDossiers.jsx`, `LnDossier.jsx`, `DossierSchirm.jsx` : non audités dans ce lot.

**Rückweg** : clé absente ou ≠ « an » (« aus », « AN », « true », vide) → l'app d'hier à l'octet (banc : HTML identique à
e975655dc8 sur les mêmes entrées ; chaque ligne changée porte la clé). Rien n'est écrit : après l'arrêt de la clé, rien ne reste.

**Banc** : `src/modules/ma-design/__tests__/dossier-audit-1219.test.jsx` et `dossier-audit-1219-lot2.test.jsx` (UTC + Europe/Berlin, sous le surveillant de paie).
