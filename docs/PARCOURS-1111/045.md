# PARCOURS 045 — Verwaltung · Anträge et Abwesenheit (11.11.2026)

> **OÙ JE M'ARRÊTE** : parcours joué (bureau + téléphone), 1 faute neuve (P045-1, banc rouge PGlite) + 1 complément (P045-2), 3 fautes déjà connues confirmées. Rapport complet.
> **PROCHAINE ÉTAPE** : corriger P045-1 (domaine verwaltung / porte de stockage `src/supabase.js`) et verdir le banc ③ ; facultatif : rejouer « 5,5 » dans l'Urlaubskonto dans un Chrome allemand réel, le Verfall du Übertrag au 01.04 en horloge simulée.

Joué en local seulement : build de production réel (Supabase factice `https://bank.supabase.co`), monde de banc
`scripts/r33/boot-bank` (PGlite, toutes les migrations, RLS par compte), Chromium avec le réseau coupé hors
127.0.0.1, compte `p-rolle-verwaltung@bank.test`, au bureau (1366×768) et au téléphone (390×844).
Écrans : Kommunikation › Anträge (`/antr`), Kommunikation › Abwesenheiten (`/abwesenheiten`), Personal › Urlaub (`/urlaubverw`).

| id | gravité | écran et geste | obtenu → attendu | cause fichier:ligne | correction proposée | domaine | banc |
|---|---|---|---|---|---|---|---|
| P045-1 | MAJEUR (base sans ligne `state:verwaltung` : base neuve, Staging remis à zéro ; en Prod la ligne existe, la faute y est latente) | Anträge › « ☎ Abwesenheit erfassen » › Fabian Nack, Urlaub, 25.–27.11.2026 › « Erfassen » (même chose par « Genehmigen » d'un Urlaub) | toasts « Urlaubstage konnten NICHT vom Konto abgezogen werden » puis « Erfasst — gilt sofort … » ; 403 `rpc/app_state_eigen_schreiben` ×2 (42501 « urlaubKonto » ne reçoit pas d'entrée ici) ; console « Teil-Schreibung abgelehnt — bleibt in der Warteschlange: state:verwaltung » ; l'Antrag est `genehmigt`, le compte ne bouge pas (Rest faux) → le compte est débité, comme quand la ligne existe (« 🏖 3 Urlaubstag(e) vom Konto abgezogen ») | le client écrit `state:verwaltung` par la « part » (`app_state_eigen_schreiben`) : la ligne absente, la lecture entière ne rend rien et la clé est traitée comme « à part » (`src/supabase.js:1054-1063`, repli `teilRueckfall` de `src/lib/kvEigen.js:207`) ; or la Verwaltung lit la ligne ENTIÈRE et la part « dispo » refuse `urlaubKonto` (`supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql` ④, spec `state:verwaltung` de 20261027040100 l.593-599). Une insertion REST directe de la même ligne passe (RLS) | côté client (préféré, aucun droit touché) : quand la session a le droit de lire la clé entière (`dokumente.medizinisch.select` pour `state:verwaltung`) et que la ligne manque, créer la ligne par REST (`insert … on conflict do nothing`) au lieu du repli « part » ; ou côté serveur, fonction NEUVE à côté de `app_state_eigen_schreiben` qui, pour une session qui lit la ligne entière et `app_state_schreibbar(clé)`, crée la ligne manquante telle quelle (interrupteur AUS par défaut) | verwaltung (porte de stockage : src/supabase.js) | `src/__tests__/parcours-045-1111/verwaltung-urlaubskonto-erstschreiben-pglite.rouge.test.js` (① ② verts, ③ ROUGE) |
| P045-2 | mineur (complète 055 F6) | Anträge › « ☎ Abwesenheit erfassen » › Krankmeldung › « Erfassen » | le bandeau promet « Krankmeldungen gelten sofort » (faux pour la Verwaltung, 055 F6) ; le toast dit « wartet auf Entscheidung (Einsatzleitung oder Geschäftsführung) » alors que la carte dit « Entscheidung: Einsatzleitung · Geschäftsführung · Administrator » ; pour l'Urlaub le toast dit « Geschäftsführung, Verwaltung oder Lohnbuchhaltung » (sans Administrator, Teamleiter selon droits) → un seul texte, celui des décideurs réels | `src/legacy/App.jsx:13338` (listes écrites en dur) et `:13505` | l.13338 : `tt("Erfasst — wartet auf Entscheidung")+" ("+antragEntscheiderWort(teTyp)+")"` (fonction déjà dans `src/modules/antraege/logic.js:949`) ; l.13505 : phrase construite depuis `darfEntscheiden("krank")` / `darfEntscheiden("urlaub")` (remplacement ligne pour ligne) | antraege | banc de 055 F6 (même ligne) |

