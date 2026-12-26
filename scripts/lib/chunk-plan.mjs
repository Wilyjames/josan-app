// ============================================================
//  K4-GPT-PERF-BUNDLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 7 ;
//  Audit 34 « Ladewelle und Bundle », Befunde 1, 3, 4).
//
//  DER SCHNITT DER MORCEAUX, AUS DEM MODULGRAPHEN STATT AUS PFADLISTEN.
//
//  Vorher (R3.5, 28.10.) : drei Gruppen — start ($initial) / vendor / geteilt.
//  Gemessen am Build von ad11ace5f :
//   ① `supabase.js` lädt `import("./lib/rechte.js")` beim Boot. `rechte.js`
//     und `rechteKatalog.js` lagen in `geteilt` (1 138 KiB gz) : die Rechte-
//     Lesung wartete auf den GANZEN Chunk (≈ 1 s auf 390).
//   ② `geteilt` nahm jedes src-Modul, das ≥ 2 Chunks teilen — auch 116 Module
//     (≈ 200 KB gz), die nur faule Schirme brauchen. Sie luden beim Boot mit.
//   ③ `index` bündelte react-dom & Co. mit App-Code, `styles.js` lag in
//     `geteilt` : jeder Zug änderte ihre Hashes, der SW-Cache half nach einem
//     Deploy nicht.
//
//  Jetzt, aus dem Graphen (Plugin-Hook `buildEnd`, vor dem Schnitt) :
//   · START  = statische Hülle der Einstiege + statische Hülle von START_DAZU
//              (`rechte.js`) — liegt im Einstieg `index`.
//   · HÜLLE  = START + statische Hülle jedes Moduls, das START dynamisch lädt
//              (App, MaSchlank, push, realtimeTabellen … : was der Boot holt).
//   · vendor-start : node_modules aus START, dazu die Stil-Tokens (stabil
//              über Züge, eigener Hash).
//   · stil   : `styles.js` (+ `styles/tablet.js`), eigener Hash.
//   · geteilt-spaet : src-Module, ≥ 2 Chunks, AUSSERHALB der Hülle — nur
//              faule Schirme laden sie ; der Boot nie.
//   · geteilt : der Rest wie bisher.
//  Kein Pfad wird von Hand gepflegt : wandert ein Modul in die Boot-Hülle,
//  wandert es beim nächsten Build von selbst nach `geteilt`.
//  Bänke : src/__tests__/k4-chunk-plan.test.js, r35-chunk-gruppen.test.js.
// ============================================================

/** Einstiegsnahe Module, die in den Start-Chunk gehören, obwohl der Einstieg sie dynamisch lädt. */
export const START_DAZU = ["/src/lib/rechte.js"];
export const HUELLE_LEITSTAND_SCHALTER = "perf:huelle_leitstand_1123";   // n°734 : interrupteur de build, voir HUELLE_DAZU
const HUELLE_LEITSTAND_AN = typeof process !== "undefined" && !!process.env && process.env.PERF_HUELLE_LEITSTAND_1123 === "an";
/** Faule Module, die App beim Boot ohne Geste lädt (gemessen 30.10., boot-zeit : 11 von 16 Rollen holen
 *  `planFolger` vor « bedienbar ») — ihre statische Hülle gehört zum Boot, sonst ziehen sie `geteilt-spaet` nach. */
export const HUELLE_DAZU = ["/src/lib/dokument/planFolger.js",
  // PR-verw-l-03 (11.11.2026) : les bandeaux qu'App monte DÈS le premier écran, sans geste (App.jsx:5683
  // ZentraleBand, :5719 DispoTeamLeiste). Hors de la Hülle, leurs deux petits modules partagés
  // (gemeinsam/ueberlauf.js, dispoteam/TeamAvatar.jsx) tombaient dans geteilt-spaet : le démarrage tirait
  // tout geteilt-spaet (1,3 Mo bruts) avant « utilisable ». Banc : scripts/zero-pr-1111/pr-verw-l-03-boot-ohne-geteilt-spaet.mjs
  "/src/modules/gemeinsam/ZentraleBand.jsx", "/src/modules/dispoteam/components/DispoTeamLeiste.jsx",
  // Z4 (23.12.2026) : App lit les Lohn-Einstellungen au démarrage, pour chaque profil (App.jsx:1626). Ce module (31 Ko avec ses deux voisins)
  // vivait dans geteilt-spaet : cette seule lecture faisait descendre geteilt-spaet ET geteilt-mz (1,96 Mo gz) avant « Heute » du Mitarbeiter.
  // Banc : src/__tests__/start-ma-leicht-1223/.
  "/src/modules/lohn/einstellungen/repository.js",
  // 25.12.2026 (K7) : la porte du « Ja » sans réseau, montée sur chaque onglet du Mitarbeiter (0,6 Ko) ; rangée avec l'assistant, elle le faisait charger entier.
  "/src/modules/assistent/jaWartenTor.js",
  // n°734 (23.11.2026, A.l-perf C1c réécrit sur T6) — interrupteur de BUILD `perf:huelle_leitstand_1123`, AUS par défaut :
  // PERF_HUELLE_LEITSTAND_1123=an au build (« an » seul). Sous AN, KraftstoffLeitstand.jsx, que kraftstoffVorladen.js
  // précharge après « utilisable » (perf:start_nach_laden), entre dans la Hülle : son partagé ne tire plus geteilt-spaet.
  // AUS : la liste d avant, le même découpage. Fiche : docs/schalter/perf-huelle-leitstand-1123.md.
  ...(HUELLE_LEITSTAND_AN ? ["/src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"] : [])];
/** PR-ma-l-04 (13.11.2026) : les écrans du Mitarbeiter (onglets heute, team, tank, material, profil, dokument),
 *  chargés à la demande par legacy/App.jsx. Leur partagé tombait dans geteilt-spaet (≈ 378 Ko gz) : la 1re
 *  ouverture d'un écran MA tirait TOUT geteilt-spaet. Ce qu'ils partagent (≥ 2 morceaux) va dans `geteilt-ma`,
 *  fermé sur lui-même (la Hülle statique de ces écrans), hors du boot. Banc :
 *  src/__tests__/zero-pr-ma-l-04/ma-schirme-ohne-geteilt-spaet.test.js (liste identique : MA_SCHIRME du compteur). */
export const MA_DAZU = ["/src/modules/smart/components/LageMitarbeiter.jsx", "/src/modules/chat/maKanaele/MaTeamKanaele.jsx",
  "/src/modules/maB3/KraftstoffEinstieg.jsx", "/src/modules/kraftstoff/components/KraftstoffBereich.jsx",
  "/src/modules/maB3/MaterialMaEinstieg.jsx", "/src/modules/ma-profil/ProfilMaquette.jsx", "/src/components/MaDokument.jsx"];
/** VITESSE 4 · V2-MZ (19.12.2026, interrupteur de BUILD `perf:mz_schnell_1218` = VITE_PERF_MZ_SCHNELL_1218=an, AUS par
 *  défaut) : « Mein digitaler Zwilling » (morceau tagesbericht) importait STATIQUEMENT geteilt-spaet (≈ 911 Ko gz) pour ~22
 *  de ses modules partagés (tagesbericht/hooks.js, conceptReste/EinZustand.jsx, q2/useSchlange.js, PlanspielTor.jsx…) :
 *  ouvert pendant le démarrage, l'écran attendait la fin de geteilt-spaet (mesuré : +26 s sous Fast 3G). AN : ce que la
 *  Hülle statique de tagesbericht/index.js partage (≥ 2 importeurs, ou chargé aussi par import()) va dans `geteilt-mz`,
 *  fermé sur ses dépendances statiques, hors du boot — même règle que geteilt-ma. AUS : rien, le découpage d'hier.
 *  Fiche : docs/schalter/perf-mz-schnell-1218.md. Banc : src/__tests__/vitesse4-mz/geteilt-mz-1219.test.js */
export const MZ_WURZELN = ["/src/modules/tagesbericht/index.js"];
/** Z4 (23.12.2026) : les écrans du Mitarbeiter qui tiraient encore geteilt-spaet et geteilt-mz (1,96 Mo gz : le Planspiel, la Statistik…) à leur
 *  première ouverture, pour ≈ 20 petits modules du chat et des Anträge. Ce qu'ils partagent hors du boot et de geteilt-ma va dans
 *  `geteilt-ma-spaet`, fermé sur ses dépendances statiques — la règle de geteilt-mz. Pas dans geteilt-ma : « Heute » l'attendrait.
 *  Banc : src/__tests__/start-ma-leicht-1223/. */
