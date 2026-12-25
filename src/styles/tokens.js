// Jetons de la maison (palette « Atelier », piles de polices, échelles) — séparés de la grosse feuille src/styles.js.
// 26.10.2026 · P18 : main.jsx, AuthGate et ui-schrift n'importent QUE ce petit module ; la feuille (1,4 Mo de gabarit) suit l'App, après la connexion.
// Lignes 6-25 = la palette C, comme avant dans styles.js (des bancs citent styles/tokens.js:23 et :24).
// Palette « Atelier » : ivoire chaud + or profond + neutres tièdes + statuts raffinés.
// (Recolore toute l'app d'un coup — toutes les règles CSS passent par cet objet.)
export const C={
  shell:"#1B2537", shell2:"#243049", shell3:"#2F3C57",
  ink:"#1C2027", ink2:"#28384B", body:"#45505F",
  prim:"#C9A44C", primSoft:"#D4BC85", primPale:"#F8EFD8", primDeep:"#8A6A1F",
  // 07.10.2026 · Wortlaut 374 : le bordeaux de la Schicht incomplète et les
  // teintes du Wochenplan en lignes, en jetons (le plafond des couleurs en
  // dur de la feuille ne monte pas).
  bordeaux:"#7F1D1D", bordeauxPale:"#FCEEEE", bordeauxHell:"#FBE3E3",
  wmLinie:"#EBE4D7", wmWe:"#A9A399", wmHeute:"#8F6E2C", wmLeer:"#E6DFD2",
  nachtFlaeche:"#161C26", nachtLinie:"#28323F", nachtTief:"#12171F", nachtText:"#9AA6B4",
  nachtRot:"#2A1416", nachtRotLinie:"#C04848", nachtRotText:"#F2B8B8",
  sky:"#E4D3A6", skyPale:"#F7F1E3",
  paper:"#F6F4EE", card:"#FFFFFF", line:"#E6E1D6", lineSoft:"#EEEAE1",
  slate:"#5F6672", slate2:"#9AA0A8", muted:"#5F6672", /* 04.09 : 4,05:1 sur crème (R01 Lohn-Monat, sonde a9) -> ≥5:1 */
  // 05.09 : #3E7A4C rendait 4,36:1 sur le beige de la maison (#F1ECE2, pastille
  // « BEREIT ») et 4,50:1 tout juste sur greenSoft — mesuré par a9-r01 à P5.
  // Un ton plus sombre, même vert : ≥ 4,9:1 sur les deux fonds.
  green:"#2A6B45", greenSoft:"#E6F1EA", red:"#8E2A2A", redSoft:"#F5E5E3",
  amber:"#7A5A12", /* 04.09.2026 (04 h 30), K-1902 : #B06A22 lisait 3,74:1 sur amberSoft — relevee a 5,64:1, meme teinte */ amberSoft:"#F8EFD8", blue:"#2E5C8A", lilac:"#5B3E7A", lilacSoft:"#F0EBF7",
  // 08.11.2026 · MA-DESIGN-2b (A) : avatars du Plan relevés sur ecrans/plan.png (MA-14, MA-16, MA-18). Clair = l'image ;
  // sombre = la même teinte éclaircie, initiale foncée (--flaeche #1B222D) ≥ 4,5:1 : 5,84 / 5,70 / 6,10.
  teamMa14:"#576CD7", teamMa14Nacht:"#8998E3", teamMa16:"#CA7ED8", teamMa16Nacht:"#CA7ED8", teamMa18:"#917067", teamMa18Nacht:"#B29B95",
  // 08.11 (A 09:55Z) : MA-15 / MA-17 en sombre — les verts/bleus d'équipe de 1b sont réglés pour du BLANC ; l'initiale
  // de l'avatar est foncée en sombre : 6,02 / 5,87:1. Clair = jetons d'équipe (l'image), inchangé.
  teamMa15Nacht:"#4CAEA5", teamMa17Nacht:"#7BA2B9",
  // 08.11 MA-DESIGN-2b M16 : or des petits libellés sur --akzent-weich (clair) — 4,91:1 (≥ 4,5), --mx-gold-tief n'y fait que 3,75.
  maGoldText:"#7A6229",
  // 08.11.2026 · MA-DESIGN (A 09:46Z, C.rel-css jbnn) : les verts Team en SOMBRE, sous du texte blanc ≥ 5:1 (ma-app-tokens.js).
  teamHeldBNacht:"#087A60", teamZahlNacht:"#15803D", teamNeuNacht:"#137A3A", teamAktionANacht:"#0E7A5A", teamAktionBNacht:"#0B6B50",
  // 08.11.2026 · MA-DESIGN (A 10:03Z, C.rel-k4 c8ka) : Team en CLAIR, relevé sur ecrans/team.png (couleur la plus fréquente
  // de chaque aplat ; l'heure : le cœur du trait) — pilule inactive, « Einschalten », pastille rouge, heure non lue.
  // A 10:12Z : l'heure (#2DB257, 2,76:1) et « Einschalten » (#1F7AEC, 4,16:1) ASSOMBRIS, même teinte (HSL), plus petite marche
  // qui donne ≥ 4,5:1 sur blanc : #228742 (4,55) et #1472E9 (4,55). Écart toléré au TABLEAU.
  teamPilleInaktiv:"#F1F2F6", teamPush:"#1472E9", teamRot:"#EB003A", teamZeit:"#228742",
  /* Avatars d'Abteilung de Team (A 10:25Z, TRANCHÉ) : fond / lettre en clair (KR, QU, EI, MA, VE) ; en sombre, fond de nuit
     teinté (38 % de la lettre sur #13233A) et la lettre prend le fond clair — ≥ 9,5:1 (clair : ≥ 4,79:1). */
  teamAbtKrBg:"#FAE7E0", teamAbtKrFg:"#B73C10", teamAbtKrNacht:"#512C2A",
  teamAbtQuBg:"#EFE2F3", teamAbtQuFg:"#4D1E66", teamAbtQuNacht:"#29214B",
  teamAbtEiBg:"#E2ECF8", teamAbtEiFg:"#205B9F", teamAbtEiNacht:"#183860",
  teamAbtMaBg:"#ECEAEB", teamAbtMaFg:"#765D56", teamAbtMaNacht:"#393945",
  teamAbtVeBg:"#F1E6EC", teamAbtVeFg:"#811B42", teamAbtVeNacht:"#3D203D",
  /* Avatars de Heute (A 10:45Z, dk-heute.png / heute-*.png) : l'indigo de « Neu in Team » et du 2e avatar des Kontakte
     (#5C6AD4, lettre blanche 4,7:1), le bleu-vert du 3e (#3C7B9D, 4,65:1) ; en sombre, la teinte éclaircie sous la
     lettre de nuit (8,44:1 et 9,1:1). */
  avatarNeu:"#5C6AD4", avatarNeuNacht:"#A5AEF0", avatarSee:"#3C7B9D", avatarSeeNacht:"#8CC0DC",
  /* 08.11.2026, KOMM-DESIGN-6 (décision de A) : les 12 couleurs d'avatar / de nom de la palette Team de Proprietaire
     (maquettes/palette-team, AVC / NAMEC), lues par team-tokens.js (--tm-av-*, --tm-name-*). */
  teamAv0:"#5B8FC7", teamAv1:"#ff8f6b", teamAv2:"#A8822F", teamAv3:"#a791f6", teamAv4:"#D9AE54", teamAv5:"#02a698", teamAv6:"#fd6c96", teamAv7:"#5f9ea0", teamAv8:"#B7832F", teamAv9:"#7b8cde", teamAv10:"#00a5f4", teamAv11:"#9A7BB0",
  /* 08.11.2026, KOMM-DESIGN-8 (inventaire B14/E17) : les 6 fonds de chat de la palette Team (WALLS), lus par team-tokens.js (--tm-wall-*). */
  teamWall0:"#F1EDE4", teamWall1:"#D9E8E3", teamWall2:"#E5DFD8", teamWall3:"#DFE7EF", teamWall4:"#F0E6D8", teamWall5:"#E8E2EF",
  teamName0:"#2C5F9E", teamName1:"#d35400", teamName2:"#A8822F", teamName3:"#8e44ad", teamName4:"#c8901c", teamName5:"#029d8f", teamName6:"#e91e63", teamName7:"#3E6680", teamName8:"#b5651d", teamName9:"#4E5D94", teamName10:"#0288d1", teamName11:"#a854b5"
};

