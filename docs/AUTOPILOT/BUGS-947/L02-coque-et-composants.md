# L02 — coque-et-composants

**Perimetre de fichiers (strict) :** src/App.jsx, src/AuthGate.jsx, src/i18n.js, src/components/**, src/modules/schale/**

**17 bugs confirmes** — C-SUR 2, MEDIUM 5, LOW 10 — sur 12 fichiers.

C-SUR = partie C du rapport (les plus sures, deja prouvees par un test node). HIGH / MEDIUM / LOW = partie D.
Les numeros de ligne sont ceux du commit 76b259d1c. Localise toujours par le TEXTE, jamais par le numero.

## Fichiers de ce lot, par nombre de bugs

- `src/components/FrageHost.jsx` : 2
- `src/components/DokumentLeser.jsx` : 2
- `src/AuthGate.jsx` : 2
- `src/i18n.js` : 2
- `src/components/DatumFeld.jsx` : 2
- `src/components/Bestaetigen.jsx` : 1
- `src/components/SitzungsWache.jsx` : 1
- `src/components/KundenModus.jsx` : 1
- `src/components/SignaturPad.jsx` : 1
- `src/components/UnterwegsLeiste.jsx` : 1
- `src/modules/schale/gruppen.js` : 1
- `src/modules/schale/mobbar.js` : 1

## C-SUR

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| JOSAN-V2-F22 | `src/components/FrageHost.jsx` antworten L30-33 | Double click / double OK drops the next question without answering it | Remove the item by identity rather than by position, and answer only if it was still in the list: const antworten = (ja, freitext) => {   setListe((l) => (l[0] === aktuelle ? l.slice(1) : l));   if (aktuelle.beantwortet) return; aktuelle.beantwortet  | test |
| JOSAN-V2-F23 | `src/components/DokumentLeser.jsx` DokumentLeser L110-114,387 | idx is never clamped when the seiten prop gets shorter | Clamp the index when it is used. Line 114 becomes: const idxSicher = Math.min(idx, Math.max(0, liste.length - 1)); const seite = liste[idxSicher] // null; Then use idxSicher instead of idx in the code below that line. The smaller alternative is a gua | test |

## MEDIUM

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S007-2 | `src/AuthGate.jsx` L886-896 | If the global signOut fails, setNewPassword only closes the session on this device and still shows the success message. Sessions opened with the old password on other devices stay open and the user is not warned. | If sortFehler is set, show a warning that other devices may still be logged in instead of the plain success message. | lecture |
| S007-3 | `src/components/Bestaetigen.jsx` L42 | FrageHost renders <Bestaetigen> with no key, so the next queued question reuses the mounted box. It keeps the previous question's freitext (and wortEingabe), and OK sends that text. | Add a key per question in FrageHost.jsx, e.g. key={aktuelle.id}, or a counter if entries have no id. | lecture |
| S008-4 | `src/components/FrageHost.jsx` L36 | Bestaetigen keeps wortEingabe and freitext in useState and has no key, so React reuses the same instance for the next queued question. The typed confirmation word carries over, and if the second question uses the same word, its OK button starts out enabled. | Give Bestaetigen a per-question key in FrageHost, e.g. key={aktuelle.id ?? some per-entry counter}. | lecture |
| S010-1 | `src/components/SitzungsWache.jsx` L80-82 | 'focus' and 'visibilitychange' are in AKTIVITAET_EREIGNISSE, so merken() runs when the user comes back. If the tab was frozen (mobile, suspended tab), no tick ran in the background, so the timer resets and an idle session that should have expired stays open. A throttled desktop tab still ticks about once a minute and does log out. | In merken, first call sitzungsLage(letzte.current, now); if it is already abgelaufen, log out instead of resetting. Or drop focus/visibilitychange from the presence events. | lecture |
| S010-5 | `src/i18n.js` L2815-2820 | The .catch turns autoLaufend into a promise that resolves to false, and autoLaufend is never set back to null, so one failed import is never retried and the UI stays German until a reload. | .catch(() => { autoLaufend = null; return false; }) | lecture |

## LOW

| Id | Ou | Probleme | Correction | Preuve |
|---|---|---|---|---|
| S007-1 | `src/AuthGate.jsx` L842-847 | In forgot(), the error path calls setErr but never clears info, so after one successful reset a later rate-limit error shows next to the old success message. | Call setInfo("") alongside setErr("") before the request. | lecture |
| S007-5 | `src/components/DatumFeld.jsx` L41 | Ran in node: new Date(26,8,4).getFullYear() gives 1926, so ausIso turns a stored '0026-09-04' into a 1926 date and the overlay hides the typo. | In ausIso, after creating the date call d.setFullYear(Number(m[1])), or return null when the year is below 1000. | test |
| S007-6 | `src/components/DatumFeld.jsx` L41 | Same bug as S007-5: in node, new Date(26,8,4) gives year 1926, so '0026-09-04' is shown as 1926 instead of being rejected. | In ausIso, return null when Number(m[1]) < 1000. | test |
| S008-2 | `src/components/DokumentLeser.jsx` L199-200 | PageUp/PageDown call setIdx directly, so the zoom mode is not reset to AUTO the way the buttons' blaettern does it. | In taste, call setModus(LESER_ZOOM.AUTO) next to each setIdx (or route the keys through blaettern). | lecture |
| S009-1 | `src/components/KundenModus.jsx` L~322-332 | anfrage uses try/finally with no catch. If korrekturAnfordern throws, the error is never shown and the rejection goes unhandled, unlike bestaetigen. | Add `catch (e) { setFehler(String((e && e.message) // e)); }` before finally. | lecture |
| S009-5 | `src/components/SignaturPad.jsx` L19-28 | The canvas backing size is set only once from offsetWidth at mount. A hidden mount (width 0) or a later resize/rotation leaves it with a wrong backing width, so strokes are invisible or stretched. | Size the canvas lazily on the first pointerdown, or on a ResizeObserver/resize event, using the current offsetWidth. | lecture |
| S010-4 | `src/components/UnterwegsLeiste.jsx` L171-185 | verwerfenBestaetigen and wiederherstellen have no try/catch, unlike uebertragen, and read r.refus without a null check. A throw becomes an unhandled rejection and the user sees no error. | Wrap both bodies in try{...}catch(e){setFehler(String(e?.message//e))} and use r?.refus. | lecture |
| S010-6 | `src/i18n.js` L2831-2832 | ttFor, which production code uses (planNachricht, ln, assistent), only looks up the exact key. It skips the composite splitting that tt does, so strings like 'Unbekannte Rolle: x' stay German. | Move tt's splitting into a helper that takes a dictionary, and call it from both tt (I18N[LANG]) and ttFor (I18N[lang]). | lecture |
| S187-2 | `src/modules/schale/gruppen.js` L78-79 | Corrupt JSON makes JSON.parse throw, so the function returns false on every call and the fold state is never saved. This only happens if storage is already corrupt. | Wrap the parse on its own: let frisch={}; try{frisch=roh?JSON.parse(roh):{}}catch{} | lecture |
| S187-3 | `src/modules/schale/mobbar.js` L117-128 | 'Mehr' counts any fact whose ansicht is not one of the four shown views, without checking that the view is in nav. A fact id under both a shown and a hidden view is also counted in a shown badge and in Mehr. | Skip facts whose ansicht is not in nav, and skip ids already counted under a shown view. | lecture |