export const MA_SPAET = [
  // 25.12.2026 (K7) : « Frag Wily » du Mitarbeiter ; WilyBuero.jsx l'importe aussi, il était tombé dans geteilt-spaet : sa première ouverture, et la réserve hors ligne de chaque téléphone, prenaient geteilt-spaet, geteilt-mz et geteilt-app-spaet (2,7 Mo gz).
  "/src/modules/wilyTeam1224/WilyFaden.jsx",
  "/src/modules/maTeamB1/TeamMaB1.jsx", "/src/modules/antraege/components/MaSonstigeAntraege.jsx",
  "/src/modules/chat/components/MaChatSchichten.jsx", "/src/modules/chat/components/AlleMitarbeiterKanal.jsx", "/src/modules/chat/components/TeamGruppen.jsx",
  "/src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", "/src/modules/ma/MeineUnterschriften.jsx",
  "/src/modules/wilyTeam1224/WilyFaden.jsx",   // 25.12.2026 : « Frag Wily » im Team ; seit das Büro ihn auch zeigt (WilyBuero.jsx), lag er in geteilt-spaet (5,4 Mo) und das Telefon lud ihn mitsamt dem Büro
  "/src/modules/zeitbefund/components/Zeiterfassung.jsx"];   // 23.12 : « Zeiterfassung — mein Team » du Sakra (réserve hors ligne) ; partagé avec le LN du bureau, il tirait geteilt-spaet (5,8 Mo) sur le téléphone
/** PR-ma-l-04 : écran MA à la demande (onglet « antr ») fondu DANS geteilt-ma, pour rester sous MAX_ASSETS
 *  (public/sw.js) — le morceau de plus est payé par le morceau de moins. */
export const MA_EIGEN = ["/src/modules/notation/components/MaStellungnahme.jsx"];
/** S1-FRAGEN (23.12.2026) : le catalogue des questions (`wissen/fragen`, chargé seulement avec josan:zwilling_eins_1223) partage des modules avec
 *  AssistentFrage.jsx. Partagés par 2 morceaux et dans la Hülle, ils tombaient dans `geteilt` : tout le monde les chargeait au démarrage (+418 Ko bruts,
 *  mesuré), même clé éteinte. Ce qui n'est qu'à ces deux-là va dans `geteilt-josan`, que seuls ils chargent. Aucun autre module ne change de morceau.
 *  Banc : src/__tests__/s1-fragen-1223/geteilt-josan.test.js */
export const JOSAN_WURZEL = "/src/modules/assistent/components/AssistentFrage.jsx";
export const JOSAN_FRAGEN = /\/src\/(lib\/assistent\/wissen\/fragen|modules\/assistent\/wissen)\//;
/** Rein : les modules de la Hülle statique d'AssistentFrage.jsx qu'aucun autre morceau que les questions ne charge. */
export function josanEigen(ids, info) {
  const w = ids.find((id) => norm(id).endsWith(JOSAN_WURZEL)); if (!w) return new Set();
  const anders = new Set();
  for (const id of ids) {
    const j = info(id); if (!j || id === w || JOSAN_FRAGEN.test(norm(id))) continue;
    if (j.isEntry || (j.dynamicImporters || []).some((d) => !JOSAN_FRAGEN.test(norm(d)))) huelleVon(id, info, anders);
  }
  return new Set([...huelleVon(w, info)].filter((id) => id !== w && !anders.has(id) && !NM.test(id) && SRC.test(norm(id))));
}
/** Q11 (13.12.2026, borne MAX_ASSETS 140 atteinte, marge nulle) — petits morceaux à la demande réunis en UN fichier.
 *  Chacun pesait 0,6 à 8,6 Ko et formait son propre fichier sous assets/. Critères (mesurés sur le build, banc
 *  src/__tests__/q11-perf-1213/faul-klein.test.js) :
 *    · le module n'est chargé que par import() (jamais par le boot) ;
 *    · son niveau supérieur est PUR (imports nommés, déclarations, constantes littérales — aucun appel, aucun CSS) :
 *      le charger plus tôt, en même temps qu'un voisin, n'exécute rien ;
 *    · ses imports sont TOUS déjà chargés quand on l'ouvre (index, rolldown-runtime, vendor-start, geteilt) :
 *      le fichier commun ne tire aucun morceau de plus. Rien sous lohn, rien de l'entrée MA allégée (MaSchlank, qui
 *      ne charge pas geteilt), rien de HUELLE_DAZU.
 *  Ni faulVorladen.js (AuthGate le charge juste après la connexion) ni dokument/maKatalog.js (l'app MA le charge au
 *  démarrage, mesuré q11 laden.mjs) : ils tireraient le groupe à chaque démarrage.
 *  Le coût : ouvrir l'un charge les 13 (≈ 16 Ko gz en tout), une fois, puis le cache. */
export const FAUL_KLEIN = [
  "/src/modules/zeitbefund/zf06Leser.js", "/src/lib/kundenmodus-gastgeber.js", "/src/modules/abwesenheit/ausDurchfuehrung.js",
  "/src/modules/notifications/notfallSakra.js",   // zurueckGlocke.js sorti le 25.12. : rueckweg1224.js le lit d office
  "/src/modules/ketten/components/ErsatzSimulation.jsx", "/src/modules/material/components/MaterialVerbrauchsart.jsx",
  "/src/modules/audit/components/MaNkErklaerungen.jsx", "/src/modules/einsatzsteuerung/components/WochePruefen.jsx",
  // 26.12.2026 (A5) : AssistentFrageSpaet sorti, même raison : il lit l'assistant et le faisait descendre avec chacun des onze autres. 24.12.2026 : KennzahlenSchirm sorti, il lit geteilt-spaet depuis 1221 et le faisait descendre (1,9 Mo gz) avec chacun des 13 autres, au téléphone aussi
  "/src/modules/phasec/PlanVeraltetLeiste.jsx", "/src/modules/einsatzsteuerung/components/SaatPanel.jsx", "/src/modules/einsatzsteuerung/components/ImportVorschau.jsx"];
/** 24.12.2026 — ce que « Frag Wily » du téléphone (wilyTeam1224/WilyFaden.jsx) et la fenêtre « Wily » du bureau (wilyPlattform1224/Lade.jsx) partagent : deux fichiers qui n'importent que react,
 *  et six feuilles. Sans ce groupe ils tombent dans geteilt-spaet, et le téléphone le tirerait avec son chat. Rien ici n'importe un autre morceau : il passe avant tous les grands. */
export const WILY_FADEN = ["useFadenMarken.js", "zeichen.js", ...["gemeinsam", "zeichen", "feld", "antwort", "ja", "hoert"].map((n) => `stil/${n}.css`)].map((n) => "/src/modules/wilyTeam1224/" + n);
/** 23.12.2026 — neuf petits écrans de l'ancienne ville (moins de 1,5 Ko chacun), ouverts seulement depuis elle, en un fichier : la réserve hors ligne a une limite de 400 fichiers
 *  (public/sw.js) et la version réunie en faisait 401. Ils ne tirent que des morceaux de la ville, déjà ouverte à ce moment. */
export const VILLE_KLEIN = [
  "/src/modules/planspiel1215/host/plan1222/ville-chiffres/Fuss.jsx",
  "/src/modules/planspiel1215/host/plan1222/ville-terrain/Pied.jsx",
  "/src/modules/planspiel1215/host/plan1222/hand/HandFiche.jsx",
  "/src/modules/planspiel1215/host/plan1222/hand/kettePorten.js",
  "/src/modules/planspiel1215/host/plan1222/hand/reglerPorten.js",
  "/src/modules/planspiel1215/host/plan1222/motor/MotorOrt.jsx",
  "/src/modules/planspiel1215/host/plan1222/rechte/JournalOrt.jsx",
  "/src/modules/planspiel1215/host/plan1222/rechte/RechteOrt.jsx",
  "/src/modules/planspiel1215/host/einstellen/einfach1222/OrtHier.jsx"];
/** Z4 (23.12.2026) : le module des composants du bureau (scripts/lib/ma-leicht.mjs, TEILE), il n'existe que sous l'interrupteur de build. */
export const BUERO_TEILE = "/src/legacy/bueroTeile.gebaut.js";
/** START-APP-TEILE (24.12.2026, scripts/lib/app-teile.mjs, même interrupteur) : ce que le bureau attend avec l'app, et ce qui part après son premier écran. */
export const BUERO_WURZELN = [BUERO_TEILE, "/src/legacy/appDispo.gebaut.jsx"], BUERO_SPAET = ["/src/legacy/bueroSpaet.gebaut.js", "/src/legacy/appSpaet.gebaut.jsx"], APP_MA = "/src/legacy/appMa.gebaut.jsx", BLAETTER_BEIDE = "/src/legacy/blaetter.gebaut.js", MA_NACH = "/src/legacy/maNach.gebaut.js";
/** Même interrupteur : chargés à la demande par le démarrage, mais fondus jusqu'ici dans `geteilt` (≈ 430 Ko gz) — le moteur des Abläufe (laufTakt1221 : au plus tôt
 *  20 s après l'ouverture ; pontHoerer : à la clé) et l'assistant (maStartVorladen : quand « Heute » est debout). */
