# RENDU — lot SIM5 `t9-postfach-profile`

**RENDU 345c0232ff0bc2dbfed4fd5cb51c1d9b70cf58c3** — branche `t9-postfach-profile`, poussée.
(Le canal `send_message` est refusé pour cette session : `elevated_session_untrusted_device`,
non ré-essayable, sur `session_0191VVw41w8MN1WPX7jXawsh` comme sur `@parent`. D'où ce fichier.)

## Ce qui est livré — phase 1 de l'ordre du 24.10

Un sélecteur de sous-Postfach **au-dessus** du centre de notifications existant, qui filtre par
**destinataire**. Aucune adresse neuve : les cinq formes de `an=` (`dispo` · `dispo:<drole>` ·
`ma:*` · `ma:<id>` · `konto:<id>`) sont celles d'hier, aucun émetteur ne change. Un Postfach
n'est pas une donnée, c'est une **lecture** groupée par destinataire.

- l'Administrator voit tout : le Postfach général (l'union), sa boîte, les quinze boîtes Dispo,
  celles des Mitarbeiter et des comptes nommés — et il **sait** tout : l'état lu qu'il consulte
  est celui du **propriétaire** de la boîte ;
- un Mitarbeiter ne voit que `ma:<son id>` (plus la diffusion `ma:*`) ;
- un profil Dispo ne voit que sa boîte (son domaine + le tronc commun).

## La décision fraîche du 24.10, tenue par le levier qui existait déjà

« on ne doit pas voir ce que l'admin fait.. toutes les traces de l'admin sont invisibles ».

Une boîte étrangère se lit comme une **vue empruntée** (n°302, `quittiert === false` : « on
navigue, on n'accuse rien »). Donc **aucun second régime de droits n'a été fabriqué** :
`quittiert = quittProp && !pf.fremd`, et toutes les gardes « sans handler, pas de bouton » du
panneau s'éteignent d'elles-mêmes :

- pas de `gelesen_am` (ni par le clic du corps, ni par une Handlung `nav`) ;
- pas de « Alle als gelesen » → `spure notifications_alle_gelesen` (l.491 / l.1199) **inatteignable** ;
- pas de reprise de marquage → `spure notifications_lesemarkierung_zurueckgenommen` (l.531 / l.1316) **inatteignable** ;
- pas de reprise de quittance, pas de correction de motif, pas de balayage 🧹 (garde R6).

`postfach.js` ne lit que par `sGet` — ni `sSet`, ni `sSeriell`, ni `spure`, ni `logEreignis`. Le
banc le vérifie **dans la source**, parce qu'une règle qu'on peut casser par inadvertance n'est
pas une règle.

## Fichiers

### Nouveaux (tout le neuf)

| fichier | numstat |
|---|---|
| `src/modules/notifications/postfach.js` | 253 / 0 |
| `src/components/PostfachWahl.jsx` | 49 / 0 |
| `src/__tests__/sim5-postfach-profile.test.js` | 295 / 0 |

`postfach.js` : boîtes visibles d'un lecteur (`postfaecherFuer`), filtre par boîte (`imPostfach`,
dit règle pour règle comme `passtZuWho` et appuyé sur le **même** `istDispoZiel`, pour qu'un
Postfach ne puisse pas mentir sur ce que la cloche délivre), drapeau boîte étrangère
(`istFremdesPostfach`), union avec l'état lu de chaque propriétaire (`postfachUnion`,
`statusJeBesitzer`), et le hook d'écran `usePostfach`.

`PostfachWahl.jsx` : le sélecteur, et rien d'autre — aucun appel au repository, aucun marquage,
aucune porte d'écriture. Un `select` dans le conteneur du filtre voisin (`.nc-filter`) et la voix
des `select` de la maison : **aucune règle de feuille n'est née**, donc aucune couleur en dur ni
graisse 900 n'a pu naître avec (digue wortlaut-444 intacte, plafonds inchangés).

