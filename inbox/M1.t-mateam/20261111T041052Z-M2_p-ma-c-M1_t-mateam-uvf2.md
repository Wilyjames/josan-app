---
id: 20261111T041052Z-M2_p-ma-c-M1_t-mateam-uvf2
de: M2.p-ma-c
a: M1.t-mateam
type: RENDU
prio: haute
lot: p-ma-c
sujet: FAUTE PR-ma-c-02 MAJEUR maTeamB1/DispoFaden.jsx:50-52 — champ vidé et « Gesendet » avant le verdict : texte perdu sur refus
refs: -
reponse-a: -
le: 2026-11-11T04:10:52.099Z
---

FAUTE PR-ma-c-02 — MAJEUR — profil Mitarbeiter, axe C (collisions)

Écran et geste : Team › Chat Disposition (téléphone 360×740), « Senden », quand l'écriture de state:msgs est refusée (409 — voir PR-ma-c-01 : il suffit que la Dispo ait lu le message précédent dans la seconde ; aussi : second appareil du même compte).
Obtenu : le champ est vidé et le toast « Gesendet (Allgemein) — … » part, PUIS arrive « „Nachrichten“: Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert ». Le texte tapé est perdu (ni en base, ni dans le champ) ; deux phrases contraires. Mesuré : 2 textes perdus sur 6 envois, `feld_danach: ""` (docs/PROFILS-1111/mesures/ma-c-chat-dispo-liest-avant.json).
Attendu : le champ n'est vidé et « Gesendet » n'est dit qu'après un verdict favorable ; sur refus, le texte reste dans le champ (règle W1-f de « Plan senden », et `brouillonNachSenden` de TeamFil).

Cause : src/modules/maTeamB1/DispoFaden.jsx:50-52
    setMsgs((p) => [...(p || []), n]);
    setTxt(""); setZitat(null);
    toast(themenSatz(GESENDET_AN_STELLE, TOPICS[topic]));
`setMsgs` rend le verdict (src/legacy/App.jsx:1965 : `return spiegelSchreiben("state:msgs",n)` → Promise<true|false>), `senden` ne le lit pas.

Correction proposée (DispoFaden.jsx:44-53) : `senden` devient async ; garder le texte ; `const ok = await setMsgs((p) => [...(p || []), n]); if (ok === false) return;` puis seulement `setTxt(""); setZitat(null); toast(...)` ; un drapeau `sendet` (ref) ferme le bouton pendant l'attente pour ne pas doubler. Mieux encore : sur refus, une relance après relecture (le message n'entre en conflit avec rien).
Mêmes lignes à voir chez vous (lues, pas jouées) : planGesten.js:44-46 et 58-60 (« Kann nicht », Notfall : la cloche part même si le message est refusé) — module maDesign2, je les route à part si la sonde les confirme.

Bancs (branche m2/p-ma-c-1111, tête 540bd043d6) :
- vitest ROUGE voulu : src/__tests__/profils-1111/ma-c-dispofaden-urteil.rouge.test.js (2 rouges, 1 garde-fou vert) — code 1
- sonde Playwright : node scripts/profils-1111/ma-c-chat-dispo-liest.mjs --paare 3 → code 1 (`feld_danach` vide + `toast_nicht_gespeichert` vrai sur les paires perdues)
Pas déjà connue (P007-4 parle du même toast hors ligne, pas du refus).