export const LAUF_WURZELN = ["/src/lib/vernetzung/lauf.js", "/src/lib/vernetzung/ausfuehren.js", "/src/lib/vernetzung/pont.js"];
/** 25.12.2026 (K7, START-MA-LEICHT) : les tables du Pont (`pont.gen.js`, `pontDomaenen/`) demandent TOUS leurs Repositories peu après l'ouverture. Ceux que le démarrage n'a pas suivent le moteur des Abläufe :
 *  `funktionenRepository.js` seul, rangé avec les écrans du bureau, faisait charger geteilt-app-spaet et geteilt-beginn (4,5 Mo) à chaque Mitarbeiter. */
export const PONT_TABELLEN = /\/src\/lib\/vernetzung\/(pont\.gen|pontDomaenen\/[\w-]+)\.js$/;
/** 25.12 : le fichier est parti avec la coque (Ordre du Chef, démarrage) ; sans lui, ce morceau est vide. */
/** Même interrupteur : la carte « Heute » de la coque du Mitarbeiter et son calcul (lib/woche.js, ≈ 420 Ko de source, fondu jusqu'ici dans `geteilt`) — un seul morceau, chargé avant l'app. */
export const HEUTE_WURZEL = "/src/ma/heuteSofort.js";
/** START-ERSTES-LADEN (24.12.2026) : demandé par la Lage dans ses premières secondes (relevé au navigateur, Chefin 360 et 1440). */
export const BEGINN = ["/src/modules/planspiel1215/lesen/innen/modell1222/domaenen/signale.js", "/src/modules/planspiel1215/lesen/innen/modell1222/domaenen/_raeume.js",
  "/src/modules/planspiel1215/host/innenW1Lesen1222.js", "/src/modules/planspiel1215/host/innenW3Lesen1222.js", "/src/modules/planspiel1215/host/qmLesen1220.js", "/src/modules/planspiel1215/host/verwaltungLesen1220.js",
  "/src/modules/zwillingNeu/kern/anschluss.js", "/src/modules/lohn/kette1223/kette.js", "/src/modules/dokumentation/components/DokumentationBereich.jsx"];
/** START-KERN (25.12.2026) : des fiches qu'un toucher ouvre. Ce qu'elles partagent avec les grands écrans tardifs était dans `geteilt`, chargé d'office ; il part maintenant avec
 *  `geteilt-beginn`, pour qu'aucune n'attende 1,1 Mo de `geteilt-spaet`. La fiche elle-même garde son fichier. */
export const NAH = ["/src/modules/einsatzsteuerung/components/SchichtDetail.jsx", "/src/lib/dokument/nachweisPaketDokument.js", "/src/modules/v2/ansicht/stammqualitaet/V2NichtZugeordnet1222.jsx", "/src/modules/planspiel1215/host/plan1222/hand/planPorten.js", "/src/modules/v2/ansicht/tafel/V2Tafel.jsx"];
/** 25.12.2026 (K7) : des calculs que la Lage demande d'elle-même (LV, besoin, prévision, contrôle de semaine) et que l'assistant importe aussi. Rangés avec lui, ils faisaient charger ses 3,6 Mo à la Lage. */
export const LAGE_DATEN = ["/src/modules/projekte/lvCockpit.js", "/src/lib/bedarfsprognose.js", "/src/modules/kraftstoff/wochenPrognose.js", "/src/modules/einsatzsteuerung/wochePruefen.js",
  // 25.12.2026 (K7) : « 68 Scheine enden am … » (ScheineEnde.jsx, montée d'office sur la Lage) ; ce calcul, partagé avec l'assistant, tombait dans geteilt-spaet : l'ouverture chargeait geteilt-spaet, geteilt-mz et faul-ville (2,1 Mo gz) pour 4 Ko.
  "/src/modules/verwaltung/scheineEnde1224.js",
  // le même jour : les alarmes des LV (leitstand/schnell.js, laden.js) ; rangées avec les écrans tardifs, elles en faisaient descendre 0,7 Mo gz avant la première image de la Lage.
  "/src/modules/projekte/alarmZentrale.js",
  // 26.12.2026 (A5) : la comparaison du jour (Vorausblick.jsx), deux secondes après les chiffres de la Lage, tirait les mêmes 2,1 Mo.
  "/src/modules/zwillingRegler/q2rest/prognoseIstLaden.js"];
/** 26.12.2026 (A5) : ce que la Lage demande par import() AVANT ses chiffres (relevé au navigateur, première visite de la Direction, chaque import() noté). 1 Mo de source en tout ; rangé avec le moteur, l'assistant
 *  et les écrans du Mitarbeiter, il en faisait descendre 1,5 Mo gz. bootPlan le sépare en trois selon qui d'autre le lit, pour que ni le téléphone ni le moteur ne chargent la part du bureau. */
export const LAGE_SOFORT = ["/src/modules/projekte/repository.js", "/src/lib/bedarfsprognose.js", "/src/lib/vorschauAblauf.js", "/src/modules/durchfuehrung/logic.js",
  "/src/data/repositories/planung.js", "/src/modules/projekte/lvCockpit.js", "/src/modules/abwesenheit/ketteAbwesend1224.js", "/src/modules/zwillingRegler/messung/laden.js", "/src/modules/projekte/alarmZentrale.js",
  "/src/modules/projekte/lnVersand/lnVersandDaten.js", "/src/modules/projekte/trackerEinstellungen.js", "/src/modules/einsatzsteuerung/wochePruefen.js"];
/** 26.12.2026 (A5) : les écrans du menu du bureau, chacun chargé à son ouverture. Ce qu'ils partagent tombait dans geteilt-spaet, qui importe tout le reste : ouvrir Unterkunft demandait 4,9 Mo gz pour environ
 *  0,25 (35 s d'attente à 400 kbit/s). Chacun a son morceau fermé ; ce que deux d'entre eux ou plus partagent est à part, et ce que le téléphone lit aussi encore à part, pour qu'il ne charge rien du bureau. */
export const SCHIRME = ["unterkunft/components/UnterkunftBereich", "kraftstoff/components/KraftstoffBereich", "fuhrpark/components/FuhrparkBereich", "material/components/MaterialVerfolgung", "lohn/components/LohnBereich",
  "ln/components/LnManagementView", "verwaltung/components/VerwaltungBereich", "dispoteam/components/TeamChat", "fahrgemeinschaft/components/FahrgemeinschaftBereich", "projekte/components/ProjekteBereich",
  "projektierung/components/ProjektierungBereich"].map((x) => `/src/modules/${x}.jsx`);
/** Partagé par autant d'écrans : chargé presque à chaque fois, donc ensemble. */
export const SCHIRM_VIELE = 5;
/** 25.12.2026 (K7, scripts/lib/depot-tuer-1225.mjs) : les vrais dépôts derrière leur porte, demandés juste après la première image. UN morceau, fermé : ce qu'ils partagent avec un écran
 *  d'ouverture reste avec les pièces communes. Sans l'interrupteur ces fichiers n'existent pas, l'ensemble est vide. */
export const DEPOT_ECHT = /\/src\/modules\/(kraftstoff|material|verwaltung|unterkunft|fuhrpark|fahrgemeinschaft|koordination|antraege|notation)\/repository\.echt\.gebaut\.js$/;
/** 26.12.2026 (A5) : les autres (DEPOTS_SPAET), que personne n'appelle avant le premier écran : leur morceau, après ceux de la Lage. */
export const DEPOT_ECHT_SPAET = /\/src\/modules\/(?!(?:kraftstoff|material|verwaltung|unterkunft|fuhrpark|fahrgemeinschaft|koordination|antraege|notation)\/)\w+\/repository\.echt\.gebaut\.js$/;
export const FRAGE_WURZEL = "/src/modules/assistent/components/AssistentFrage.jsx";
/** 26.12.2026 (K7) : le catalogue des questions, demandé dès que Wily s'ouvre (useFragen.js). Rangé avec les écrans tardifs qui importent l'assistant, il faisait descendre geteilt-spaet, geteilt-mz,
 *  geteilt-app-spaet, geteilt-beginn et geteilt-buero (≈ 4 Mo gz) sur le téléphone d'un salarié qui ouvre « Frag Wily ». Son morceau, fermé, vient après l'assistant. */
