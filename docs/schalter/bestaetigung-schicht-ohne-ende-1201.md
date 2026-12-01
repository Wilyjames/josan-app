# bestaetigung:schicht_ohne_ende_1201 — F4 : une Schicht sans heure de fin n'est pas « jamais finie »

**Décision de la propriétaire (30.11, bus inbox/M3/20261130T211331Z-M3alt-M3-dec4.md §A.2).** On aligne le client sur le juge du serveur.

**Pourquoi.** Le serveur (`trg_15y_conf2_vorbei` → `conf2_schicht_ende_plan`) juge qu'une Schicht sans heure de fin lisible est finie au plus tard le surlendemain à 00:00 (jour + 2) : le Mitarbeiter n'y répond plus lui-même (42501 « Die Schicht ist vorbei »). Le client disait « jamais finie » : le bouton « bestätigen » restait actif des semaines après, et la porte refusait.

**Ce que fait la clé (client seul, aucune migration ; pas dans ETAT-CIBLE, règle t12).**
| Valeur | Effet |
|---|---|
| absente / autre que `"an"` | comme hier : sans heure de fin, le MA peut toujours répondre lui-même |
| `"an"` | `selbstAntwortErlaubt` et `selbstAntwortErlaubtAusSnap` (porte « Ganze Woche ») prennent, faute d'heure de fin, jour + 2 à 00:00 ; après, la main passe à l'Einsatzleitung (texte RUECKWIRKEND_TEXT). Avec une heure de fin : rien ne change. |

Paie : aucun calcul ne change ; le serveur refusait déjà → cmp IDENTIQUE attendu.
Repris du patch `travail/M3/NUIT-1130/decisions/f4-schicht-ohne-ende.patch` (écrit sur train47/48), rebasé sur train60, sous clé.

**Allumer.** `update public.app_config set value = value || '{"bestaetigung:schicht_ohne_ende_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'bestaetigung:schicht_ohne_ende_1201' where key = 'read_from';`

**Bancs.** `src/__tests__/f4-schicht-ohne-ende/vorbei-ohne-uhrzeit.test.js` ; `tor.test.js` (« sans horaire » : vrai sous AUS, nouveau cas AN) ; `zelle-bestaetigbar-nach-versand.test.js` (nouveau cas AN).

## Nachbesserung (01.12, réserves M3 e1 + e2)

**e1 — la lecture de l'Uhrzeit.** Le lot F4 lisait l'heure par `splitUhrzeit` (format.js, `^HH:MM-HH:MM`) ; le serveur (`conf2_schicht_ende_plan`, 20261107180000 ; `conf2_schicht_ende(jsonb)`, 20261103090000) prend les DEUX PREMIERS `H:MM` n'importe où (`regexp_matches(u, '(\d{1,2})[:.](\d{2})', 'g')`). « 7:00 bis 15:00 », « ca. 07:00-15:00 », « von 6.30 bis 14.45 Uhr » : le serveur clôt à l'heure de fin, le client AN attendait J+2. Sous la clé, le client lit maintenant comme le serveur (`f4SchichtEndeWieServer`, fin de `src/modules/bestaetigung/logic.js`) : fin = jour + bis (+ 1 jour si bis ≤ von), moins de deux `H:MM` ou des minutes > 59 → J+2 00:00. `splitUhrzeit` n'est pas touché (autres appelants).

**e2 — le fuseau.** Le lot F4 posait J+2 00:00 par `setHours`/`setDate` en heure LOCALE : sous UTC, 23 h trop tôt pour un lundi enregistré à minuit Berlin ; à New York, 6 h trop tard. Sous la clé, jour et heure sont ceux de BERLIN (`berlinTag`, `berlinTagPlus`, `berlinInstant` de src/lib/dates.js), comme le `at time zone 'Europe/Berlin'` du serveur, y compris l'heure inexistante/ambiguë des nuits de bascule (même instant que Postgres).

