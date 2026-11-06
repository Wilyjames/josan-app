# AUDIT — Dokumente / LN / Postfach / QM (LAUF 4, prod a1f95e4a4)

Auditeur adverse, sous C. Rien corrigé. Bancs : `bancs/` (à copier sous `src/__tests__/audit-dokumente/` pour les jouer).

## Constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| D-1 | **Bloquant** (perte de pièce) | `src/legacy/App.jsx:14891` (SpeicherView.freigebenWoche) ; cause `src/modules/ln/hooks.js:85,782` (perf-0311 `einmal:true`) | « Speicher freigeben » d'une semaine détruit (`dateiEntfernen`, irréversible) le binaire partagé par un LN d'une AUTRE semaine, encore non vérifié. | `bancs/a2-speicher-woche-geteilte-datei.test.js` ROUGE |

## D-1 — la libération de stockage par semaine détruit la pièce d'un LN voisin

- **Cause.** Depuis perf-0311 (03.11), `saveFile(uid(), pf, { einmal: true })` (ln/hooks.js:85 dépôt MA/Sakra, :782 dépôt bureau) rend l'id d'un binaire **déjà au magasin** de même SHA/nom/type (recherche dans les 200 dernières lignes de `state:fileindex`, sans limite de temps). Deux LN peuvent donc désigner le même `file:<id>`.
- **Le geste.** `SpeicherView.freigebenWoche(tag)` (App.jsx:14881-14893) prend les LN de la semaine (`k.split("|")[0]`, l. 14852-14854) et appelle `dateiEntfernen(x.rec.fileId)` pour chacun, sans chercher si une autre clé `state:ln` désigne ce fichier. Le bouton MA « entfernen » (App.jsx:21064-21078) a, lui, cette garde (`gleicheDatei` / `bleibt`) ; `dokumentEndgueltigLoeschen` aussi (`verwaltung/repository.js:996`, `nochBeansprucht`).
- **Scénario.** Le Sakra dépose le LN d'un poste Fr–Mo sur le vendredi (KW45), puis, le lundi, le même PDF sur le lundi (KW46) → même `fileId`. Le bureau vérifie KW45 et clique « Speicher freigeben » KW45 (mot LÖSCHEN). Le LN du lundi (KW46, `hochgeladen`, non vérifié) pointe vers un binaire `null` : la preuve est perdue, « nur über ein Backup ». Même effet sur un billet de corbeille LN (`dateiPapierkorb.fileId`) qui partage le binaire : sa restauration raccroche un fichier vide.
- **Même trou, geste de masse.** `freigebenAlle` (l. 14909-14917) ne libère que des LN à `fileId` non nul : il épargne les billets de corbeille LN mais détruit leur binaire s'il est partagé.
- **Banc.** `bancs/a2-speicher-woche-geteilte-datei.test.js` — ROUGE : `expected null to be truthy`.

## Vérifié conforme (pas de constat)

- Papierkorb : lecture `papierkorb_darf_lesen` (Vollzugriff, ou Dokumente + `sonder.papierkorb_lesen` + `schreiben.dateien`), restauration et vidage par la porte serveur seule ; miroir client identique (`papierkorb/logic.js`).
- Lecture `storage` (`lib/dateienSpeicher.js:221-246`) : chaque lecture repasse par `kv_dateien_stand` (RLS) avant le cache par empreinte : pas de fuite entre deux comptes sur un poste partagé.
- Baustellen-Postfach `delLn` : passe par la corbeille LN (`dateiLoeschen`, binaire conservé).

- **Bucket `kv-dateien` (storage.objects) + ligne KV `file:*`** — banc `a1-bucket-fremde-dateien-pglite.test.js`, 26/26 VERT sur a1f95e4a4 :
  MA-1 ne lit ni n'écrase la fiche de paie, l'AU ni la pièce déposée par MA-2 (objet et KV) ; 8 rôles bureau sans paie/santé
  (fuhrpark, kraftstoff, unterkunft, fahrgemeinschaft, material, statistiker, lnb, projektmanager) ni lisent ni écrasent ;
  pièce effacée (Art. 17, value null) non réécrite par un autre MA. Témoins positifs (lohn et MA-2 lisent) verts.
  Le lot droits-fuites ne touche pas `file:*` : rien à déduire.

## Reste à lire
Nachweise/échéances, Postfach (LN + Baustelle), DokumentAnsicht (liens signés), upload hors ligne, anschlaege, notation, erfahrung, dokumentation, QM.