export const FRAGEN_WURZEL = "/src/lib/assistent/wissen/fragen/index.js";
/** 26.12.2026 (A5) : le petit morceau qui répond avant le cerveau (josan:sofort_1226). Avant lui, fermé : ce qu'il partage avec l'assistant est ici, l'assistant l'importe. */
export const SOFORT_WURZEL = "/src/modules/wilyPlattform1224/sofortStueck1226.js";
/** Ce que Wily lit de lui-même à l'ouverture et à la première question, chez tout le monde : ses sources, et les étapes de la personne (quellen-zwilling.js) ; seules, elles tiraient geteilt-spaet et geteilt-mz. */
export const FRAGEN_LESER = ["/src/modules/assistent/wissen/fragen-quellen/index.js", "/src/modules/tagesbericht/repository.js",
  // 26.12.2026 (A5) : de même au bureau, à l'instant où le champ paraît (useWissenQuellen, trainiertLaden) : 60 Ko lus, 4 Mo gz chargés, et le catalogue arrivait derrière eux (400 kbit/s : réponse 71 s après le champ).
  "/src/modules/zwillingRegler/laden.js", "/src/modules/zwillingRegler/etape7/stand.js", "/src/modules/zwillingRegler/etape6/kontrolle.js", "/src/modules/zwillingRegler/quelle/sollGemeinsam1222.js", "/src/lib/assistent/trainiert/leser1225.js"];
/** 26.12.2026 (A5) : un écran chargé à la demande, hors de l'assistant, qui ne lit que quelques petites pièces de sa fermeture (moins de LESEN_HOECHSTENS octets de source) : ces pièces vont dans geteilt-lesen,
 *  sinon l'écran fait descendre l'assistant entier (Lohn : 27 Ko lus, 2,1 Mo gz chargés). */
export const LESEN_HOECHSTENS = 100 * 1024, NUR_ASSISTENT = /\/src\/(modules\/(assistent|wily\w*)|lib\/(assistent|ki|stimme))\//;
/** 25.12.2026 (K7) : demandé par import() pendant le démarrage même (data/repositories/planung.js) ; rangé plus loin, ses 29 Ko tiraient geteilt-gemein (1 Mo) avant la première page du Mitarbeiter. */
export const SOFORT = ["/src/lib/arbzgSchreiben.js",
  // le même jour : l'heure écrite « 07:00 – 16:00 » (1 Ko, aucun import), que l'écran des Leistungsnachweise du Sakra partage avec le bureau ; pour elle seule il tirait geteilt-buero (0,4 Mo gz), réserve hors ligne comprise.
  "/src/lib/uhrzeitAnzeige.js",
  // 26.12.2026 (A5) : la clé de la liste des documents, demandée par import() dès que le noyau tourne (modules/abschluss/lnDokumente1213.js) ; pour ce petit fichier le téléphone chargeait geteilt-gemein entier (409 Ko gz).
  "/src/lib/dokument/listenLeser.js"];
/** « Start » de Wily, première page du bureau (24.12.2026, josan:wily_startseite_1224) : le cadre de la plateforme et le catalogue des questions posé dessous tiraient geteilt-spaet
 *  (5,2 Mo) et geteilt-mz entiers pour ≈ 50 petits fichiers partagés avec l'onglet « Smart » et le Planspiel (0,1 Mo). Ils ont leur morceau, fermé sur ses dépendances statiques (toutes
 *  déjà rangées avant lui), hors du boot : seule la vue « assistent » le demande. Banc : src/modules/wilyPlattform1224/__tests__/paket-1224.test.js */
export const WILY_WURZELN = ["/src/modules/wilyPlattform1224/Plattform.jsx", "/src/modules/smart/components/KatalogSchirm.jsx"];
/** h97b (23.12.2026, limite MAX_ASSETS 400 atteinte : 417) : les Teile et Bauer du Planspiel ne sont demandés que TOUS ENSEMBLE (planspielFassung/direkt/lauf.js,
 *  alleTeile). Un fichier chacun, c'était 80 demandes pour une seule lecture : ils vont dans UN morceau, `stadt-teile`. Un Teil qu'un autre écran charge aussi
 *  garde le sien, sinon cet écran tirerait toute la ville. Rien au démarrage. Banc : src/__tests__/k4-chunk-plan.test.js */
export const STADT_TEILE = /\/src\/modules\/planspielFassung\/direkt\/(teile|bauer)\/[^/]+\.js$/;
export const STADT_LADER = "/src/modules/planspielFassung/direkt/lauf.js";
export const stadtTeile = (ids, info) => new Set(ids.filter((id) => STADT_TEILE.test(norm(id)) && ((info(id) || {}).dynamicImporters || []).every((d) => norm(d).endsWith(STADT_LADER))));
/** Stil-Tokens : von `main.jsx` UND `styles.js` gebraucht — im stabilen Chunk, damit `stil` nicht `index` importiert. */
export const STIL_TOKENS = /\/src\/styles\/tokens\.js$/;
export const STIL = /\/src\/(styles\.js|styles\/tablet\.js)$/;
/** FIX-VITESSE 1216 : les bibliothèques d export (Excel, PDF) qui ne servent qu à la demande. */
export const VENDOR_EXPORT = /node_modules\/(xlsx|pdf-lib|@pdf-lib\/[^/]+|pako)\//;
/** C3 (17.12) : sous AN, les modules à la demande qui n'existent que pour ces bibliothèques rejoignent vendor-export (leur morceau propre disparaît : pas d'asset de plus). */
export const VENDOR_EXPORT_MIT = ["/src/lib/excel.js", "/src/lib/dokument/original/index.js", "/src/lib/dokument/original/checkliste.js", "/src/lib/dokument/original/kontrolle.js", "/src/lib/dokument/original/lnw.js", "/src/lib/dokument/original/werkzeug.js", "/src/lib/dokument/original/laden.js"];
/** FIX-VITESSE 1216 : sous AN, l'import « xlsx » de registerV5.js (démarrage) va vers les adresses de cellules recopiées. */
export const VENDOR_EXPORT_UMLEITUNG = { von: "/src/modules/ln/registerV5.js", nach: "/src/lib/xlsxZellen.js" };
const NM = /node_modules|^\0@oxc-project\+runtime@/;   // HF-IOS 30.11 : les aides de compilation (build.target safari14) comptent comme node_modules — aucun morceau de plus
const SRC = /\/src\//;
const norm = (id) => String(id).split("\\").join("/");

/** Statische Hülle (importedIds) von `wurzel` in `menge` ; `info(id)` liefert { importedIds }. */
export function huelleVon(wurzel, info, menge = new Set()) {
  const offen = [wurzel];
  while (offen.length) {
    const id = offen.pop();
    if (menge.has(id)) continue;
    menge.add(id);
    for (const x of (info(id) && info(id).importedIds) || []) offen.push(x);
  }
  return menge;
}