**Ce qui change par rapport au tableau ci-dessus.** Sous `"an"`, `selbstAntwortErlaubt` et `selbstAntwortErlaubtAusSnap` prennent la fin du serveur pour TOUTE Schicht (avec ou sans heure) : jour de Berlin du lundi + tag (Einsatz : l'`uhrzeit` du plan, sinon « von-bis ») ou `snap.d` (porte « Ganze Woche »). À Berlin, une heure lisible au format `HH:MM-HH:MM` donne le même instant qu'hier ; hors Berlin, la porte par snapshot ne décale plus de l'écart de fuseau. AUS : `schichtEnde` / `schichtEndeAusSnap` seuls, octet pour octet comme hier. `schichtEnde` lui-même (paie, board, rueck) n'est pas touché.

**Minutes > 59 (règle depuis la Nachbesserung 2, voir plus bas ; hier : « écart connu, non comblé », le client prenait J+2).** Sous `"an"`, des minutes > 59 dans l'un des deux premiers `H:MM` (« 07:75-15:00 », « 7:00-15:75 ») : jamais répondable par le MA, sur les deux chemins.

**Bancs (Nachbesserung).** `src/__tests__/f4-schicht-ohne-ende/server-gleich.test.js` (les vraies fonctions du serveur relues des migrations, jouées dans PGlite ; 25 textes × 5 jours dont les deux nuits de bascule ; chemin plan et chemin snapshot ; à la minute) — sous TZ=UTC, Europe/Berlin, America/New_York ; `vorbei-ohne-uhrzeit.test.js` et `tor.test.js` (cas AN) exprimés en heures de Berlin.

## Nachbesserung 2 (01.12, réserve M3 R1 — minutes > 59 : jamais répondable)

**L'écart d'hier.** Minutes > 59 dans l'un des deux premiers `H:MM` (« 07:75-15:00 ») : `conf2_schicht_ende(jsonb)` LÈVE (cast `::interval`) sur le snapshot écrit, donc l'écriture du Mitarbeiter est refusée ; le client prenait J+2 00:00 (la retombée de `conf2_schicht_ende_plan`) et offrait le bouton jusque-là. Le chemin Einsatz était touché aussi : le snap écrit reprend l'Uhrzeit du plan.

**La règle (décision M3, client seul, aucune migration serveur).** Sous `"an"`, `f4SchichtEndeWieServer` (fin de `src/modules/bestaetigung/logic.js`) rend pour ces textes le plus petit instant d'une Date (`f4NieAntwortbar`) : `selbstAntwortErlaubt` (Einsatz) et `selbstAntwortErlaubtAusSnap` (porte « Ganze Woche ») disent NON pour tout `now`, même avant la Schicht — comme le serveur, qui refuse l'écriture. La main passe à l'Einsatzleitung (RUECKWIRKEND_TEXT). Comme le serveur, seuls les DEUX PREMIERS `H:MM` comptent : un seul `H:MM` (« ab 9:75 ») → J+2 ; un troisième fautif (« 07:00-15:00 (08:99) ») → ignoré.

**Sous AUS, rien ne change** (`schichtEnde` / `schichtEndeAusSnap`, octet pour octet).

**Bancs (Nachbesserung 2).** `server-gleich.test.js` : textes « 7:00-15:75 », « 07:60-15:00 », « ab 9:75 », « 07:00-15:00 (08:99) » ajoutés ; chaque texte où le serveur lève est « jamais répondable » sur les deux chemins (l'épingle d'hier — client J+2 — est remplacée) ; cas en clair « 07:75-15:00 » AN = [false, false, false, false] la veille et des semaines après, AUS = hier. Sous TZ=UTC, Europe/Berlin, America/New_York.


## ef-5 / ef-6 — Uhrzeit, die kein Text ist (Reserve M3, 01.12)

- Ist `uhrzeit` (Plan) bzw. `u` (Snapshot) kein Text, liest der Server den **jsonb-Text** (`->>`): Schlüssel nach Länge,
  dann Byte geordnet; Zahlen wie `numeric::text` (nie Exponentialschreibweise: `1e-7` → `0.0000001`). Der Client liest
  genauso (`f4TextWieServer` / `f4JsonbText` / `f4ZahlText` in `src/modules/bestaetigung/logic.js`).
- **Grenze**: abschließende Nullen einer Zahl (`7.30`) gehen schon bei `JSON.parse` im Client verloren (`7.3`); der Server
  speichert, was der Client sendet (`7.3`). Beide lesen also dasselbe — nur die ursprüngliche Schreibweise ist weg. In der
  Produktion ist das Feld ein Text; der Fall ist nicht beobachtet.
- Bank: `src/__tests__/f4-schicht-ohne-ende/server-gleich.test.js` (ef-5, ef-6: Vergleich mit `x::jsonb::text` in PGlite).
