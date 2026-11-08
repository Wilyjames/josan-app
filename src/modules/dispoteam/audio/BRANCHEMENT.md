# Sprachnachrichten — les 7 points de branchement

Pour le lot qui tient `DispoTeamPanel.jsx`, `logic.js` et `nachrichtenRepository.js` (dispoteam-modern).
Le module `audio/` est posé et relu. Il reste à brancher les 7 points ci-dessous, sans migration et sans nouveau bucket.
**La preuve** : `src/modules/dispoteam/audio/__tests__/dispoteam-audio-branche.test.jsx`. Il est ROUGE aujourd'hui (6 échecs sur 8) et doit passer au VERT après le branchement.
Ce branchement a été essayé tel quel en local sur 33aa1d16f + 073e02c4c : 8/8 au vert, module dispoteam 110/110, 6 bancs hors module 287/287.

## Contrat (audio/vertrag.js)
```js
audioNachricht(meta) → { art: "audio",
  audio: { dateiId: string, mime: "audio/webm|ogg|mp4|mpeg[;codecs=…]", dauerMs: 1..121000, wellenform: number[≤64] dans 0..1 },
  text: "🎤 Sprachnachricht (0:42)" }       // texte de repli : anciens clients, aperçu, cloche
audioFehler(audio) → null | "Sprachnachricht fehlt" | "… ohne Datei" | "… ohne Audioformat" | "… ohne Dauer" | "… zu lang …" | "Wellenform ungültig"
audioText(dauerMs) → "🎤 Sprachnachricht (m:ss)"
```

## 1. Le micro dans le composer (DispoTeamPanel.jsx)
```js
import AudioAufnahme from "../audio/AudioAufnahme.jsx";
import AudioBlase from "../audio/AudioBlase.jsx";
import { audioSpeichern } from "../audio/audioSpeichern.js";
import { audioNachricht } from "../audio/vertrag.js";
// état du composer
const [audioPhase, setAudioPhase] = useState("bereit");
const nimmtAuf = ["startet", "nimmt-auf", "stoppt", "fertig"].includes(audioPhase);   // phases d'AudioAufnahme (aufnahme.js)
const audioSenden = async (aufnahme) => {            // aufnahme = { blob, mime, dauerMs, pegel }
  const meta = await audioSpeichern(aufnahme.blob, aufnahme);   // prepFile/saveFile → { dateiId, mime, dauerMs, groesse, wellenform }
  const a = audioNachricht(meta);
  const r = await dispoNachrichtenRepository.senden({
    id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name,
    an: [{ email: kollege.email, id: kollege.id }], text: a.text, art: a.art, audio: a.audio, dringend,
  });
  if (r && r.liste) onListe(r.liste);
  setDringend(false);
};
// dans .dt-eingabe, en tête ; pendant la prise, la saisie se cache
{art === "nachricht" && <AudioAufnahme tt={tt} onAufnahme={audioSenden} onPhase={setAudioPhase} />}
{!nimmtAuf && DATEI_ARTEN.includes(art) && <button … className="dt-klammer" …/>}
{!nimmtAuf && <textarea … className="dt-ta" …/>}
{!nimmtAuf && <button … className="dt-senden" …/>}
```
- Une erreur levée par `audioSenden` (taille, réseau, contrat) s'affiche dans AudioAufnahme, et la prise reste disponible.
- Le micro et l'analyse du son sont fermés au démontage.

## 2. art "audio" dans NACHRICHT_ARTEN (logic.js), sans en faire un mode du composer
```js
import { audioFehler, audioText } from "./audio/vertrag.js";
export const NACHRICHT_ARTEN = ["nachricht", "frage", "aufgabe", "empfehlung", "verweis", "erinnerung", "audio"];
export const NUR_MIKRO = Object.freeze(["audio"]);
// composerArten :
return NACHRICHT_ARTEN.filter((a) => !NUR_MIKRO.includes(a) && (a !== "aufgabe" || darfAufgabeGeben(drole)));
```
Effet : `anzeigeArt(m)` rend "audio" ; `composerArten("lohn")` garde 5 entrées.

## 3. Le champ `audio` dans nachrichtBauen (logic.js)
```js
// signature : … , kontext = "", audio = null } = {}) {
// après `if (dringend) roh.dringend = true;`
if (art === "audio" && audio && typeof audio === "object") roh.audio = { dateiId: clean(audio.dateiId), mime: clean(audio.mime),
  dauerMs: Math.round(Number(audio.dauerMs) || 0), wellenform: Array.isArray(audio.wellenform) ? audio.wellenform.slice() : audio.wellenform };
if (!roh.text && art === "audio" && roh.audio) roh.text = audioText(roh.audio.dauerMs);
```
`nachrichtenRepository.senden` n'a pas à changer : il appelle `nachrichtBauen(eingabe)`.

## 4. La validation (nachrichtFehler, logic.js)
```js
// après la ligne « erinnerung »
if (x.art === "audio") { const f = audioFehler(x.audio); if (f) return f; }
```

## 5. GLOCKE_TITEL.audio (logic.js)
```js
audio: "Sprachnachricht von ",
```
La cloche et le push disent « Sprachnachricht von Tom ». Ils ne portent jamais la dateiId ni le contenu.

## 6. AudioBlase dans la bulle (Blase, DispoTeamPanel.jsx)
```js
{art !== "nachricht" && art !== "empfehlung" && art !== "audio" && <div className="dt-art-kopf">…}
{art === "audio" && <div className="dt-audio"><AudioBlase audio={m.audio} tt={tt} /></div>}
{m.text && art !== "audio" && !(art === "aufgabe" && …) && … <div className="dt-text">{m.text}</div>}
```
- La bulle lit le fichier par `getFile` (mêmes droits que ChatAnhang).
- Une seule lecture à la fois dans le fil.
- Elle affiche « lädt » et « nicht verfügbar » sans planter.

## 7. L'aperçu de la ligne
Rien à changer : `nachrichtVorschau(m)` rend `inhalt = m.text` = « 🎤 Sprachnachricht (0:42) » (art ""). Le banc le fige.

## Droits
- La lecture passe par `file:<id>`, comme les pièces jointes du chat Dispo.
- Un MA ne lit pas un audio Dispo : `app_state_ma_lese_datei`, lesen_scharf=true, vérifié en prod par la coordination.
- Tout compte Dispo peut lire tout `file:*`. C'est accepté pour ce lot ; la limitation à la conversation viendra en suite.

## Le style
`audio/audioStil.js` se pose tout seul (`<style id="dta-audio-css">`, une seule fois). Il n'utilise que des jetons, et ne touche ni `styles.js` ni `styles/dispoTeam.js`.