/** Rein : aus dem Modulgraphen START und HÜLLE berechnen. `ids` = alle Modul-IDs, `info(id)` = { isEntry, importedIds, dynamicallyImportedIds }. */
export function bootPlan(ids, info, startDazu = START_DAZU, huelleDazu = HUELLE_DAZU, maDazu = MA_DAZU, maEigen = MA_EIGEN, mzWurzeln = [], maSpaet = []) {
  const start = new Set();
  for (const id of ids) if (info(id) && info(id).isEntry) huelleVon(id, info, start);
  for (const s of startDazu) for (const id of ids) if (norm(id).endsWith(s)) huelleVon(id, info, start);
  // Z4 (23.12.2026) : sous perf:ma_leicht_1223 seulement (le module du bureau existe) — ce que START charge plus tard, à la demande, sort de la Hülle.
  const leicht = [...ids].some((id) => norm(id).endsWith(BUERO_TEILE)), am = (liste) => (id) => liste.some((e) => norm(id).endsWith(e)), spaet = am([...BUERO_WURZELN, ...BUERO_SPAET, APP_MA, BLAETTER_BEIDE, MA_NACH, ...LAUF_WURZELN, FRAGE_WURZEL]);
  const huelle = new Set(start);
  for (const id of start) for (const d of (info(id) && info(id).dynamicallyImportedIds) || []) if (!leicht || !spaet(d)) huelleVon(d, info, huelle);   // Z4 (23.12) : le bureau a son morceau
  for (const h of huelleDazu) for (const id of ids) if (norm(id).endsWith(h)) huelleVon(id, info, huelle);
  // geteilt-ma (PR-ma-l-04) : hors Hülle, src seulement, un module de la Hülle statique d'un écran MA qui est partagé
  // — par ≥ 2 écrans MA, importé aussi hors de ces écrans, ou chargé aussi par import() —, plus les écrans de MA_EIGEN eux-mêmes. Le compte
  // est fait ici (pas de minShareCount) pour que MA_EIGEN tienne dans le MÊME morceau.
  const zahl = new Map(); const ma = new Set(); const wurzeln = new Set();
  for (const m of [...maDazu, ...maEigen]) for (const id of ids) if (norm(id).endsWith(m)) {
    wurzeln.add(id); for (const x of huelleVon(id, info)) { ma.add(x); zahl.set(x, (zahl.get(x) || 0) + 1); }
  }
  // START-APP-TEILE (24.12.2026) : la partie Mitarbeiter d'App.jsx et ce qu'elle seule tire du démarrage, fermé. Vide sous AUS.
  const maApp = new Set(); if (leicht) for (const w of ids) if (norm(w).endsWith(APP_MA)) for (const x of huelleVon(w, info)) if (!huelle.has(x) && !NM.test(x) && SRC.test(norm(x))) maApp.add(x);
  const eigen = (id) => maEigen.some((e) => norm(id).endsWith(e));
  const maGeteilt = new Set();
  for (const id of ma) {
    if (huelle.has(id) || maApp.has(id) || NM.test(id) || !SRC.test(norm(id))) continue;
    if (eigen(id)) { maGeteilt.add(id); continue; }
    const j = info(id) || {};
    const aussen = (j.importers || []).some((i) => !ma.has(i));
    // un écran MA garde son morceau (le chargement de legacy/App.jsx par import() le vise) sauf s'il est importé ailleurs
    if (wurzeln.has(id) ? aussen : (zahl.get(id) >= 2 || aussen || (j.dynamicImporters || []).length > 0)) maGeteilt.add(id);
  }
  // fermé sur ses dépendances statiques : un module tiré à la fois par geteilt-ma et par un écran retomberait sinon
  // dans geteilt-spaet (2 morceaux), et l'écran le tirerait de nouveau.
  for (const id of [...maGeteilt]) for (const x of huelleVon(id, info)) if (!huelle.has(x) && !maApp.has(x) && !NM.test(x) && SRC.test(norm(x))) maGeteilt.add(x);
  // geteilt-mz (VITESSE 4, AN seulement : mzWurzeln vide sous AUS → ensemble vide, rien ne change)
  const mzGeteilt = new Set(); const maSpaetGeteilt = new Set(); const frei = (x) => !huelle.has(x) && !maApp.has(x) && !maGeteilt.has(x) && !maSpaetGeteilt.has(x) && !NM.test(x) && SRC.test(norm(x));
  const geteiltVon = (liste, ziel) => {
    for (const m of liste) for (const w of ids) if (norm(w).endsWith(m)) for (const x of huelleVon(w, info)) {
      const j = info(x) || {};
      if (!frei(x) || (x === w && !(ziel === maSpaetGeteilt && (j.importers || []).length))) continue;   // la racine garde son morceau ; un écran MA importé aussi ailleurs entre dans le sien
      if ((j.importers || []).length >= 2 || (j.dynamicImporters || []).length > 0) ziel.add(x);
    }
    for (const id of [...ziel]) for (const x of huelleVon(id, info)) if (frei(x)) ziel.add(x);
  };
  geteiltVon(maSpaet, maSpaetGeteilt);
  // Z4 (23.12.2026, même interrupteur) : trois morceaux fermés, chacun sans ce qu'un précédent tient déjà. Sous AUS : vides, aucun fichier.
  const vergeben = new Set(), eigenVon = (wurzeln) => { const s = new Set(); if (leicht) for (const w of ids) if (am(wurzeln)(w)) for (const x of huelleVon(w, info)) if (frei(x) && !vergeben.has(x)) s.add(x); for (const x of s) vergeben.add(x); return s; };
  const depot = new Set(); if (leicht) for (const w of ids) if (DEPOT_ECHT.test(norm(w))) for (const x of huelleVon(w, info)) if (frei(x)) { depot.add(x); vergeben.add(x); }
  const lauf = eigenVon(LAUF_WURZELN), pontZiele = leicht ? ids.filter((id) => PONT_TABELLEN.test(norm(id))).flatMap((id) => (info(id) || {}).dynamicallyImportedIds || []) : [];
  for (const w of pontZiele) for (const x of huelleVon(w, info)) if (frei(x) && !vergeben.has(x)) { lauf.add(x); vergeben.add(x); }
  // 25.12.2026 (K7) : l'assistant (3,6 Mo) vient APRÈS le moteur : ce qu'ils partagent (0,1 Mo) faisait charger l'assistant entier à chaque téléphone, juste après l'ouverture.
  // Et ce qu'il partage (lui, ou le cadre de Wily qui l'importe) avec la Lage et ses écrans tardifs a son morceau (geteilt-daten). Fermé : une intersection de deux fermetures l'est.
  const sofort = eigenVon([SOFORT_WURZEL]);
  const daten = eigenVon(LAGE_DATEN), vonFrage = new Set(); if (leicht) for (const w of ids) if (am([FRAGE_WURZEL, FRAGEN_WURZEL, ...FRAGEN_LESER, ...WILY_WURZELN])(w)) huelleVon(w, info, vonFrage);
  if (leicht) for (const w of ids) if (am([...BEGINN, ...NAH, ...BUERO_SPAET, ...mzWurzeln])(w)) for (const x of huelleVon(w, info)) if (vonFrage.has(x) && !am([FRAGE_WURZEL, FRAGEN_WURZEL, ...WILY_WURZELN])(x) && frei(x) && !vergeben.has(x)) { daten.add(x); vergeben.add(x); }
  const frage = eigenVon([FRAGE_WURZEL]), fragen = eigenVon([FRAGEN_WURZEL, ...FRAGEN_LESER]), lesen = new Set();
  // 26.12.2026 (A5) : ce que ce catalogue partage avec d'autres écrans SANS toucher l'assistant a son morceau (geteilt-lesen). Dans geteilt-fragen, qui importe geteilt-frage, il faisait descendre l'assistant
  // entier (2,1 Mo gz) avec Unterkunft, Kraftstoff, Lohn, Projekte et trente autres : mesuré à 400 kbit/s, bureau 181 → 222 s. Fermé : la fermeture d'une pièce qui n'atteint pas l'assistant ne l'atteint nulle part.
  for (const x of fragen) if (((info(x) || {}).importers || []).some((i) => !fragen.has(i) && !frage.has(i)) || ((info(x) || {}).dynamicImporters || []).some((i) => !fragen.has(i) && !frage.has(i) && !am([FRAGE_WURZEL])(i) && !am([FRAGEN_WURZEL, ...FRAGEN_LESER])(x))) { const h = [...huelleVon(x, info)]; if (!h.some((y) => frage.has(y))) for (const y of h) if (fragen.has(y)) lesen.add(y); }
  if (leicht) for (const w of ids) {
    const j = info(w) || {}; if (!(j.dynamicImporters || []).length || NUR_ASSISTENT.test(norm(w))) continue;
    const h = [...huelleVon(w, info)], teil = h.filter((x) => frage.has(x) || fragen.has(x));
    if (teil.length && !h.some((x) => am([FRAGE_WURZEL])(x)) && teil.reduce((n, x) => n + String((info(x) || {}).code || "").length, 0) < LESEN_HOECHSTENS) for (const x of teil) lesen.add(x);
  }
  for (const x of lesen) { fragen.delete(x); frage.delete(x); }
  const buero = eigenVon(BUERO_WURZELN), wily = eigenVon(WILY_WURZELN);   // l'ordre compte : le téléphone du Mitarbeiter prend l'assistant et le moteur après « Heute », sans tirer le bureau
  // Ce que la Lage lit juste après son ouverture (BEGINN) : à part, il ne tire ni le Planspiel ni les grands écrans. Puis ces grands écrans.
  const beginn = eigenVon(BEGINN); for (const x of eigenVon(NAH)) if (am(NAH)(x)) vergeben.delete(x); else beginn.add(x);
  const blaetter = eigenVon([BLAETTER_BEIDE]), bueroSpaet = eigenVon(BUERO_SPAET);
  geteiltVon(mzWurzeln, mzGeteilt); for (const x of vergeben) mzGeteilt.delete(x);
  // 24.12.2026 (START-ERSTES-LADEN) : le bureau n'attend plus l'assistant, le moteur des Abläufe et les écrans du Mitarbeiter entiers (5,3 Mo de source) pour
  // les 0,6 Mo qu'il partage avec eux. Fermé : la Hülle du bureau l'est, et tout ce qu'elle a hors de ces morceaux est dans `geteilt` ou dans `geteilt-buero`.
  // En deux, pour que « Heute » n'attende pas ce qui vient de l'assistant et du moteur. 25.12.2026 : le premier ne prend que ce que la partie Mitarbeiter d'App.jsx importe elle-même ;
  // ce que ses écrans TARDIFS partagent avec le bureau (paie, statistique, tutoriel : 0,5 Mo jamais lus au premier écran) passe dans le second.
  // 26.12.2026 (A5) — MA_NACH : la seconde vague du téléphone. Ce qu'elle partage avec le bureau, ses dépôts ou la Lage a son morceau, que le bureau charge d'office ; le reste est à elle. Fermé : une intersection de deux fermetures l'est.
  const nachH = new Set(); if (leicht) for (const w of ids) if (am([MA_NACH])(w)) for (const x of huelleVon(w, info)) if (!huelle.has(x) && !maApp.has(x) && !NM.test(x) && SRC.test(norm(x))) nachH.add(x);
  const gemeinNach = new Set(); if (nachH.size) for (const w of ids) if (am([...BUERO_WURZELN, ...LAGE_SOFORT])(w) || DEPOT_ECHT.test(norm(w)) || DEPOT_ECHT_SPAET.test(norm(w))) for (const x of huelleVon(w, info)) if (nachH.has(x)) gemeinNach.add(x);
  const gemein = new Set(), gemeinMa = new Set(); if (leicht) for (const w of ids) if (am(SOFORT)(w)) for (const x of huelleVon(w, info)) if (!huelle.has(x) && !NM.test(x) && SRC.test(norm(x))) gemeinMa.add(x); if (leicht) for (const w of ids) if (am(BUERO_WURZELN)(w)) for (const x of huelleVon(w, info)) { if (maApp.has(x)) gemeinMa.add(x); else if (gemeinMa.has(x) || gemeinNach.has(x)) continue; else if (maGeteilt.has(x) || maSpaetGeteilt.has(x) || daten.has(x) || frage.has(x) || fragen.has(x) || lesen.has(x) || lauf.has(x) || depot.has(x)) gemein.add(x); }
  const depotMa = new Set(); for (const w of ids) if (leicht && DEPOT_ECHT.test(norm(w))) for (const x of huelleVon(w, info)) { if (maApp.has(x)) gemeinMa.add(x); else if (!gemeinMa.has(x) && !gemein.has(x) && !gemeinNach.has(x) && (maGeteilt.has(x) || maSpaetGeteilt.has(x))) depotMa.add(x); }   // le dépôt ne tire ni l'app du téléphone ni ses écrans, et le bureau n'attend rien d'eux : un morceau à part
  if (leicht) for (const w of ids) if (DEPOT_ECHT_SPAET.test(norm(w))) for (const x of huelleVon(w, info)) if (buero.has(x) && !gemeinMa.has(x) && !maApp.has(x) && !gemeinNach.has(x)) gemein.add(x);   // les dépôts tardifs aussi : le téléphone les a, il ne doit pas tirer le bureau
  // 25.12.2026 : les feuilles que le Mitarbeiter ouvre aussi (BLAETTER_BEIDE) tiraient geteilt-buero entier (1,9 Mo) pour ce qu'elles partagent avec lui. Fermé : les imports d'un module commun aux deux le sont aussi.
  if (leicht) for (const w of ids) if (am([BLAETTER_BEIDE])(w)) for (const x of huelleVon(w, info)) if ((buero.has(x) || beginn.has(x)) && !gemeinNach.has(x) && !nachH.has(x)) gemein.add(x);   // beginn : la Hülle des NAH y met aussi des pièces que ces feuilles partagent
  const heute = new Set(); if (leicht) for (const w of ids) if (am([HEUTE_WURZEL])(w)) for (const x of huelleVon(w, info)) if ((huelle.has(x) || x === w) && !start.has(x) && !NM.test(x) && SRC.test(norm(x))) heute.add(x);   // fermé : tout ce qu'il importe est ici ou dans START
  const kleinBuero = new Set(leicht ? ids.filter((id) => FAUL_KLEIN.some((k) => norm(id).endsWith(k)) && [...huelleVon(id, info)].some((x) => x !== id && (bueroSpaet.has(x) || ((beginn.has(x) || buero.has(x)) && !gemein.has(x) && !gemeinMa.has(x))))) : []);
  // 25.12.2026 (K7) : parmi les écrans tardifs, ceux qui importent l'assistant (ou le cadre de Wily, qui l'importe) ont leur morceau ; sinon geteilt-spaet, que la Lage lit, le tirait. Aucun autre n'importe l'un d'eux (il l'importerait aussi).
  const spaetFrage = new Set(); if (leicht) { const zieht = new Set([...frage, ...fragen, ...wily]), hoch = [...zieht]; while (hoch.length) for (const i of (info(hoch.pop()) || {}).importers || []) if (!zieht.has(i) && !spaetFrage.has(i)) { spaetFrage.add(i); hoch.push(i); } }
  // START-KERN (24.12.2026, scripts/lib/start-kern.mjs) : une part du noyau lue par UNE seule entrée n'est « partagée » pour personne ; sans ce morceau, l'écran tardif qui tient sa façade l'emportait, et l'entrée tirait tout l'écran.
  const rand = new Set(); for (const id of huelle) if (/\.teil-h\.gebaut\.jsx$/.test(norm(id)) && ((info(id) || {}).importers || []).some((i) => !huelle.has(i))) rand.add(id);
  // 26.12.2026 (A5) : LAGE_SOFORT, sans ce que le bureau a déjà. Ces modules restent aussi dans leur ensemble d'origine ; c'est l'ordre des groupes qui tranche (lage avant app-ma, ma, moteur, données).
  const lageMa = new Set(), lageLauf = new Set(), lage = new Set(), schonDa = (x) => huelle.has(x) || gemeinNach.has(x) || gemein.has(x) || gemeinMa.has(x) || depot.has(x) || depotMa.has(x) || buero.has(x) || NM.test(x) || !SRC.test(norm(x));
  if (leicht) for (const w of ids) if (am(LAGE_SOFORT)(w)) for (const x of huelleVon(w, info)) if (!schonDa(x)) { if (maApp.has(x)) { gemeinMa.add(x); continue; }   // l'app du téléphone les a déjà : morceau commun ; dans geteilt-lage-ma, elle attendrait aussi geteilt-depot-ma (123 Ko)
    const ziel = maGeteilt.has(x) || maSpaetGeteilt.has(x) ? lageMa : lauf.has(x) ? lageLauf : daten.has(x) ? lage : null; if (ziel) ziel.add(x); }   // le reste (quelques Ko, au bureau seul) garde son fichier : dans geteilt-lage, il ferait descendre le bureau au téléphone
  const depotSpaet = new Set(); if (leicht) for (const w of ids) if (DEPOT_ECHT_SPAET.test(norm(w))) for (const x of huelleVon(w, info)) { if (maApp.has(x)) gemeinMa.add(x); else if (!schonDa(x) && !lageMa.has(x) && !lageLauf.has(x) && !lage.has(x)) depotSpaet.add(x); }
  const schirm = SCHIRME.map(() => new Set()), schirmApp = new Set(), schirmMa = new Set(), schirmMaZwei = new Set(), schirmViele = new Set(), schirmLauf = new Set(), schirmFrage = new Set(), schirmZahl = new Map();
  if (leicht) { const h = SCHIRME.map((s) => new Set(ids.filter(am([s])).flatMap((w) => [...huelleVon(w, info)]).filter((x) => !schonDa(x) && !lageMa.has(x) && !lageLauf.has(x) && !lage.has(x) && !depotSpaet.has(x))));
    const blattH = new Set(ids.filter(am([BLAETTER_BEIDE])).flatMap((w) => [...huelleVon(w, info)]));   // la cloche, la recherche : le téléphone les ouvre, elles ne doivent pas tirer les écrans du bureau
    for (const s of h) for (const x of s) schirmZahl.set(x, (schirmZahl.get(x) || 0) + 1);
    // Ce que le téléphone lit aussi : partagé par beaucoup, par quelques-uns ; demandé par un seul écran, la part du moteur a son morceau (le moteur entier pèse 0,4 Mo gz), le reste garde le sien (geteilt-ma, -ma-spaet)
    // Ce que l'assistant et son catalogue lisent aussi n'entre dans aucun morceau du bureau : « Frag Wily » d'un salarié tirait sinon geteilt-buero et neuf écrans (≈ 1,4 Mo gz) pour une cinquantaine de petits modules
    const frageH = new Set(ids.filter(am([FRAGE_WURZEL, FRAGEN_WURZEL, ...FRAGEN_LESER])).flatMap((w) => [...huelleVon(w, info)]));
    h.forEach((s, i) => { for (const x of s) { const n = schirmZahl.get(x);
      if (nachH.has(x)) continue; if (maApp.has(x)) schirmApp.add(x); else if (blattH.has(x)) (n >= SCHIRM_VIELE ? schirmMa : schirmMaZwei).add(x); else if (frageH.has(x) && !maGeteilt.has(x) && !maSpaetGeteilt.has(x) && !lauf.has(x)) (n > 1 ? schirmMaZwei : schirmFrage).add(x); else if (!maGeteilt.has(x) && !maSpaetGeteilt.has(x) && !lauf.has(x)) (n > 1 ? schirmViele : schirm[i]).add(x);
      else if (n > 1) (n >= SCHIRM_VIELE ? schirmMa : schirmMaZwei).add(x); else if (lauf.has(x)) schirmLauf.add(x); } }); }
  return { start, huelle, nachH, gemeinNach, depotSpaet, schirm, schirmApp, schirmMa, schirmMaZwei, schirmViele, schirmLauf, schirmFrage, lageMa, lageLauf, lage, ma, maApp, rand, maGeteilt, maSpaetGeteilt, mzGeteilt, heute, depot, depotMa, frage, fragen, lesen, sofort, daten, buero, lauf, wily, gemein, gemeinMa, beginn, blaetter, bueroSpaet, kleinBuero, spaetFrage, josan: leicht ? new Set() : josanEigen(ids, info) };   // S1-FRAGEN : sous ma_leicht l'assistant a déjà son morceau (geteilt-frage), avec ce que `geteilt-josan` tiendrait
}

