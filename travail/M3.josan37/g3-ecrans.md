# L07 Josan G3 · écrans que change `josan.antrag_arten` (règle du propriétaire 16:54Z, pour le contrôle visuel de nav37)

Branche : m3/josan-g3-38-1113 (train 38). Clé : app_config.read_from["josan.antrag_arten"], défaut AUS. Fiche : docs/schalter/josan-antrag-arten.md.

## AUS (clé absente) — ce qui doit être IDENTIQUE à la prod
Tous les écrans ci-dessous, pour tous les rôles : aucune différence visible. La grammaire de l'Assistant ne reçoit pas le zusatz « antrag » ; l'ordre Urlaub et son brouillon sont les mêmes au bit près (Urlaub sans date = contrôle OFFEN « Ohne Datum: du wählst die Tage im Formular. », décision du propriétaire 05:00Z, déjà au train).

## EIN — ce qui change
| écran (hôte de AssistentFrage) | où | rôles | changement EIN |
|---|---|---|---|
| Mitarbeiter · onglet « Heute » · « Frage an Josan » | App.jsx l.19984–19987 (MA) | Mitarbeiter (et tout profil qui ouvre la vue MA) | « Ich bin krank » → carte d'ordre « Krankmeldung » ; « Ich brauche Handschuhe » → carte « Sonstiger Antrag ». Le bouton ouvre le formulaire NOMMÉ (modal krank / sonstige) au lieu de Urlaub. Avec josan.handeln EIN aussi : brouillon « Wartet auf dein Ja » (Krankmeldung ; Material avec l'objet demandé). Lecture seule : refus dit. |
| Bureau · vue « Assistent » (grande) | App.jsx l.5969 | GF, TL, Admin, profils bureau avec l'Assistant | Les deux phrases sont reconnues comme ordres ; SANS porte antragVorbereiten chez cet hôte, le befehl est rendu tel quel (niveau « zeigen », pas de formulaire ouvert). À vérifier : aucun écran blanc, aucun bouton qui ne fait rien sans le dire. |
| Bureau · Start / Lage · « Frage an Josan » | App.jsx l.6164 | idem | idem |
| Dispo · pli « Frage an Josan » (AssistentFrageSpaet) | App.jsx l.11214 | Dispo, TL | idem |

## Ce que nav37 compare (captures AUS puis EIN, mêmes données)
1. MA « Heute » : saisir « Ich bin krank » → carte + oui → modal Krankmeldung ouvert ; « Ich brauche Handschuhe » → modal Sonstiger Antrag ; « Urlaub morgen » → modal Urlaub (inchangé).
2. Les 3 hôtes bureau : mêmes phrases → réponse sans formulaire, sans erreur.
3. AUS : les 3 phrases donnent exactement l'écran de la prod.
Aucun droit ni aucune vue retirés (fiche, § Droits).
