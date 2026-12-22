# `fix:dokument_baustellen_1222` — LN einer Baustellengruppe: die Kästen bleiben am Dokument

**Clé** : `read_from["fix:dokument_baustellen_1222"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (défaut relevé par VITESSE-SERVEUR, transmis par COORD2 le 22.12.2026).
Clé client seulement : aucune migration, aucune lecture réseau de plus. Une clé `fix:` n'a pas de ligne plan.js.

**Relevé** (prod h88 dbfa2a166c) : un LN né d'une grappe (`LnwTab.jsx` « LN anlegen », `planFolger.js`) appelle
`dokumentAblage.nachfuehren({ baustelle, baustellen: [...] })` ; `baustelle` est le PREMIER Kasten de la grappe
(`lnwPlanEingaben.js` → `lnw.js`), `baustellen` les nomme tous. `neuesDokument` ne recevait que `baustelle`, et
`normDokument` (objekt.js) ne nomme pas `baustellen` : le LN ne gardait que le premier Kasten, les autres étaient perdus.
Les lecteurs qui cherchent ses Kästen — `lnDokumentAngenommen.js#kastenHatAngenommenesDokument` (Rechnung : LN-Pflicht),
`abschluss/logic.js` — ne le trouvaient donc que sous le premier, même accepté au Postfach. Un LN rangé sans `baustelle`
(appelant qui ne donne que la liste) n'était trouvé sous aucun.

**AN** : à la naissance et à chaque version neuve, `nachfuehren` pose `baustellen` = les Kästen de la grappe (triés, sans
doublon) ; `normDokument` les garde ; la tête (`dokumentKopf`) les porte. Un LN accepté compte pour chacun de ses Kästen.

**Profil** : Geschäftsführung, Einsatzleitung, Abrechnung und LN-Management — ein angenommener Leistungsnachweis einer Baustellengruppe zählt für jeden Kasten der Gruppe (Rechnung, Abschluss). Sonst nichts.

**Standardwerte** : clé absente = AUS = hier : aucun écrivain ne pose `baustellen`, et `normDokument` ne nomme le champ
QUE s'il est posé — tous les documents existants sont rendus à l'octet comme hier.

**Rückweg** : clé retirée → plus aucune liste n'est posée (un LN neuf naît comme hier). Les LN écrits sous AN gardent leur
liste dans le magasin (elle dit un fait vrai : leurs Kästen) ; rien d'autre ne reste, aucune donnée n'est réécrite.
Limite : un LN né avant l'allumage ne reçoit sa liste qu'à sa prochaine version (rien n'est rattrapé en masse).

**Fichiers** : `src/lib/dokument/vitesseServeurFix1222.js` (neuf, la clé), `src/lib/dokument/objekt.js` (`normDokument`,
`neuesDokument`), `src/lib/dokument/ablage.js` (`nachfuehren`) — sans changer le nombre de lignes (fichiers cités par numéro).

**Bancs** : `src/lib/dokument/__tests__/vitesse-serveur-fix-1222.test.js` ① (AUS = hier, le lecteur ne trouve pas ; AN = la
liste à la naissance et à la version, le lecteur trouve sous chaque Kasten ; Rückweg).
