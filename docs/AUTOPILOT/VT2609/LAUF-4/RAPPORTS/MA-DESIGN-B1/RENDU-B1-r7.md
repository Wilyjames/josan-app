# RENDU B1-r7 — une seule tête (08.11, après 13:20Z)

Base : coque claude/ma-design @ 10789cc699 + hotfix 0b072c4552 + claude/ma-design-b1-sous @ 2b78a0868a (B2-r). App.jsx 22520 / roles.js 1901 / styles.js 21440 (inchangés). Union App.jsx L20011–20012 : inchangée (cf. RENDU-B1-r6 « Suite 12:20Z »).

## Listes d'exclusion des bancs : 1 entrée ajoutée, justifiée (B : conditions a/b/c)
- `SANS_DEFAUT` (audit-schirm-rendu L287) : `chat/MaTeamHeld` — (a) MaTeamHeld.jsx porte DEUX composants nommés (MaTeamHeld, TeamSuche) et aucun défaut, par conception (comme BerichtEingang ; importé par nom) ; (b) les deux sont PEINTS dans la clause « ohne-default » ; (c) commentaire daté posé, mutants : entrée ôtée → « chat/MaTeamHeld se peint sans poison » ROUGE ; `export default` ajouté → ⑧ « aucune tolérance n'est périmée » ROUGE (et ⑨).
- AUCUNE autre entrée. `chat/ChatTermin` : NON TOUCHÉ (KOMM-10, A vg6i) — rouge hérité, rouge aussi sur 0b072c4552 ; le seul rouge restant de mes bancs.
- Banc schrift (design.schrift-einheitlich) : VERT, MaTeamHeld.jsx n'a plus de taille brute (jetons --mx-fs-*) ; contre-preuve : l'ancien MaTeamHeld.jsx (bb70929fc8^) → EXIT 1.

## Fait
1. b1-sous 2b78a0868a fusionnée (conflit du seul TABLEAU, union). Coque 10789cc699 et hotfix 0b072c4552 fusionnées après (conflit sur audit-schirm-rendu : version de A gardée, aucune entrée à moi autre que MaTeamHeld).
2. Avatars : le vrai fond `--mx-team-abt-{kr,qu,ei,ma,ve}-bg` (posé en `--av-bg` par la ligne : gruppenBg) ; règle unique `.mx-team .mx-cav.t{background:var(--av-bg,teinte 14 % de --c)}`. LN / Lohn / Fuhrpark / Disposition n'ont pas de jeton -bg dans la coque : teinte 14 % de leur -fg (LN = lavande #E8EAF9 comme l'image). Jeton -bg de LN : à poser par A1 si l'image l'exige.
3. Pilules : `.mx-tseg button` sans retour à la ligne, padding et corps en `clamp()` (320 → 430) : « Mitteilungen 20 » entière, pastille entière, rien ne défile, de 320 à 430 et au bureau (script scratch + tap-team). Pilules .seg2 (Offen | Gesendet) idem. Banc tap-team : nouveaux rouges `pille-chats` / `pille-fuerdich` (pire cas mesuré sur une copie : pastille à deux chiffres partout) ; contre-preuve : ancien CSS à 320 → ROUGE (scroll, coupée).
4. Bureau : heures de ligne à --mx-fs-md (13 px, l'échelle bureau mettait xs à 11) ; « Für dich » ne passe plus sur 2 lignes (nowrap) ; état vide « Wähle einen Chat » : bloc recentré (padding-bas réduit).
5. Rejet C.rel-k4 rh9k sur b1-sous : (a) Sakra-Kanal / Gruppe au téléphone : plein écran (position fixe), en-tête (retour, titre, « Angeheftet ») fixe, seul le fil défile (390×844 : tête y=0, fil défile, doc 844 = fenêtre) ; (b) bureau : le sous-écran s'ouvre dans le panneau de DROITE (TeamMaB1 : `rechts={fil||dispo||unterEl}`), la liste reste à gauche, plus de tronçon de bordure, bulles bornées par `--mx-team-liste-b` (pas de jeton « bulle » : à demander à A1). Les deux règles sont dans maTeamB2/team-b2.css.
6. Heure de la porte : protocole uhr=05:30Z (« Ich bin da », comme l'image). Héros : lueur radiale en haut à droite + dégradé (comme l'image), pied sans voile blanc, filigrane de maison plus grand et collé au bord, bandeau push à 7 % d'info (teinte de l'image), marges du bandeau.
7. Borne « < 80 règles » de team-b1.css : 79 (compte `{`, comme le banc) — fusion de sélecteurs (position:relative dans les 3 règles propres, display:block dans .mx-k/.mx-site) ; banc ③ adapté (même exigence, par sélecteur).

## Porte BRUTE MA (app réelle, bandes 120 px recalées ±60, --tolerance 3, seuil < 5 %)
- 390 : 4,92 % (VERT ; avant : 5,80 %) — `coque-team.cjs <png> app 390 530/390 hell 5173 2026-11-09T05:30:00Z` contre ref-palette/team.png.
- Bureau 1285×836 (DPR 1373/1285) : 3,48 % (VERT) contre dk-team.png.

## Téléphone : ce qui vient de la COQUE (1b / A1), mesuré sur la porte 390
- Titre « Team » : plus petit et plus bas que l'image (.mx-top h1, coque).
- Bouton « Anträge & Belege » : l'image est une pilule (rayon plein) ; la coque pose un rectangle arrondi (MaKopfSlot, coque).
- X du bandeau push : trait épais et sombre au lieu de fin et gris (la palette `.mx-ib0 svg` remplit le tracé ; mon composant ne pose que le chemin).
- Filigrane (maison) : à moi, corrigé (taille, bord). Séparateur sous « Archiviert » : filet à gauche de l'avatar (x=0) dans l'app, l'image le commence au texte : règle de ligne de la coque (.mx-trow border), non reprise (borne de règles).
- M13 (`gruppenQ.data` dans le useMemo de maHeute/aufgabenQuellen.js) : à 1b, non touché.

## Bancs (EXIT nus)
maTeamB1 + maTeamB2 + chat + maHeute + audit-schirm-rendu + schrift : 1 rouge, ChatTermin (KOMM-10) ; tap-team 28/28 EXIT=0 ; scroll-bureau, klick-team, palette-kein-rpc, kontrast-dunkel EXIT=0 ; ESLint 0.

## Rouge hérité de la coque (non touché)
gate-sweep (dokumentAblage.unterschreiben : WRONG ACTOR et LIVE RIGHT REMOVED passent de gruen à ohne) : ROUGE sur toutes les coques depuis bb70929fc8, rouge aussi sur la coque seule. Propriétaire 1b (C a76j/a73j). Ni le banc ni sa liste ne sont touchés ici.