/** Plugin + Gruppen, die denselben Plan teilen. Ohne Graph (z. B. in einer Bank, die nur die Config liest) bleiben die Mengen leer. */
export function chunkPlan({ startDazu = START_DAZU, huelleDazu = HUELLE_DAZU, maDazu = MA_DAZU, maEigen = MA_EIGEN } = {}) {
  let plan = { start: new Set(), huelle: new Set(), nachH: new Set(), gemeinNach: new Set(), depotSpaet: new Set(), schirm: SCHIRME.map(() => new Set()), schirmApp: new Set(), schirmMa: new Set(), schirmMaZwei: new Set(), schirmViele: new Set(), schirmLauf: new Set(), schirmFrage: new Set(), lageMa: new Set(), lageLauf: new Set(), lage: new Set(), ma: new Set(), maApp: new Set(), maGeteilt: new Set(), maSpaetGeteilt: new Set(), mzGeteilt: new Set(), heute: new Set(), depot: new Set(), depotMa: new Set(), frage: new Set(), fragen: new Set(), lesen: new Set(), sofort: new Set(), daten: new Set(), buero: new Set(), lauf: new Set(), wily: new Set(), gemein: new Set(), rand: new Set(), gemeinMa: new Set(), beginn: new Set(), blaetter: new Set(), bueroSpaet: new Set(), kleinBuero: new Set(), spaetFrage: new Set(), josan: new Set() };
  const exportAn = typeof process !== "undefined" && !!process.env && process.env.VITE_PERF_VENDOR_EXPORT_1216 === "an";
  const leichtAn = typeof process !== "undefined" && !!process.env && process.env.VITE_PERF_MA_LEICHT_1223 === "an";   // Z4 : scripts/lib/ma-leicht.mjs, AUS par défaut
  const mzAn = typeof process !== "undefined" && !!process.env && process.env.VITE_PERF_MZ_SCHNELL_1218 === "an";   // VITESSE 4 · V2-MZ : interrupteur de BUILD, AUS par défaut (« an » seul)
  const plugin = {
    name: "k4-chunk-plan",
    apply: "build",
    buildStart() { plan = { start: new Set(), huelle: new Set(), nachH: new Set(), gemeinNach: new Set(), depotSpaet: new Set(), schirm: SCHIRME.map(() => new Set()), schirmApp: new Set(), schirmMa: new Set(), schirmMaZwei: new Set(), schirmViele: new Set(), schirmLauf: new Set(), schirmFrage: new Set(), lageMa: new Set(), lageLauf: new Set(), lage: new Set(), ma: new Set(), maApp: new Set(), maGeteilt: new Set(), maSpaetGeteilt: new Set(), mzGeteilt: new Set(), heute: new Set(), depot: new Set(), depotMa: new Set(), frage: new Set(), fragen: new Set(), lesen: new Set(), sofort: new Set(), daten: new Set(), buero: new Set(), lauf: new Set(), wily: new Set(), gemein: new Set(), rand: new Set(), gemeinMa: new Set(), beginn: new Set(), blaetter: new Set(), bueroSpaet: new Set(), kleinBuero: new Set(), spaetFrage: new Set(), josan: new Set() }; },
    buildEnd() {
      const ids = [...this.getModuleIds()];
      plan = bootPlan(ids, (id) => this.getModuleInfo(id), startDazu, huelleDazu, maDazu, maEigen, mzAn ? MZ_WURZELN : [], MA_SPAET); plan.stadt = stadtTeile(ids, (id) => this.getModuleInfo(id));
    },
  };
  // FIX-VITESSE 1216 (audit 3 C1 ①, point 3) — interrupteur de BUILD `perf:vendor_export_1216`, AUS par défaut :
  // VITE_PERF_VENDOR_EXPORT_1216=an au build (« an » seul ; build-schalter.json ou l'environnement). Sous AN, xlsx et
  // pdf-lib (+ @pdf-lib/*, pako) quittent `vendor`, que App importe au démarrage, pour un morceau `vendor-export` que
  // seuls leurs import() (lib/excel.js, lib/dokument/original/*, projektierung, dateiDrehen, belegZuschnitt) chargent ;
  // registerV5.js (démarrage) prend ses deux adresses de cellules dans lib/xlsxZellen.js (resolveId plus haut). AUS : la liste d'avant, le même découpage, octet pour octet. Lu ICI (pas au chargement
  // du module) : build-schalter.json est posé par vite.config.js avant chunkPlan(). Fiche : docs/schalter/perf-vendor-export-1216.md
  const gruppen = [
    ...(exportAn ? [{ name: "vendor-export", test: VENDOR_EXPORT, priority: 21 }] : []),
    { name: "vendor-start", test: (id) => plan.start.has(id) && (NM.test(id) || STIL_TOKENS.test(norm(id))), priority: 40 },
    { name: "stil", test: (id) => STIL.test(norm(id)), priority: 35 },
    { name: "start", test: (id) => plan.start.has(id), priority: 30 },
    { name: "vendor", test: NM, priority: 20, minShareCount: 2 },
    // rolldown nimmt mit einem Modul seine Abhängigkeiten in die Gruppe (includeDependenciesRecursively) :
    // läge geteilt-spaet VOR geteilt, zöge es Boot-Module mit, und der Boot lüde es (gemessen 30.10. : 775 KB gz).
    // Darum greift `geteilt` (nur die Hülle, deren Abhängigkeiten wieder in der Hülle liegen) ZUERST.
    ...(leichtAn ? [{ name: "geteilt-heute", test: (id) => plan.heute.has(id), priority: 15.5 }] : []),   // Z4 (perf:ma_leicht_1223), AN seulement : AVANT geteilt, qui l'importe
    { name: "geteilt", test: (id) => SRC.test(norm(id)) && plan.huelle.has(id) && !plan.josan.has(id), priority: 15, minShareCount: 2 },
    ...(leichtAn ? [{ name: "geteilt-rand", test: (id) => plan.rand.has(id), priority: 14.5 }] : []),   // START-KERN : ce que `geteilt` n'a pas pris
    { name: "geteilt-josan", test: (id) => plan.josan.has(id), priority: 14, minShareCount: 2 },   // S1-FRAGEN : APRÈS geteilt, qui a déjà pris leurs dépendances communes
    { name: "geteilt-faden", test: (id) => WILY_FADEN.some((k) => norm(id).split("?")[0].endsWith(k)), priority: 13 },   // 24.12.2026 : feuilles et marques communes de Wily (WILY_FADEN), AVANT geteilt-spaet
    // PR-ma-l-04 : même raison d'ordre — la Hülle des écrans MA est fermée (ses dépendances y sont toutes) ; elle
    // passe AVANT geteilt-spaet, sinon geteilt-spaet la prendrait avec lui.
    ...(leichtAn ? [{ name: "geteilt-gemein-ma", test: (id) => plan.gemeinMa.has(id), priority: 12.7 }, { name: "geteilt-gemein-nach", test: (id) => plan.gemeinNach.has(id), priority: 12.65 }, { name: "geteilt-gemein", test: (id) => plan.gemein.has(id), priority: 12.6 }, { name: "geteilt-buero", test: (id) => plan.buero.has(id), priority: 12.55 }, { name: "geteilt-depot-ma", test: (id) => plan.depotMa.has(id), priority: 12.5 }, { name: "geteilt-depot", test: (id) => plan.depot.has(id), priority: 12.4 },
      // 26.12.2026 (A5) : gemein, buero et les dépôts n'importent rien de maApp (ce qu'ils en lisent est dans gemein-ma) : ils passent avant, puis la Lage, puis app-ma
      { name: "geteilt-lage-ma", test: (id) => plan.lageMa.has(id), priority: 12.3 }, { name: "geteilt-lage-lauf", test: (id) => plan.lageLauf.has(id), priority: 12.2 }, { name: "geteilt-lage", test: (id) => plan.lage.has(id), priority: 12.1 }, { name: "geteilt-depot-spaet", test: (id) => plan.depotSpaet.has(id), priority: 12.08 }, { name: "geteilt-schirm-app", test: (id) => plan.schirmApp.has(id), priority: 12.07 }, { name: "geteilt-app-ma", test: (id) => plan.maApp.has(id), priority: 12.05 }, { name: "geteilt-ma-nach", test: (id) => plan.nachH.has(id), priority: 12.04 },
      { name: "geteilt-schirm-ma", test: (id) => plan.schirmMa.has(id), priority: 12.03 }, { name: "geteilt-schirm-ma-zwei", test: (id) => plan.schirmMaZwei.has(id), priority: 12.03 }, { name: "geteilt-schirme", test: (id) => plan.schirmViele.has(id), priority: 12.03 }, { name: "geteilt-schirm-lauf", test: (id) => plan.schirmLauf.has(id), priority: 12.03 }, { name: "geteilt-schirm-frage", test: (id) => plan.schirmFrage.has(id), priority: 12.03 }] : []),   // START-ERSTES-LADEN : AVANT ceux qui les importent
    { name: "geteilt-ma", test: (id) => plan.maGeteilt.has(id), priority: 12 },
    { name: "geteilt-ma-spaet", test: (id) => plan.maSpaetGeteilt.has(id), priority: 11.5 },
    // L'ordre de CETTE liste compte aussi (rolldown ne garde que la partie entière de `priority`, mesuré le 25.12.2026) : le même que dans bootPlan, moteur, données, assistant.
    ...(leichtAn ? [{ name: "geteilt-lauf", test: (id) => plan.lauf.has(id), priority: 11.45 }, ...SCHIRME.map((s, i) => ({ name: `schirm-${s.split("/")[3]}`, test: (id) => plan.schirm[i].has(id), priority: 11.44 })), { name: "geteilt-sofort", test: (id) => plan.sofort.has(id), priority: 11.42 }, { name: "geteilt-daten", test: (id) => plan.daten.has(id), priority: 11.4 }, { name: "geteilt-lesen", test: (id) => plan.lesen.has(id), priority: 11.35 }, { name: "geteilt-frage", test: (id) => plan.frage.has(id), priority: 11.3 }, { name: "geteilt-fragen", test: (id) => plan.fragen.has(id), priority: 11.2 }, { name: "geteilt-wily", test: (id) => plan.wily.has(id), priority: 11.09 },
      { name: "geteilt-beginn", test: (id) => plan.beginn.has(id), priority: 11.08 }, { name: "geteilt-blaetter", test: (id) => plan.blaetter.has(id), priority: 11.07 }, { name: "geteilt-app-spaet", test: (id) => plan.bueroSpaet.has(id), priority: 11.05 }] : []),   // START-ERSTES-LADEN, START-APP-TEILE : AVANT geteilt-mz et geteilt-spaet, qui les importent   // Z4 (23.12, perf:ma_leicht_1223), AN seulement
    ...(mzAn ? [{ name: "geteilt-mz", test: (id) => plan.mzGeteilt.has(id), priority: 11 }] : []),   // VITESSE 4 · V2-MZ (AN seulement) : AVANT geteilt-spaet, même raison d'ordre que geteilt-ma
    { name: "faul-ville", test: (id) => VILLE_KLEIN.some((k) => norm(id).endsWith(k)), priority: 10.5 },
    { name: "geteilt-spaet", test: (id) => SRC.test(norm(id)) && !NM.test(id) && !plan.spaetFrage.has(id), priority: 10, minShareCount: 2 },
    ...(leichtAn ? [{ name: "geteilt-spaet-frage", test: (id) => SRC.test(norm(id)) && plan.spaetFrage.has(id), priority: 9.5, minShareCount: 2 }] : []),   // APRÈS geteilt-spaet, qui a déjà pris leurs dépendances communes
    { name: "stadt-teile", test: (id) => !!plan.stadt && plan.stadt.has(id), priority: 6 },   // h97b : après geteilt-spaet, il ne prend que les restes
    { name: "faul-loesen", test: (id) => /\/src\/lib\/zwilling\/loesen\/u-[a-z-]+-tueren\.js$/.test(norm(id).split("?")[0]), priority: 5.5 },   // 25.12.2026 : les portes des boutons du Zwilling ; ausfuehren.js les charge toujours toutes ensemble, au premier appui : un fichier au lieu d'un par domaine
    { name: "demodata", test: (id) => /\/src\/lib\/demo\/[^/]+\.demodata\.js$/.test(norm(id)), priority: 5 },   // CHUNK-PLAN 39 (M2.chef-serveur-2, jeton M4 …rgkb) : les semis de démo en UN fichier (14 → 1), APRÈS geteilt-spaet : il ne prend que les restes
    ...(leichtAn ? [{ name: "faul-klein-buero", test: (id) => plan.kleinBuero.has(id), priority: 4.5 }] : []),   // 25.12.2026 : les petits du bureau à part ; ensemble, le salarié qui ouvrait l'un des siens chargeait geteilt-app-spaet et geteilt-beginn (4,5 Mo)
    { name: "faul-klein", test: (id) => FAUL_KLEIN.some((k) => norm(id).endsWith(k)), priority: 4 },   // Q11 (13.12) : 13 petits morceaux à la demande en un fichier (13 → 1), APRÈS demodata : il ne prend que les restes
    ...(exportAn ? [{ name: "vendor-export", test: (id) => VENDOR_EXPORT_MIT.some((k) => norm(id).endsWith(k)), priority: 3 }] : []),   // C3 (17.12) : AN, les modules à la demande des seules bibliothèques d'export, EN DERNIER (ils ne prennent que les restes) : leur morceau propre disparaît
  ];
  // FIX-VITESSE 1216 (AN seulement) : registerV5.js, du démarrage, ne prend de xlsx que deux adresses de cellules.
  // Un 2e plugin, `enforce: "pre"` (sinon la résolution node de Vite passe avant) ; AUS : le plugin seul, comme avant.
  const umleitung = { name: "fix-vitesse-1216-xlsx-zellen", apply: "build", enforce: "pre",
    resolveId(source, importer) {
      if (source === "xlsx" && importer && norm(importer).replace(/\.teil-[hgmbr]\.gebaut\.jsx$/, ".js").endsWith(VENDOR_EXPORT_UMLEITUNG.von)) return this.resolve("." + VENDOR_EXPORT_UMLEITUNG.nach, process.cwd() + "/index.html", { skipSelf: true });
      return null;
    } };
  return { plugin: exportAn ? [plugin, umleitung] : plugin, gruppen, plan: () => plan };
}

