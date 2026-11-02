# Le catalogue des voiles

Relevé commandé par la coordination après l'échec de ma première passe de
mesure : le fond `modal-bg` de la fiche du Datencenter intercepte **tous** les
clics, et Playwright rapportait « `<div class="modal-bg">` intercepts pointer
events » sur le clic du menu. Une fenêtre qui ne sait pas refermer un voile
rend « ancre absente » là où il n'y a qu'un voile.

Arbre relevé : `602e377f9` (socle `1f287c523` fondu). Tout est en lecture
seule ; rien dans `src/` n'a été touché.

**Comment lire.** Les repères sont les classes de calque, les `data-anker` et
les noms de setter — jamais un numéro de ligne seul, qui périme à la fusion.
La source a été balayée en entier ; les six points les plus lourds (ceux qui
disent « n'ouvre pas ça du tout ») ont été **revérifiés un par un dans le
code** et sont cités.

---

## 1. L'échelle des z-index — à lire d'abord

Un voile haut mange les clics de tous ceux du dessous.

| z | classe | où |
|---|---|---|
| 15 | `drp-ov` | sélecteur de rôle de la démo (`App.jsx`) |
| 50 | `modal-bg` | la modale de la maison, partout |
| 59/60 | `pa2-schleier` · `jd-tiroir-schleier` | tiroir de planification (téléphone), tiroirs Dossier |
| 60 | `phc-voile` · `sw-band` | voile de la phase C, bandeau de session |
| 120 | `datei-vorschau-bg` | aperçu de pièce jointe (portail) |
| 1100 | `modal-bg frage-bg` | la question de la maison (`Bestaetigen`) |
| 8500 / 9000 | `side-ov side-schleier` / `side` | **le tiroir du menu, sous 1020 px** |
| 9600 / 9620 | `tut-schleier` / `tut-blatt` | tutoriel |
| 9800 | `netz-band` (style en ligne) | bandeau « pas de réseau » |
| 9999 | bandeau démo globale (style en ligne) | `App.jsx` |
| 10000 | `kmo-voile` | **le Mode Client — le pire cas** |
| 10050 | `dle-voile` | lecteur de document (portail) |
| 10100 | `jw-blatt` | la liste déroulante de la maison |

**Faux positifs vérifiés, à ne pas poursuivre** : `.app-bg::after` est en
`pointer-events:none` ; `.k2-modal` est du CSS mort (aucune occurrence en
JSX) ; `.nbell-ov` a été retiré le 12.09 et le code le dit ; `.klr-dialog`,
`.ja-zustimmung` et `.ze-historie` portent `role="dialog"` mais sont **en
flux**, pas des calques ; `AuthGate` remplace l'app au lieu de la recouvrir.

## 2. Le voile qui a cassé ma passe, et sa famille

| voile | ancre | ce qu'il recouvre | fermeture NEUTRE |
|---|---|---|---|
| fiche document (`DatencenterView`, état `ansicht`) | aucune | tout l'écran Datencenter **et le menu** | croix `button.m-x` → `setAnsicht(null)` ; pied « Schließen » ; clic sur le fond (`e.target === e.currentTarget`). **Pas d'Échap.** |
| édition de pièce (même composant, état `bearbeiten`) | aucune | idem | croix, « Abbrechen », fond → `setBearbeiten(null)`. Le `btn-prim` voisin appelle `bearbeitenSpeichern` : **ne pas y toucher.** |
| `DokumentWaehler` | aucune | l'écran appelant | croix et fond → `onSchliessen()` |
| `DokumentPruefDialog` | aucune (ses boutons ont des `data-testid`) | le Datencenter | croix, « Abbrechen », fond → `onClose()`. Les deux autres boutons **écrivent** (`speichern`, `anfordern`). |

Mesuré chez moi : 1 `modal-bg` présent avant la fermeture, 0 après le « × ».

## 3. Les voiles par module — vue courte

Tous ceux-ci ont **au moins une** sortie neutre.

| module | voile | ancre | sortie neutre |
|---|---|---|---|
| phasec | `phc-voile` > `phc-panel` | **`phasec.voile`** | `phasec.schliessen` (croix `.phc-x`), fond, et dans l'état vide `phasec.leer-schliessen` — tous → `phaseCSchliessen()` |
| einsatzsteuerung | `pa2-schleier` + `pa2-koerper` (**téléphone seulement**) | **`planung.tiroir-schleier`**, **`planung.tiroir`** | `planung.tiroir-schliessen`, ou le voile lui-même → `setTiroir(false)` |
| smart | `jd-tiroir-schleier` + `jd-tiroir` | **`josan-tiroir`** | fond, `josan-tiroir-zu`, **et Échap** (le focus est posé à l'ouverture) |
| material | `modal-bg` ×3 | aucune | fond (`onClose` direct, le panneau fait `stopPropagation`) et croix `.m-x` |
| fuhrpark | `modal-bg` ×2 | aucune | fond + croix ; le code dit « refermer n'écrit rien » |
| dateien | `modal-bg` (Postfach en boîte) | aucune | fond + croix. **Peut porter un SECOND calque** (`datei-vorschau-bg`, z 120) : deux voiles empilés. |
| composants | `datei-vorschau-bg` (portail) | aucune | croix, fond, **Échap sur `window`** |
| composants | `dle-voile` (portail, z 10050) | **`dokument.leser`** | `dokument.leser-schliessen`, **Échap**, **et le retour navigateur** ; pas de clic de fond (le voile est plein) |
| composants | `modal-bg` de `MaSearch`, `GlobalSearch` | **`schale-suche`** pour la seconde | croix, fond, **Échap** |
| navigation | `modal-bg` > `tasten-blatt` | **`nav.tasten`** | `nav.tasten-schliessen`, fond, **Échap** |
| tutoriel | `tut-blatt` (portail, plein) | **`tutorial.start`** | `tutorial.start-schliessen` seulement |
| tutoriel | **quatre** `tut-schleier` autour du « trou » | la carte porte `tutorial.karte` | `tutorial.schliessen` → `onAbbruch`. **Préférer celui-là à `tutorial.fertig`**, qui enregistre la progression du chapitre. |
| gemeinsam | `jw-blatt` (portail, z 10100) | `<ancre>.blatt` si l'appelant en passe une | clic à côté, **Échap**, re-clic sur le bouton. **Ne pas cliquer une `.jw-zeile`** : elle appelle `onChange` et **écrit** dans le formulaire hôte. |
| coquille | `side-ov side-schleier` + `side` | ouverture : **`menue-oeffnen`** | fond, `side-close`, **Échap (câblé deux fois)**. ⚠️ **ouvert d'office au démarrage sous 1020 px** — mesurer en fenêtre large, ou le refermer avant tout. |
| coquille | `jd-tiroir-schleier` (Dossier / Dossiers) | **`dossier.tor`**, **`dossiers.tor`** | fond, Échap, `dossiers.schliessen`. Nuance : `dossier.schliessen` **revient à la liste** au lieu de fermer quand on vient de la liste — pour fermer à coup sûr, le fond ou Échap. |

## 4. LA FAMILLE DES ANCRES QUI SE REFERMENT AU CLIC — six, pas une

M3 a mesuré ce piège sur `plan.import-vorschau` : l'ancre **est** le fond de la
modale, et son `onClick` ferme quand on touche le fond, donc **cliquer cette
ancre referme le panneau qu'on voulait ouvrir.**

Le recensement mécanique de toutes les ancres du dépôt (2 160 ancres, voir le
catalogue des voies sûres) en trouve **six du même motif, toutes dans la
coquille**, et je les ai revérifiées une par une :

| ancre | code (vérifié) |
|---|---|
| `plan.import-vorschau` | `<div className="modal-bg" data-anker="plan.import-vorschau" onClick={e=>e.target===e.currentTarget&&setDispoVorschau(null)}>` |
| `plan.schicht-detail` | `<div className="modal-bg no-print" data-anker="plan.schicht-detail" onClick={e=>e.target===e.currentTarget&&setZDetail(null)}>` |
| `kette.fenster` | `<div className="modal-bg no-print" data-anker="kette.fenster" onClick={e=>e.target===e.currentTarget&&setErsatzKette(null)}>` |
| `wochenplan.soll-bogen` | `<div className="modal-bg" data-anker="wochenplan.soll-bogen" onClick={e=>e.target===e.currentTarget&&setSollBogen(null)}>` |
| `wochenplan.schichten-bogen` | `<div className="modal-bg" data-anker="wochenplan.schichten-bogen" onClick={e=>e.target===e.currentTarget&&setSpurBogen(null)}>` |
| `wochenplan.duplizieren-bogen` | `<div className="modal-bg" data-anker="wochenplan.duplizieren-bogen" onClick={e=>e.target===e.currentTarget&&setDupBogen(null)}>` |

**Et le piège est plus mauvais qu'il n'y paraît pour ces six-là** : aucune ne
porte de croix `.m-x` ni d'Échap. Le clic sur le fond est donc **leur seule
porte neutre** — autrement dit, pour ces six panneaux, l'ancre à constater et
la poignée de sortie sont **le même élément**. Sa présence vaut constat ; son
clic vaut sortie.

La règle de M3, qui généralise : **regarde ce qu'EST une ancre avant de la
cliquer.** Une ancre qui n'est ni bouton, ni lien, ni champ est le PANNEAU et
non le geste.

---

# 5. LES VOILES DONT LA FERMETURE N'EST PAS NEUTRE

**À lire en premier par toute fenêtre de mesure. Règle : ne pas les ouvrir du
tout.** Les deux premiers sont vérifiés dans le code, ligne par ligne.

## 5.1 `kmo-voile` — le Mode Client. Le pire cas.

`src/components/KundenModus.jsx`, z 10000, fond **opaque**, posé par portail
sous `<body>`, ancre `kundenmodus`. Il couvre littéralement tout : menu,
cloche, toasts, bandeau hors ligne.

**Vérifié : il n'existe aucune sortie qui n'écrit rien.** Zéro occurrence de
`Escape` dans le fichier, aucun `onClick` de fond, aucune croix `.m-x`. Les
trois seuls gestes :

1. `kundenmodus.entsperren` → `pruefen()` : exige **le mot de passe du Sakra
   hôte**, puis `kundenModusVergessen()` et `onVerlassen(...)`.
2. `kundenmodus.abmelden` → `abmelden()` : **déconnecte la session**.
3. `kundenmodus.zurueck-zum-kunden` → **ne sort pas du voile**, il revient à
   l'écran client *à l'intérieur*.

Et la coquille le **remonte d'elle-même au démarrage** si un verrou est
mémorisé (`<KundenModusSperre gemerkt={kundenSperre} …>`), avec le commentaire
« Seule la sortie protégée le lève. »

> **S'il est ouvert au démarrage, aucune ancre de l'app n'est atteignable** :
> il faut repartir d'un profil de navigateur propre. Le seul geste intérieur
> sûr est `kundenmodus.ansehen`, qui ouvre le lecteur `dle-voile` — lui,
> refermable proprement par Échap.

## 5.2 `FirstLogin` — les deux sorties écrivent

`src/legacy/App.jsx` : `<div className="modal-bg fl-bg"><div className="fl-card">`.
**Vérifié : pas d'`onClick` sur le fond, pas de croix, pas d'Échap, pas
d'ancre.** Les deux seuls boutons :

- `fl-cta` → `save()` → `patch({...})` + toast
- `fl-skip` « Später einrichten » → `patch({sprache:lang})`

et `patch` pose **`setupOk:true`** dans les `stammdaten` du collaborateur. Donc
même « plus tard » écrit. Le voile se monte seul :
`{me&&!me.setupOk&&!nurLesen&&<FirstLogin …/>}`.

> **Pour tout compte dont `setupOk` est faux, cette boîte s'ouvre au démarrage
> et il n'y a aucun moyen d'atteindre le menu sans écrire dans les données du
> collaborateur.** Une fenêtre de mesure doit prendre un compte déjà
> `setupOk:true`. Le profil `master` du harnais n'est pas concerné.

## 5.3 `modal-bg frage-bg` en mode `geheimnis`

`src/components/Bestaetigen.jsx`. Hors `geheimnis`, cette boîte est
parfaitement neutre (fond, croix, « Abbrechen », Échap). Quand la prop
`geheimnis` est posée, **les quatre portes sont coupées** — et le code dit
pourquoi : le mot de passe temporaire vient d'être posé sur le serveur, s'il
disparaît d'un geste personne ne peut plus le retrouver. Seule sortie : le
`btn-prim`, qui appelle `onOk`.

> Ce voile n'apparaît que sur un chemin qui a **déjà** écrit (réinitialisation
> de mot de passe). Ne pas déclencher ce chemin.

## 5.4 `netz-band` — rien à refermer

`src/components/NetzBand.jsx`, style en ligne, z 9800, aucune ancre, aucun
bouton. Il ne part qu'au retour du réseau.

> Hors ligne, il couvre le haut de la page **y compris le burger
> `menue-oeffnen`**, et Playwright rapportera « `div.netz-band` intercepts
> pointer events » exactement comme `modal-bg`. Il n'y a rien à refermer : il
> faut **mesurer en ligne**.

## 5.5 Bandeau « GLOBALE DEMO » — même risque

`src/legacy/App.jsx`, style en ligne, z 9999, aucune ancre, aucun geste : son
propre texte dit que seule la Master l'éteint, depuis le System-Health-Cockpit.
Il couvre le haut de l'écran, donc le burger.

## 5.6 Deux voiles à ne pas ouvrir, pour d'autres raisons

- **`MaterialScan`** : la fermeture est neutre côté données (elle coupe la
  caméra), mais l'ouverture demande `getUserMedia` — un pilote sans permission
  caméra reste coincé sur une invite **hors du DOM**.
- **`tut-schleier` en mode « trou »** : les quatre panneaux laissent passer les
  clics **uniquement dans le rectangle du trou**, et le nom rapporté par
  Playwright (`div.tut-schleier`) ne dit pas lequel des quatre.

---

## 6. Le geste de fermeture le plus universel

Par fiabilité décroissante, pour un pilote automatique :

1. **Échap** — câblé sur `window`/`document`, donc insensible au focus :
   `DateiVorschau`, `DokumentLeser`, `MaSearch`, `GlobalSearch`,
   `Tastenblatt`, `Bestaetigen` (hors `geheimnis`), le tiroir du menu. Câblé
   sur l'élément, focus requis mais posé à l'ouverture : `JosanTiroir`, les
   tiroirs Dossier, `JosanWahl`.
2. **Le clic sur le fond** — motif `e.target === e.currentTarget` : tous les
   `modal-bg` du dépôt **sauf** `FirstLogin` (aucune porte) et `Bestaetigen`
   en `geheimnis`. Pour les quatre qui posent `onClick={onClose}` directement
   sur le fond (material, fuhrpark), le clic de fond marche aussi, le panneau
   arrêtant la propagation.
3. **La croix `.m-x`** — majoritaire, mais **absente** des six ancres-panneaux
   du §4, de `FirstLogin`, et de `Bestaetigen` en `geheimnis`. Les voiles
   récents ont leur propre croix : `.phc-x`, `.dle-zu`, `.tut-zu`, `.tut-rund`.
4. **Le retour navigateur** — seul `DokumentLeser` le câble ; `KundenModus` le
   **neutralise exprès** en reposant une entrée d'historique.

## 7. Ce qu'il faut viser quand il n'y a pas d'ancre

La majorité des voiles n'ont **pas** de `data-anker` : le sélecteur de secours
est la classe — `div.modal-bg`, et `.modal-bg button.m-x` pour la croix. C'est
ce que j'ai utilisé pour refermer la fiche du Datencenter.

Les voiles **qui ont** une ancre, à préférer : `phasec.voile`, `kundenmodus`,
`dokument.leser`, `josan-tiroir`, `planung.tiroir`, `tutorial.start`,
`nav.tasten`, `schale-suche`, `dossier.tor`, `dossiers.tor`,
`sitzung.warnung`, et les six du §4.
