# Interrupteur `lohn:ln_versionen_uez_schutz_1117` — A3, vérification Lohn (17.11.2026) — PROTECTION SEULE

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:ln_versionen_uez_schutz_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu dans `lnZuschlagVersionen` (src/lib/lohn.js, appelé par `normSd`) par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord, puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Quand les versions LN-ABGLEICH des majorations sont injectées, une règle ÜZ posée par erreur comme Wochentag-Regel Mo–So (`zuschlagSaetze.js#uezAlsWochentag`) : (a) placée avant le Sonntagszuschlag, elle devient la base de la version « Sonntag 50 % » — 50 % sur toutes les heures de tous les jours ; (b) elle n'est pas vue comme un ÜZ, un second « ÜZ über 8 h » s'ajoute. | Cette règle n'est ni la base de la version Sonntag, ni invisible pour la version ÜZ. Le monde standard (sans cette règle) est injecté à l'identique. | calcul de paie (protection) | `src/__tests__/lohn-1117/a3-ln-versionen-uez-wochentag.test.js` |

L'INJECTION ne se rejoue pas en production aujourd'hui (une version LN-ABGLEICH y est déjà enregistrée, `ln-z-uez`) : la clé protège une installation neuve, une restauration, ou un retour arrière des versions.

**Correction du 18.11.2026 (lecture seule de la prod, M6) : la règle elle-même EXISTE en production.** `state:lohnsaetze` porte une règle « Überstundenzuschlag » de type « tag », lundi à dimanche, 25 %, active, valable dès le 01.09.2026 (`zuschlagSaetze.js#uezFalschAngelegt` = vrai). Elle compte chaque heure travaillée. **Cette clé ne la corrige pas** (mesuré : clé allumée, même résultat). Le remède est dans l'app : Stammdaten › Zuschläge, « In ÜZ nach 8 h umwandeln » — décision du propriétaire, jamais par SQL.
Limite : l'injection se fait au chargement des Stammdaten ; si elles se chargent avant que `read_from` soit lu, c'est l'injection d'avant qui s'applique à ce chargement.
Retour en arrière : supprimer l'entrée.
