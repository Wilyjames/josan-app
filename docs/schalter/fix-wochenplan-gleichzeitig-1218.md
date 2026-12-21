# `fix:wochenplan_gleichzeitig_1218` — Interrupteur : deux onglets, même Kasten : rien ne se perd sans un mot (18.12.2026, R7-FIX)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"fix:wochenplan_gleichzeitig_1218"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `wochenplanGleichzeitigAn()` (`src/lib/wochenplanGleichzeitig.js`, `schalterAn(...) === true`, repli false). Interrupteur CLIENT, aucune migration. `src/lib/woche.js` et la paie : non touchés.

**Profil** : alle Profile, die den Wochenplan schreiben (Einsatzleiter, Disposition, Geschäftsführung, Administrator) — Feld „Baustellen-Name“ im Kasten und die Box „Gleichzeitige Änderungen im Plan“. Kein neues Recht.

## Pourquoi (recette à sec R7 (B)+(C) de RACCORD, `scripts/recette-r7-1218/zwei-tabs.mjs`)
| Cas | Constat (AUS) | Sous `"an"` |
|---|---|---|
| (C) onglet fermé < 400 ms après la frappe | Le texte vit dans le minuteur `spaetMs` de StabilesFeld ; le dernier souffle d'App vide la file de la semaine, pas ce minuteur : perdu sans un mot. | Le champ écoute `pagehide` / `visibilitychange` (caché) en CAPTURE et vide son minuteur dans `flushSync` (`src/components/stabilesFeldAtem.js`) : la semaine entre dans la file, le dernier souffle d'App la dépose (P8), elle part au chargement suivant. |
| (C) suite : l'onglet rouvert | La file renvoie la semaine déposée au chargement suivant (le serveur la reçoit), mais l'onglet rouvert garde la semaine lue AVANT : l'ancien nom s'affiche. | Une semaine renvoyée par la file est relue par l'écran (`zustandNeuLesen`, après la fenêtre anti-écho de 1600 ms) — `planung.js`, fin du fichier. |
| ①② même champ, deux onglets | L'onglet B reçoit le conflit (panneau « Gleichzeitige Änderungen im Plan », « Meine behalten / Die andere behalten »), mais le panneau titre le chemin brut `blocks.0.titles.0`, et un toast rouge FAUX dit « Die Woche ist nur zur Hälfte gespeichert … ([object Object]) » (les faits de la fusion `{code, pfad}` lus comme un code d'échec). | Le panneau dit « Baustellen-Name » ; le champ le dit aussi (« Inzwischen von jemand anderem geändert. Dein Text: „…“ — Zu entscheiden », prop `gleichzeitig`) ; seuls les codes du magasin (chaînes) restent un demi-enregistrement. |

Juge de RACCORD (accord COORD 22:02 / 22:15) : MELDUNG reconnaît « dieselbe Stelle geändert|Meine behalten|Gleichzeitig geändert » ; (C) lu APRÈS la réouverture (serveur puis écran). Mesuré à sec : AN → 5/5 verts ; AUS → (C) zu-vor-senden ROUGE (contre-épreuve).

Banc : `src/components/__tests__/wochenplan-gleichzeitig-1218.test.js` ; preuve à sec : `node scripts/recette-r7-1218/zwei-tabs.mjs --trocken --schalter fix:wochenplan_gleichzeitig_1218=an --sortie <hors dépôt>`.

## Câblage
- `StabilesFeld.jsx` : 1 ligne (le crochet) + l'import sur la ligne d'import existante.
- `App.jsx` : 0 ligne ajoutée (import sur une ligne existante ; le filtre `planHinweiseFuerMeldung` dans `planHinweiseMelden` et la prop `gleichzeitig={titelKonflikt(…)}` du champ kasten-titel remplacés en place).
- `planung.js` : abonnement (b) en fin de fichier.
- `PlanKonflikte.jsx` : import et libellé remplacés en place.

## Basculer
```sql
update public.app_config set value = value || '{"fix:wochenplan_gleichzeitig_1218": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière (AUS) : `value - 'fix:wochenplan_gleichzeitig_1218'`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — corrige deux pertes ou fausses alertes du Wochenplan (texte perdu à la fermeture de l'onglet ; toast rouge faux « nur zur Hälfte gespeichert … [object Object] »). Le conflit montre les deux textes réels, rien d'inventé ; aucune migration, aucun droit changé, hors R3. Recette à sec RACCORD : AN 5/5.
**À allumer avec** : rien.
**Rückweg** : `update public.app_config set value = value - 'fix:wochenplan_gleichzeitig_1218' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Plan de la semaine (Baustellen-Name) ; la fiche indique que la paie n'est pas touchée.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
