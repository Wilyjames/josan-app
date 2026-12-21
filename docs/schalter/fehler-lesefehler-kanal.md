# fehler:lesefehler_kanal — der Fehlerkanal der Abfragen, benannt (T44 I2, 17.11.2026)

**Clé** : `read_from["fehler:lesefehler_kanal"] = "an"` — STANDARD AUS (absente). Clé client, sans migration.
Lue par `src/lib/lesefehlerKanal.js` (`LESEFEHLER_KANAL`, `lesefehlerKanalAn`, « Der einzige Leser des Schalters (Standard AUS) ») au moyen du lecteur pur `src/lib/schalterKarte.js` ; branchée une fois sur le QueryClient par `src/data/queryClient.js` (`kanalAnschliessen(queryClient)`).
Commits d'origine : a068482c09 (« I2 (T44) : vert — canal lib/lesefehlerKanal.js branche sur le queryClient … fehler:lesefehler_kanal AUS = le gel ») et 9837c229dc (« le canal lit la clé par lib/schalterKarte.js, plus par backendFlag.js »), 17.11.2026. Fiche écrite le 19.12.2026 par C2-FICHES-POSE-N (compte 2) : la clé était lue par le code sans fiche (C2-MANIFESTE-V2).

**Profil** : alle Profile — das Band „Quelle fehlt“ sieht jedes Profil, das eine Abfrage startet ; es nennt nur den Namen des Moduls (z. B. „Kraftstoff“), keine Daten, keine Namen von Mitarbeitern, keine Beträge.

## Ce que la clé ouvre
Phrases du code (`lesefehlerKanal.js`, en-tête) : « Eine gefallene sGet-Lesung geht schon ans Band « Quelle fehlt » (lib/leseFehler.js). Eine gefallene useQuery-Abfrage NICHT : der Schirm zeigt bestenfalls seinen eigenen Hinweis, das Band schweigt. Unter `fehler:lesefehler_kanal` (STANDARD AUS) hört dieser Kanal auf den Query-Cache : fällt eine Abfrage (nach ihren Wiederholungen), steht ihr NAME im Band — `meta.lesefehler` der Abfrage, sonst der Name des Moduls ihres queryKey. Gelingt eine Abfrage dieses Namens wieder und ist keine andere desselben Namens mehr gefallen, verschwindet der Eintrag. »
- Banc : `src/__tests__/t44-i2/i2-lesefehler-kanal-benannt.test.js`.

**Rückweg** : clé absente ou ≠ "an" → « AUS : nichts geht ans Band (der Gel) » : l'app est identique à celle d'avant. « Gelöscht wird immer nur, was dieser Kanal selbst gemeldet hat. » En base : rien n'est écrit ; les entrées vivent dans la liste « Quelle fehlt » de l'onglet (`src/lib/kvEigen.js`, préfixe `lesefehler:`) et rien ne reste en base après l'arrêt.

## Valeurs par défaut posées (sources)
- Noms affichés : la table `MODUL_NAMEN` de `lesefehlerKanal.js` (racine du queryKey → nom allemand), ou `meta.lesefehler` de la requête.
- Moment : après les répétitions propres à la requête (« nach ihren Wiederholungen ») ; rien de nouveau à régler.
- Ce qui n'est PAS un Lesefehler (code) : « ein Rechte-Nein (401, 403, 42501), offline (das Band « Offline » sagt es), eine Abfrage ohne Namen » ; `PGRST301` est aussi compté comme refus de droit, une requête annulée n'est pas comptée.
- Aucun signal de `src/modules/signale1216/signalPlan.js` n'est créé : le kanal écrit dans le bandeau existant « Quelle fehlt », rien n'est envoyé.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — le kanal ne fait que NOMMER une requête tombée (« Lohn », « Projekte » figurent dans `MODUL_NAMEN` comme noms de module) ; il ne lit aucun montant, ne déclenche rien sur la paie ni sur les projets.

**Empfehlung: an** — une lecture tombée est dite à l'écran au lieu d'un silence (règle du dépôt : « ce qui n'est pas lu est dit nicht gelesen ») ; affichage seul, aucun refus de droit ni hors-ligne compté, rien d'écrit.
