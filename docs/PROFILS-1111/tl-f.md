# PROFIL TEAMLEITER — axe F (fonction + CSS, 3 tailles) — train 30

Candidate : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Branche : `m2/p-tl-f-1111`.
Compte : `p-rolle-teamleiter@bank.test` (monde de banc `scripts/r33/boot-bank/welt.mjs`, PGlite + toutes les
migrations, double PgRest, build de prod local, `TZ=UTC`, réseau coupé hors 127.0.0.1 : **0 requête étrangère**).
Tailles : 390×844 (tactile), 820×1180 (tactile), 1440×900.

Remarque de cadrage : dans l'app le Teamleiter est un profil de la **Disposition** (`drole: teamleiter`,
`src/lib/roles.js` l.269), pas un Mitarbeiter avec des écrans en plus. Il n'a donc pas les écrans du Mitarbeiter
(Plan/Heute/Chat MA) ; ses écrans sont les 36 points de menu ci-dessous. Les écrans du Mitarbeiter sont joués par M2.p-ma-f.

## 1. Outils (neufs, sur cette branche)
- `scripts/profils-1111/tl-f-harnais.mjs` — lance le monde, le serveur du build, la connexion, et porte `cssMessen` (la mesure CSS dans la page).
- `scripts/profils-1111/tl-f-rundgang.mjs` — ouvre chaque point de menu aux 3 tailles et mesure.
- `scripts/profils-1111/tl-f-css-rouge.mjs` — sonde rouge (preuve au navigateur des PR-tl-f-01/02/03).
- `src/__tests__/profils-1111/tl-f-css.rouge.test.js` — banc rouge statique sur la feuille `css`.
- Relevés : `docs/PROFILS-1111/mesures/tl-f-rundgang-train30.json`, `tl-f-css-rouge-train30.json` (sélecteurs, tailles, couleurs ; aucun texte de données).

## 2. Menu du Teamleiter (36 écrans, identique aux 3 tailles)
Tutorial · Assistenz · Josan-Assistent · Koordination · Alle Aufgaben · Ziele · Überwachung · Cockpit · Monat & Statistik ·
Kosten & Erlöse · Controlling · Disposition · Wochen-Übersicht · Wochenbilanz · Baustellen-Postfach · Datencenter ·
Leistungsnachweise · Notation & Stellungnahme · Material · Material-QR · Kraftstoff · Kommunikation · WhatsApp ·
Bestätigungen · Durchführung · Anträge · Abwesenheiten · Meine Aufgaben · Unterkunft · Fahrgemeinschaften ·
Verwaltung & System · Projekte · Qualitätsmanagement · Protokoll & Archiv · Verlauf · Mein Konto.

Ce qu'il ne doit PAS voir, vérifié absent du menu : Lohn & Gehalt (Lohn automatisch, Lohn-Monat, Lohnabrechnungen,
Stundenlöhne), Fuhrpark, Personalakte / Dokumente (Verwaltung), Rechte. Conforme à `roles.js` l.269.

## 3. Mesures CSS — tour complet (36 écrans × 3 tailles = 108 ouvertures)

| mesure | 390×844 | 820×1180 | 1440×900 |
|---|---|---|---|
| écrans avec débordement horizontal de page (`scrollWidth > clientWidth`) | **0** / 36 | **0** / 36 | **0** / 36 |
| éléments sortant à droite sans conteneur défilant | 0 | 0 | 0 |
| tableaux hors conteneur | 0 | 0 | 0 |
| champs visibles sous 16 px / champs visibles | **136** / 668 | 236 / 1525 | 246 / 1535 |
| cibles sous 44 px (boutons, liens, onglets) | 8 | **351** | 1933 (souris : sans objet) |
| réponses ≥ 400 à l'ouverture | 0 | 0 | 0 |
| erreurs de console à l'ouverture | 0 | 0 | 0 |
| requêtes hors 127.0.0.1 | 0 | 0 | 0 |

Safe-area : la barre du bas `nav.mobbar` porte `padding-bottom:var(--sicher-unten)` (styles.js l.9830-9834) — conforme.
Contrastes : voir PR-tl-f-02. Deux faux positifs de la sonde écartés à la main : les sous-titres `.zentrale-glied-u` /
`.mod-bereich-unter` sont cachés à l'œil exprès (lecteur d'écran, `src/styles/refonte/szene.js` l.50, l.116) ; les lignes
« geplant » du catalogue de l'assistant sont éteintes exprès (opacity .72).

## 4. Fautes NEUVES (n° PR-tl-f-NN)