/** Die Grenze des Service Workers (`public/sw.js`, MAX_ASSETS) aus seinem Text. */
export function maxAssetsAus(swText) {
  const m = /const MAX_ASSETS = (\d+);/.exec(String(swText));
  return m ? Number(m[1]) : null;
}

/** Plugin : der Build bricht ab, wenn er mehr Dateien unter assets/ legt, als der SW-Cache hält. */
/** Pur : les fichiers d'un bundle qui comptent pour le cache du Service Worker.
 *  C2 · 14.11.2026 (PERF, train 41, repris de A.l-perf @3fadf21efd) — une sourcemap
 *  (`*.map`) n'est JAMAIS demandée par le navigateur : elle n'entre pas dans le
 *  cache du SW et ne peut donc pas refroidir un démarrage chaud. Les builds de prod
 *  n'en émettent aucune ; une course de MESURE avec `--sourcemap` en émet une par
 *  chunk, et la borne se déclenchait alors sur des fichiers que personne ne sert —
 *  elle arrêtait le build au moment précis où l'on voulait mesurer.
 *  La borne elle-même n'est PAS montée : elle reste MAX_ASSETS de public/sw.js.
 *  Banc : src/__tests__/perf-c2-1114/c2-asset-grenze-ohne-karten.test.js */
export const gezaehlteAssets = (bundle) => Object.keys(bundle || {}).filter((f) => f.startsWith("assets/") && !f.endsWith(".map"));

export function assetGrenze(maxAssets) {
  return {
    name: "k4-asset-grenze",
    apply: "build",
    generateBundle(_o, bundle) {
      const n = gezaehlteAssets(bundle).length;
      if (maxAssets != null && n > maxAssets) this.error(`assets/ hat ${n} Dateien > MAX_ASSETS ${maxAssets} (public/sw.js) : warme Starts würden kalt.`);
    },
  };
}