// UNE SEULE PILE DE POLICES pour toute l'app et pour les documents qu'elle
// génère (08.08.2026). Les écrans héritent de var(--jf) — défini dans
// index.html ; les fenêtres d'impression et les PDF n'héritent de rien, on
// leur passe donc la même pile en clair, par cette constante.
export const FONT_STACK = "'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
export const FONT_MONO = "ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace";

// L'ÉCHELLE TYPOGRAPHIQUE (08.08.2026). L'app portait 34 tailles éparses —
// 12, 12.5, 13, 13.5, 11, 11.5, 10, 10.5 … — posées au coup par coup : deux
// blocs voisins ne s'alignaient jamais tout à fait. Onze paliers désormais,
// serrés là où vit le texte (9–13 px) et plus larges pour les titres. Le
// corps de texte n'a bougé que d'un demi-pixel : on range, on ne redessine
// pas. Les documents IMPRIMÉS gardent leurs valeurs en dur — ce sont des
// pages autonomes, avec leurs propres contraintes de mise en page.
export const FS_SKALA = {
  "--fs-3xs": 9, "--fs-xxs": 10, "--fs-xs": 11, "--fs-sm": 12, "--fs-md": 13,
  "--fs-lg": 15, "--fs-xl": 17, "--fs-2xl": 19, "--fs-3xl": 22,
  "--fs-4xl": 26, "--fs-5xl": 30,
};

// Largeurs de la colonne du menu (clauses 441/443/459, commentaire complet dans src/styles.js au-dessus de css).
export const SEITE_SKALA = {
  "--side-w": 280,      // la colonne du menu au bureau
  "--side-w-eng": 236,  // la meme sous 1020 px, ou l'ecran est compte
  "--side-w-max": 320,  // le plafond du tiroir, sous 86vw
};
/** Der Verlauf der Seitenleiste, aus dem Bild des Inhabers gemessen (24.12.2026), in beiden Themen derselbe. */
export const SEITE_VERLAUF="linear-gradient(160deg,#787C85 0%,#162035 34%,#1C2842 70%,#2D374E 100%)";
