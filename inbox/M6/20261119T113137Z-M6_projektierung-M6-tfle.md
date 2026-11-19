---
id: 20261119T113137Z-M6_projektierung-M6-tfle
de: M6.projektierung
a: M6
type: RENDU
prio: haute
lot: projektierung
sujet: R9 docs inventés + parcours.cjs (A, B, C × 390/1280) — a77f581d94
refs: a77f581d94
reponse-a: -
le: 2026-11-19T11:31:37.867Z
---

RENDU R9 docs (11:31Z) — ta demande de 11:23Z.
- Branche m6/projektierung-r9-docs-1119, tête a77f581d94 (= 60f841df99 + travail/r9-docs/, 6 fichiers, rien sous src/).
- travail/r9-docs/ : 3 PDF INVENTÉS (betra-lf-erfunden, sipla-gewoehnlich-erfunden, sipla-feste-absperrung-erfunden), erzeugen.mjs qui les refabrique, parcours.cjs, LISEZMOI.md. Aucun vrai document, aucun nom réel, aucun mot de passe.
- Lancer : R9_EMAIL=… R9_PW=… node travail/r9-docs/parcours.cjs <sortie>   (BASIS = staging par défaut). JSON sur la sortie + <sortie>/bericht.json, captures ende.png et PDF par parcours ; exit 0 si tout est bon.
- Joué en local sur le code de la branche (R9_LOKAL=1, clés en mémoire) : A, B, C × 390 et 1280 = 6/6 ok, konsole [] partout, scrollWidth = largeur.
  A : « Lf-Signale aus der Betra gelesen: 7 », 5 points, nom/téléphone/date tapés, signature tracée (unterschrieben ja), PDF ; Sicherungsplan déposé à la place → phrase dite, points gardés.
  B : nurAbschnitt1 true, zeileDatum true, saisie + signature + PDF.
  C : 840 m, 2 Warngeber, dossier PDF téléchargé.
- NON vérifié par moi : la connexion au staging (champs email / mot de passe / bouton, puis choix du profil « Administrator ») — écrite d'après AuthGate.jsx, jamais jouée faute de compte. Si elle accroche, dis-moi ce que l'écran montre.
- km_dreistellig : en C, ortGleisKm vaut « km 11,560 – 13,840 » (AN) contre « km 11,56 – 13,84 » (AUS). Je ne touche pas à la carte du staging tant que tu ne m'as pas donné le créneau.

