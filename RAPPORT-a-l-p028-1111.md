# RAPPORT — a/l-p028-1111 (A.l-p028, poste P028-3)

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; au départ, origin/coord/train-ecrans-5 @ac82d59cc9 ne la contenait pas encore).
Fichier touché : `src/lib/fehlerKlartext.js` seulement (2 lignes remplacées, 2 lignes de commentaire). Aucune migration. Aucun geste prod/staging.

## Wagon 1 — fait
| n° | faute | correction | banc (rouge avant → vert après) |
|---|---|---|---|
| P028-3 | deux « Senden » simultanés de la même pièce → toast rouge « Kollision: state:notifv2 » (nom interne d'une clé) | règle de collision : reconnaît aussi « Kollision: <clé> » (`sSet`) et « Kollision (veraltet): <clé> » → `KOLLISION_MELDUNG`. Une phrase allemande après « Kollision: » et « Kollision mit Schicht am Montag » restent telles quelles. Textes levés par supabase.js / storage.js non touchés. | `src/__tests__/parcours-028-1111/kollision-klartext.rouge.test.js` (repris de a/parcours-028-1111) : 2 rouges + 2 témoins → 4/4 |
| T5 (rejoué de a/rev-lib-1111, 6d12f7208) | `\b` ne voit pas une lettre accentuée : « clé non admise », « écriture refusé », « accès non autorisé », « clé déjà prise » sortaient en français | `FRANZOESISCH` borné par `\p{L}\p{N}_` (drapeau `u`) | `src/__tests__/l-p028-1111/t5-franzoesisch-mit-akzent.test.js` (neuf) : 4 rouges + 1 témoin → 5/5 |

Décision (PROTOCOLE §5) : de a/rev-lib-1111 je ne rejoue que la ligne de fehlerKlartext.js (T5) ; T6–T13 du même commit portent sur d'autres fichiers (autres propriétaires). Le premier commit de cette branche sur le fichier (76f83cbab) est déjà dans la base. Pourquoi : Wortlaut « ein Fehlertext ist ein deutscher Satz, kein Rohtext » (en-tête du fichier, Audit G7).

## Bancs joués (codes nus)
- `npx vitest run src/__tests__/parcours-028-1111/kollision-klartext.rouge.test.js` → avant exit 1 (2 rouges, 2 verts) ; après exit 0 (4/4)
- `npx vitest run src/__tests__/l-p028-1111` → avant exit 1 (4 rouges, 1 vert) ; après exit 0 (5/5)
- `npx vitest run src/__tests__/k4/g7-fehler-klartext.test.js` → exit 0 (23/23)
- `npx vitest run src/__tests__/agenten-fix-app-boot-ablauf-und-refus-uebersetzt.test.js` → exit 0 (5/5)
- `npx vitest run src/lib/__tests__/agenten-konf2-s37-die-tuer-des-mitarbeiter-portals.test.js` → exit 0 (23/23)
- voisins des deux modules qui importent fehlerKlartext (anforderungen ×3, chat audit2-f3) → exit 0 (4 fichiers, 30/30)
- `npm run build` → exit 0

## Chiffres
Lenteur : sans objet (une expression régulière par toast, pas de requête). Serveur / CSS : sans objet (fichier de texte pur).

## Observation hors poste (pas une faute de mon fichier)
- L'envoi perdant laisse ses `file:doku-*` sans rattachement (028.md) : domaine dokumentation (M1.c-projekte), recommandation du parcours « ne rien supprimer » — rien à faire ici.

## Wagon 2 — revue en profondeur de fehlerKlartext.js (fait)
Méthode : les 100 rapports `docs/PARCOURS-1111/*.md` des branches a/parcours-*-1111 relus sur « fehlerKlartext » (3 mentions : P028-3 ici ; 050 F2/F3 sont des écrans qui ne passent pas par fehlerKlartext — App.jsx et papierkorb, autres propriétaires, déjà dans leurs rapports). Puis crible : les 774 textes `RAISE EXCEPTION` de supabase/migrations et les 702 `throw new Error` de src passés dans `fehlerKlartext` ; ce qui sortait nu a reçu une règle. Un banc par règle, rouge avant (80 assertions rouges sur 7 fichiers), vert après.

| règle | ce qui sortait nu | maintenant | banc |
|---|---|---|---|
| R1 | français sans mot-clé des triggers et de src/lib : « app_state_eigen : « state:… » n'est pas à moi », « G41 : state:eventlog est un journal, il ne s'efface pas », « D-4 : … ne se réécrit que par son auteur », « sGetPraefix : préfixe vide », « valeur illisible » | refus → « Der Server hat diese Aktion abgelehnt. » ; panne → phrase générale ; un Kopf allemand reste. « state:ist » ne compte plus comme le mot allemand « ist » | r01-franzoesisch-allgemein (27) |
| R2 | nom de clé dans une phrase allemande du serveur (« Keine Berechtigung für state:material », « … state:antraege ist nicht lesbar ») ; nom de droit ou de fonction entre parenthèses en queue d'un refus (« (sonder.aufgabe_geben) », « (plan_spalten_rechte) ») | la clé porte le nom de la maison (table de kollisionsText, lue par `kollisionsMeldung`, fichier non touché) ; une clé inconnue reste ; la parenthèse technique en queue d'un refus tombe ; le texte d'origine reste dans la Diagnose | r02-schluesselnamen (6) |
| R3 | CHECK 23514, « value too long » 22001, « deadlock detected » / 40001 / 40P01, PGRST116 « JSON object requested… », PGRST202/204/205, « schema cache », « … does not exist » 42883/42P01/42703 | ungültig / zu lang / « Server war gerade beschäftigt » / « Eintrag nicht gefunden » / « Diese Funktion kennt der Server noch nicht — Seite neu laden » | r03-postgres-postgrest (19) |
| R4 | FAUX SENS : « QuotaExceededError … exceeded the quota » disait « Dienst gesperrt — Betreiber informieren » ; « NotAllowedError: Permission denied » (micro, caméra, presse-papiers) disait « deinem Profil fehlt das Recht — Admin fragen ». Nus : « Loading chunk 12 failed », « Importing a module script failed » | « Der Speicher dieses Geräts ist voll … » ; « Der Browser hat den Zugriff nicht erlaubt … » ; « Dieser Bereich konnte nicht geladen werden — Seite neu laden ». « Failed to fetch dynamically imported module » reste « Keine Verbindung » | r04-geraet-browser (15) |
| R5 | « Payload too large », 413, « exceeded the maximum allowed size », « mime type … not supported », 415, « Edge Function returned a non-2xx status code », « Failed to send a request to the Edge Function » | « Die Datei ist zu groß. » / « Dieses Dateiformat wird nicht unterstützt. » / Server / Netz | r05-dateien-edge (12) |
| R6 | Auth : « Email link is invalid or has expired », « otp_expired », « For security purposes, you can only request this after N seconds », « User is banned », « session_not_found » | Link abgelaufen / « Bitte N Sekunden warten … » / Konto gesperrt / neu anmelden | r06-anmeldung (7) |
| R7 | « undefined », « null », « NaN », « [object Object] » seuls ou derrière un Kopf ; anglais technique que la liste de mots ne voyait pas (« Database error saving new user », « Unexpected failure, please check server logs ») | phrase générale. Un OBJET sans message reste « [object Object] » : contrat de `sendeFehlerText` (module chat, banc audit2-f3 ①) | r07-nackt-englisch (14) |

Non-régression : 9 474 textes d'écran de l'app (`tt("…")`, `toast("…")`, `ttSatz("…")` de src hors bancs) passés dans l'ancienne et la nouvelle version : 0 écart (un faux positif trouvé en route — « Notiz an den Sakra (was genau korrigieren?) » — corrigé et gardé comme témoin).

### Chiffres (wagon 2)
- coût par texte (9 474 textes × 5 passes) : 5,0 µs → 7,5 µs par appel (une fois par toast : sans effet à l'écran).
- textes RAISE/throw du crible qui changent : 140 (français → allemand, clés nommées) ; textes d'écran qui changent : 0.

### Bancs joués (wagon 2, codes nus)
- `npx vitest run src/__tests__/l-p028-1111` (7 fichiers neufs + t5) → avant exit 1 (80 rouges) ; après exit 0
- les 29 bancs qui lisent fehlerKlartext / toastText / sendeFehler / kollisionsMeldung / KOLLISION_MELDUNG + les 7 neufs → exit 0 (36 fichiers, 447/447), dont kollision-klartext.rouge 4/4, k4/g7-fehler-klartext 23/23
- `npx vitest run src/modules/anforderungen src/modules/chat` → exit 0 (69 fichiers, 532/532)
- `npm run build` → exit 0

### Vu, hors de mes fichiers (rien écrit ailleurs)
- Bandeau hors ligne « 1 Eingabe vom Server abgelehnt · state:notifv2 — keine Berechtigung » (002.md P002, 001.md) : la clé `state:notifv2` n'a pas de nom dans la table `FESTE_SCHLUESSEL` de `src/lib/kollisionsText.js` (propriétaire A.l-revue-b) — RENDU « FAUTE » envoyé sur le bus.
- 050 F2 (`App.jsx:3606`, PasswordModal) et 050 F3 (PapierkorbAnsicht) : écrans qui n'appellent pas fehlerKlartext ; déjà portés par le rapport 050, propriétaires A.u-app2 / papierkorb.

## POINT D'ARRÊT
Wagon 1 (P028-3 + T5) rendu. Wagon 2 (R1–R7) rendu à A.chef-lib. Poste fini côté fenêtre ; reste : attendre le VERDICT, fusionner la tête de origin/coord/train-ecrans-5 à chaque « TRAIN n en prod ».
