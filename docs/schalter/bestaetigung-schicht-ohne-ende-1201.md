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
