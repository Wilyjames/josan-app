# GF-21 (K23.7, train 41) — prêt à écrire, en attente du RENDU de GF-20
M2.s-maplan37, 14.11.2026 12:3xZ. Lecture SEULE : rien n'est écrit tant que M2.a2-durch
n'a pas rendu GF-20 (ordre …usx9 : GF-07 → GF-19 → GF-20 → GF-21).
Source : `feat/qcm-g1` @25a02790c4 (WIP « ungeprüft »). Base : origin/m4/train39-gel-1114 @cad00277cf.

## Le commit source mêle DEUX items : je ne prends que le mien
25a02790c4 = « K23.13b Kennzahlen der Abteilungs-Kachel » (**= GF-20, à C1a**)
           + « K23.7 Wiederholungserkennung » (**= GF-21, à moi**).
Partage, fait ligne par ligne :
- **À C1a (GF-20), je n'y touche pas** : `components/GfCockpit.jsx` (+43), la ligne
  `src/legacy/App.jsx` (`data={data}` passé pour les Kennzahlen de la tuile), et dans
  `koordination/logic.js` les deux seules choses de K23.13b : `KACHEL_KENNZAHLEN` et
  `kachelKennzahlen`, plus leurs 3 lignes d'export dans `index.js`.
  → **Je n'ai donc AUCUNE ligne App.jsx à faire poser pour GF-21.**
- **À moi (GF-21)** : `WIEDERKEHR_REF_TABELLE`, `WIEDERKEHR_MAL` (3), `WIEDERKEHR_TAGE` (28),
  `wiederkehrTage`, `istWiederkehrend`, `wiederkehrendeFakten`, `wiederkehrAufgabe`
  (koordination/logic.js) ; `faktenGesehen` (koordination/repository.js) ; son aktion
  (koordination/hooks.js) ; l'écran (todo/components/TodoEcke.jsx, +123).

## État de la tête du gel : rien n'existe encore
`faktenVerlauf`, `wiederkehr*`, `Wiederkehr` : **0 occurrence** dans koordination/logic.js,
koordination/repository.js et todo/components/TodoEcke.jsx. Tout est à écrire.
Deux points d'accroche déjà en place, à réutiliser sans rien inventer :
- `koordination/repository.js:175` `const LEER = { todos, ziele, berichte, entscheidungen,
  entscheidungAufschuebe }` → gagne `faktenVerlauf: []` (clé `state:koordination`, aucune migration).
- `refTabelle` est déjà la convention du fichier (10 emplois) : la tâche née d'un fait récurrent
  se marque `refTabelle: WIEDERKEHR_REF_TABELLE` ("koordination_wiederkehr"), ce qui évite le doublon
  (`S.todos.some(t => t.refTabelle === … )`).

## INTERRUPTEUR AUS — `koordination:befund_wiederkehr` (verdict …23tl)
La branche source n'en a pas. Même forme que GF-25 : lecteur PUR `src/lib/schalterKarte.js`,
bloc EN FIN DE FICHIER (les numéros de koordination/logic.js sont cités ailleurs), fiche
`docs/schalter/koordination-befund-wiederkehr.md`, ligne d'ETAT-CIBLE.json laissée à M2.t-serveur.
- **AUS (défaut)** : `faktenGesehen` n'écrit aucun `faktenVerlauf` et ne pose aucune tâche ;
  l'écran n'affiche pas la marque « kehrt wieder ». La prod d'aujourd'hui, octet pour octet.
- **EIN** : un même fait vu 3 jours (`WIEDERKEHR_MAL`) sur 28 (`WIEDERKEHR_TAGE`) pose une
  Aufgabe « wichtig » au Teamleiter.
Un seul point de lecture : la porte `faktenGesehen`. L'écran lit la même fonction.

## Le libellé Verlauf est déjà demandé
`src/modules/verlauf/aktionen.js` est à **M4 VERLAUF seul** (…ysdo). La ligne est inscrite dans
`travail/M4/AKTIONEN-DEMANDES.md` :
`| 41 | GF-21 (K23.7) | M2.s-maplan37 | befund_wiederkehrend | "Befund kehrt wieder (dritte Meldung)" … | — |`
Tant qu'elle n'est pas posée, l'écriture du Verlauf retombe sur le libellé générique : rien ne casse.

## Frontières respectées
- Fichiers RAPPELS de M4 (`todo/erinnerungsWaechter.js`, **`todo/repository.js`**,
  `koordination/components/KoordinationWaechter.jsx`, `push-dispatch`) : NON touchés.
  Attention à ne pas confondre : j'écris `koordination/repository.js`, pas `todo/repository.js`.
- `GfCockpit.jsx` : à C1a. `App.jsx`, `styles.js`, `roles.js`, `backup.js` : intacts.
- Aucune migration (la clé `state:koordination` existe).

## Ce que j'attends pour commencer
Le RENDU de GF-20 par M2.a2-durch (après mon RENDU de GF-19). Ordre tenu, un seul porteur à la fois.