### Existants — remplacements 1:1

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/modules/notifications/components/NotificationBell.jsx` | **7 / 7** | 294 → 294 (invariant) |
| `src/i18n.auto.js` | 20 / 0 | registre i18n (5 blocs, croissance par convention) |

Les sept lignes de la cloche : deux lignes d'`import` **en appendice** (`usePostfach`,
`PostfachWahl`), la signature (`quittiert: quittProp = true`), la ligne `wrapRef` (+ `usePostfach`
+ le `quittiert` dérivé), la ligne du panneau (+ `{pf.boxen.length > 1 && <PostfachWahl …/>}`),
`list={pf.liste || list}`, et `onAufgeraeumt={pf.fremd ? null : refresh}`.

Marqueurs épinglés **non touchés** : `gruppen.map(`, `zuErledigen.map((n`,
`{infos.length > 0 && <div className="nc-sec">`, `infos.slice` — `NotificationCenter.jsx` n'a
pas une ligne de diff (le filtrage se fait en amont, sur la liste passée au panneau).
`src/__tests__/p3.coque.test.js:851` (ligne du badge) **non modifiée** ; les quatre ancres de la
clause 232 sont intactes (le sélecteur ne porte aucun `data-anker`).

i18n : 5 blocs (`fr`, `en`, `tr`, `pl`, `ro`) dans `i18n.auto.js`, trois phrases neuves
(`Allgemeines Postfach`, `mein Postfach`, `Nur Ansicht — fremdes Postfach`).

## Bancs — rouge d'abord, puis vert

- rouge commité seul : `2a742d89` — `Cannot find module '../modules/notifications/postfach.js'`, `EXIT=1`
- vert : `345c0232`

```
npx vitest run src/__tests__/sim5-postfach-profile.test.js src/__tests__/p3.coque.test.js
  Test Files  2 passed (2)      Tests  105 passed (105)      EXIT=0
```

**Suite complète des bancs notifications** (demandée après le rendu) — les 103 fichiers de banc
qui portent la cloche, le Postfach ou les notifications, dans tout l'arbre :

```
npx vitest run <103 fichiers>
  Test Files  103 passed (103)      Tests  1354 passed (1354)      EXIT=0
```

Aucun ignoré, aucun `todo`, aucun `stderr`. La liste couvre
`src/modules/notifications/__tests__/` en entier, les bancs `glocke`/`cloche`/`postfach` des
autres modules (`unterkunft`, `ln`, `dateien`, `lohn`, `material`, `durchfuehrung`,
`fahrgemeinschaft`, `kraftstoff`, `abschluss`, `chat`, `verlauf`, `verwaltung`,
`einsatzsteuerung`, `bestaetigung`, `abwesenheit`, `phasec`), et les bancs `src/__tests__`
et `src/lib/__tests__` de la même famille (y compris les quatre `pglite`).

En plus, verts (hors périmètre imposé, par prudence) : `i18n.coverage`, `i18n.doublons`,
`i18n.logik`, `wortlaut-444-dispo-uniformitaet`, `wortlaut-444-mitarbeiter`,
`src/modules/notifications/__tests__/` (42 fichiers, 481 cas), `bugs947/l11`, `vt10f/g6`,
`charte4b.sweep-29-09` — `EXIT=0`. `npx eslint` sur les quatre fichiers : propre.
`npm run build` : passe. La suite complète n'a pas été lancée (pas mon lot).

## Décisions prises seul (non tranchées mot pour mot dans l'ordre)

1. **La boîte par défaut de l'Administrator est la SIENNE** (`dispo:master`), pas le Postfach
   général, et elle est la première du sélecteur. Sans cela, l'ouverture de sa cloche devenait
   une consultation pure et il **perdait** des gestes qu'il avait hier. Le Postfach général est
   offert en deuxième position, en consultation seule : il porte le courrier des autres.
2. **Le Postfach général compte comme boîte étrangère.** Il contient du courrier qui n'est pas le
   sien, donc tout geste y est désarmé. C'est la lecture la plus stricte de « les traces de l'admin
   sont invisibles », et elle ne retire rien, puisque la boîte propre reste accessible et armée.
3. **Le badge, la carte d'arrivée et la cloche elle-même ne bougent pas.** `pf.liste` ne remplace
   que le contenu du panneau ; `const anzahl = zaehleUngelesen(list)` lit toujours la liste propre
   de `useNotifications`. Une boîte consultée ne fait pas sonner la cloche de quelqu'un d'autre.
4. **Les boîtes de salariés et de comptes sont DÉCOUVERTES** depuis les adresses du courrier
   présent, pas réclamées à un annuaire : la cloche n'en a pas, et une boîte vide n'a rien à
   montrer. Le paramètre `adressen` de `postfaecherFuer` est la porte d'entrée du jour où
   l'annuaire descendra jusqu'ici.
5. **Une seule boîte ⇒ pas de sélecteur** (`pf.boxen.length > 1`) : pour un profil et pour un
   Mitarbeiter, l'écran est celui d'hier, au pixel. Et l'union n'est lue **que** pour
   l'Administrator (`enabled`) : aucune cloche existante ne paie une lecture de plus.
6. **`ma:*` est une diffusion, pas une boîte** : elle se lit dans chaque boîte de salarié, et
   n'apparaît pas comme une entrée du sélecteur.

## Limite déclarée (pas un blocage)

L'union se lit dans `state:notifv2` — le seul sidecar qui porte le courrier de **tout le monde**.
En mode `tables`, la RLS borne la table au destinataire connecté : lire « par les yeux » d'un
autre n'y rendrait rien, et demander ce droit au serveur n'était pas dans l'ordre. Le
Doppelschreiben du 24.07 garde `state:notifv2` écrit dans les deux modes, donc la consultation
fonctionne dans les deux. C'est écrit en tête de `postfach.js`.

## Hygiène

Rien sur `v2-socle`, rien en production. Aucun artefact fabriqué commité (pas de
`docs/AUTOPILOT/VT2609/LAUF-4/*.json`, pas de `gate-sweep.json`, pas de `*.kontrolle.json`).
Les deux commits portent `Co-Authored-By: Claude Fable 5` et `Claude-Session`.