## Constats déjà relevés par d'autres parcours, rejoués et CONFIRMÉS dans le profil Verwaltung (pas de banc neuf)
- 095 F4 : « Ablehnen » — la boîte dit « Dorian Hellmann · 2026-11-20 » (date brute, `App.jsx:13362`) et le message au Mitarbeiter « ❌ Dein Antrag wurde abgelehnt · 2026-11-20: … » (`App.jsx:13455`) alors que l'accord dit « genehmigt · 20.11.2026 ».
- 095 F3 / 015 F9 / 025 F3 : « Antrag genehmigen? » s'ouvre sous 🗑 rouge (`src/components/FrageHost.jsx:67`, `gefahr` vrai par défaut).
- 055 F6 : le bandeau « Krankmeldungen gelten sofort » chez un profil qui ne décide pas la Krank.

## Gestes joués sans faute
- Connexion Disposition/Verwaltung ; Lage › « Anträge entscheiden 2 » ; menus Kommunikation › Anträge / Abwesenheiten, Personal › Urlaub (bureau et téléphone : aucun débordement horizontal, scrollWidth = 390).
- ☎ Abwesenheit erfassen : vide → « Mitarbeiter und Datum wählen » ; bis < von → « Bis-Datum liegt vor Von-Datum. » (formulaire gardé) ; Urlaub accordé sur-le-champ (débit de 3 jours, avis « 1 geplante Schicht — Einsatzleitung muss freigeben ») ; même jour une 2e fois → « 26.11.26 — bereits erfasst — ein Tag zählt nie zweimal » ; note de 400 caractères + emoji enregistrée.
- Urlaub : « → in Prüfung » ; « Genehmigen » → boîte avec « Rest 21 → 20 (−1 Tag) », double tap sur « Ja, genehmigen » → un seul débit (genommen 3 → 4) ; « → ablehnen » d'un accordé : motif obligatoire (vide et espaces → bouton inactif), motif avec emoji → « Antrag abgelehnt — Tage zurückgebucht: 1 » (genommen 4 → 3), un seul message au Mitarbeiter.
- « → stornieren » d'un accordé : motif obligatoire, « Antrag storniert — 0 Tage zurückgebucht (nichts war abgezogen) » juste (rien n'avait été débité).
- Krankmeldung / Vorschuss / Schicht-Tausch : la Verwaltung voit, ne décide pas, l'écran le dit (« ⏳ Entscheidung: … », « die Entscheidung treffen Geschäftsführung und Lohnbuchhaltung »).
- Urlaub-Verwaltung › « ✎ bearbeiten » : Übertrag −3 → « Werte dürfen nicht negativ sein » (ligne reste en édition) ; Anspruch vide → « — Kein Urlaubsanspruch hinterlegt » ; Jahr vide → année courante.
- Abwesenheiten : recherche « Timon » → « 1 Treffer », recherche sans résultat, téléphone.
- Rechargement au milieu de `/antr` → retour à la Lage : décision du propriétaire du 05.11 (`src/lib/startAnsicht.js`), pas une faute.

## Ce que je n'ai pas pu jouer, et pourquoi
- Corbeille (`papierkorb`) : le double PgRest du banc refuse la sélection `daten->>vorlage` (400 P0001 « Bezeichner ») — limite du banc, pas de l'app.
- AU-Bescheinigung : aucun fichier dans le monde de banc (voir 095 F1).
- « 5,5 » dans « Genommen » (Urlaubskonto) : Chromium sans interface a retiré la virgule (valeur 55 enregistrée, Rest −31) ; dépend de la locale du navigateur (`input type=number`), non confirmé dans un Chrome allemand réel — à vérifier par le domaine verwaltung ; la plausibilité (Anspruch 99 999 accepté) est déjà 055 F2.
- Deux onglets sur le même Antrag (fait par 095 F2), hors ligne pendant la décision (055 F3), Verfall du Übertrag au 01.04 en horloge simulée : non rejoués faute de temps.

## Tête poussée
Banc + rapport : `4d29cd257e` ; ce commit « RAPPORT FINAL » est la tête de `a/parcours-045-1111` (hash dans le dernier message de la fenêtre).