| n° | gravité | écran et geste | obtenu → attendu | fichier:ligne | correction proposée | banc |
|---|---|---|---|---|---|---|
| PR-tl-f-01 | MAJEUR (téléphone) | 390×844, tout écran avec un champ : recherche de l'écran (17 écrans), « Ist von / Ist bis » de la Durchführung, Rechnungs-Nr. de Kosten & Erlöse, filtres d'Alle Aufgaben, question à l'assistant, mois des Abwesenheiten, notes d'Unterkunft | 136 champs sur 668 à 12–15 px → iOS zoome à chaque focus ; attendu ≥ 16 px (la garde existe mais ne couvre que `.inp` nu) | `src/styles.js:4389` (`.inp{font-size:var(--fs-xl)}` dans `@media(max-width:640px)`), battue par l.151 `.inp.cell`, l.155 `.inp.sm`, l.156 `.inp.mini`, l.164 `textarea.inp`, l.1126 `.inp.ta`, l.541 `.fsearch-bar input`, l.19230 `.ja-inp`, l.18084 `.kat-suche`, et par les `input` sans classe (`.datum-feld input`, `input[type=month]`) | remplacer la l.4389, une pour une : `  .inp,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),select,textarea{font-size:var(--fs-xl)!important}` (aucune ligne insérée ; le champ date de `.datum-feld` est transparent, son texte visible est `.datum-anzeige` : rien ne bouge à l'œil) | `tl-f-css.rouge.test.js` (8 rouges) ; `tl-f-css-rouge.mjs` : 38 champs sur 6 écrans |
| PR-tl-f-02 | mineur | 3 tailles : Controlling (tableau Rentabilität, cellules `.muted` : client, montants à 0), Leistungsnachweise (`.ln-card-tag`), tout champ date vide (« Datum wählen ») | texte lu en #9AA0A8 : 2,64:1 sur blanc, 2,16:1 sur ligne rosée → ≥ 4,5:1 | `src/styles.js:3337` `.stk .muted{color:${C.slate2}}`, `:2888` `.ln-card-tag{…color:${C.slate2}…}`, `:5060` `.datum-feld.leer .datum-anzeige{color:${C.slate2};…}` | dans ces 3 lignes, `${C.slate2}` → `${C.slate}` (#5F6672, 5,9:1 ; même remède que le commentaire de la l.6202 pour l'horodatage) | `tl-f-css.rouge.test.js` (3 rouges) ; sonde : 12 textes |
| PR-tl-f-03 | mineur | 820×1180 tactile, barre haute de chaque écran (menu ☰ du Dispo-Team, cloche, thème) | boutons 40×40 → 44×44 (la règle 44 px ne vit que sous 640 px) ; même famille à 820 : `.jw-knopf` (liste déroulante maison) 32–34 px de haut, `.jd-g-tun` 96×32, `.nav-faden-stern` 28×44, `.dt-leiste-alle` 166×40 | `src/styles.js:3671` `.mbt{width:40px;height:40px}` et `:3673` `.mainbar-tools .nbell{width:40px;height:40px}` dans `@media(max-width:1020px)` | l.3671 → ` .mbt{width:44px;height:44px}` ; l.3673 → ` .mainbar-tools .nbell{width:44px;height:44px}` (une pour une) ; pour la famille : une règle `@media(pointer:coarse){.jw-knopf,.jd-g,.dt-leiste-alle{min-height:44px}.nav-faden-stern{min-width:44px}}` posée après la dernière ligne citée | `tl-f-css.rouge.test.js` (2 rouges) ; sonde : 3 boutons |

## 5. Fautes DÉJÀ CONNUES, encore là sur la candidate (pas de nouveau n°, pas de second routage)
- **P078-F2** (parcours 078, profil QM, dite CORRIGÉE 9acb9cc02e sur a/lot-c-sid-1111 — ce commit n'est PAS dans la candidate) :
  vaut aussi pour le **Teamleiter**. Kosten & Erlöse › Baustellen : le champ « Rechnungs-Nr. (Kasten) » prend la frappe,
  « Vorschlag: Nr. … übernehmen » et « Betrag für Einsatzzeitraum eintragen » sont offerts ; résultat : toasts
  « Zuordnung gespeichert — der Verlauf konnte nicht geschrieben werden » (plus de 15 à la suite) et « Keine Berechtigung:
  Rolle „teamleiter“ hat kein Schreibrecht „Einsatztabelle“ » ; rien n'est écrit, tout disparaît au rechargement.
  `src/legacy/App.jsx:5894` (`<FinanzenView {...props} goto={go}/>` sans garde), `:17075`, `:17111`.

## 6. Écrans joués à la main (gestes), sans faute
- **Ziele** : « ＋ Ziel anlegen » ; titre vide → « Titel ist Pflicht », rien d'écrit ; titre de 630 signes + emoji, description de
  3000 signes avec `<b>` → « ✓ Ziel gespeichert », affiché sans débordement (1440), `<b>` rendu en texte ; tient au rechargement ;
  boutons « ✓ erreicht », « ✗ verfehlt », 🗑 présents.
- **Alle Aufgaben › ＋ Aufgabe zuweisen** : vide → « Titel ist Pflicht » ; titre sans Abteilung → « Empfänger (Rolle) wählen » ; le formulaire reste ouvert, rien d'écrit.
- **Koordination › ＋ Aufgabe zuweisen** : mène à « Alle Aufgaben » (voulu, `TeamleiterBereich.jsx` l.419-427 : « celle-ci ROUTE »).
- **Bestätigungen** : « 💬 Rückmeldung erfassen » grisé (le Teamleiter n'a pas `bestaetigung`, roles.js) — conforme.

- **Chaîne Aufgabe zuweisen** (Wortlaut l.82, 108, 147–149) : Abteilung « Einsatzleitung », titre de 200 signes sans espace + emoji,
  description avec `<script>` ; double clic sur « Zuweisen » → UNE tâche (« ✓ Aufgabe zugewiesen », 1 écriture `state:koordination`,
  1 cloche) ; visible dans Alle Aufgaben et dans **Überwachung** (« ⏳ Organisation noch nicht vorgeschlagen ») ; le compte
  Einsatzleitung la reçoit dans « Meine Aufgaben » avec « 📤 An Auftraggeber:in melden », « ▶ In Arbeit », « ✓ Erledigt ».
  `<script>` rendu en texte. Aucun débordement à 390, 820, 1440 (mot de 256 signes sans espace compris).
- **Cloche** (Benachrichtigungen) à 390 et 820 : le panneau s'ouvre, pas de débordement, filtres Heute / Woche / Monat / Alle.
- **WhatsApp** : « Kopieren » → « Kopiert », 0 écriture ; lien « WhatsApp » d'une personne → texte copié, `PATCH state:wa` 200, puce « ✓ ».
- **Notation & Stellungnahme** : « Nur Lesen — für Bewertungen und die Schuldfrage fehlt dir das Schreibrecht », aucun bouton d'écriture — conforme (roles.js, `notation`).
- **Protokoll & Archiv › Dokumentation** : « Als PDF herunterladen » et « Senden » grisés tant que « Inhalt anzeigen » n'est pas fait — conforme (Wortlaut l.4188, 4483).
- **Qualitätsmanagement**, **Wochen-Übersicht**, **Wochenbilanz**, **Monat & Statistik**, **Cockpit**, **Controlling**, **Tutorial**, **Assistenz** : ouverts aux 3 tailles, lecture, sans erreur.

## 7. Écrans dont les GESTES sont déjà joués par les parcours 011–020 (non rejoués ici — anti-répétition)
Disposition / Wochenplan / Cockpit (011) · Leistungsnachweise, Durchführung, Zeiterfassung (012) · Kraftstoff (013) ·
Material, Material-QR (014) · Anträge, Abwesenheiten (015) · Datencenter, Baustellen-Postfach, Sperre (016) ·
Kommunikation / Team, cloche (017) · Lohn, Statistik, Dokumentation (018) · Unterkunft, Fahrgemeinschaften, Projekte,
Verwaltung & System (019) · recherche, Mein Konto, hors ligne, Verlauf (020). Leurs fautes gardent leurs n° (P011-1 … P020-F15) ;
leur rejeu sur la candidate est le poste de M2.chef-preuves (v03, v04). Ici ces écrans ont reçu la mesure CSS aux 3 tailles (§3).
**Kommunikation › Team** : non refait (AVENANT 1 §3 : M2.hotfix-team-css le tient).

## 8. Observations (pas des fautes — tranché, avec la raison)
- **Trois nombres pour « nicht bestätigt »** chez le Teamleiter, même semaine : Bestätigungen « 0/5 » (personnes), radar de la
  Koordination « Schicht nicht bestätigt 5 » (personnes), Meine Aufgaben « 7 Schicht(en) nicht bestätigt » (Schichten :
  `TodoEcke.jsx` l.367-373 déplie offen + pendeln + geändert). Les unités diffèrent mais chaque nombre est juste dans la sienne ;
  le mélange personnes/Schichten du plan est déjà P011-3. Pas de nouveau n°.
- **WhatsApp** : le Teamleiter peut marquer un plan « envoyé » (`state:wa`), alors qu'il lit seulement l'Einsatztabelle (ordre du
  24.10). Tranché « pas une faute » : la vue `wa` est dans son menu exprès (roles.js l.269), aucun Bereich de la matrice ne garde
  `state:wa`, et le geste ne change ni le plan ni la paie. Si le coordinateur veut le fermer : interrupteur AUS (PROTOCOLE §5).
- **Ziele et Aufgaben sans longueur maximale** (titre 630 signes, description 3000 signes acceptés) : l'affichage tient ; à borner
  seulement si le serveur borne (comparer P017-3, Team : 4000 signes coupés sans un mot).
- **Famille de PR-tl-f-03**, vue après l'envoi : `button.linkbtn` « 🗑 » des Ziele et des Aufgaben = 12×44 px à 820 et 1440
  (cible de 12 px de large pour un geste qui supprime). Notée ici, même fiche.
- **Bannière « ⚠ STAGING · TEST »** : blanc sur rgb(138,110,46), 10 px, 3,64:1 — n'existe pas en prod (adresse de banc), non routée.
- Sonde : `cssMessen` ne lit pas `color(srgb …)` (color-mix) : ces textes sont sautés, pas jugés (`.zentrale-glied.an`).
