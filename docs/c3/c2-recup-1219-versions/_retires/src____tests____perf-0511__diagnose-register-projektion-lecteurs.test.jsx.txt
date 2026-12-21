// ============================================================
//  PERF 05.11.2026 · DIAGNOSE — CE QUE L'APP LIT DES DEUX REGISTRES
//  SURVIT À LA PROJECTION DU BUILD (scripts/lib/register-projektion.mjs).
//
//  La projection retire, par LISTE NOIRE, des champs que l'app « ne lit
//  jamais ». Ce banc le vérifie du côté des lecteurs, de deux façons qui se
//  complètent. Le registre « servi » est ce que le plugin rend pour le
//  TEXTE de chaque fichier (son transform), relu en JSON. Il ne promet que
//  ce que ses tests vérifient, tel que ① et ② le disent plus bas. Ce qu'il
//  ne voit pas, et qu'on sait, est nommé dans « NON COUVERT, À DESSEIN » :
//  une liste des évasions CONNUES, qui ne prouve pas qu'il n'y en a pas
//  d'autres.
//
//  ① CE QUE L'APP LIT, MESURÉ. Les registres COMPLETS passent sous un
//    Proxy profond qui note chaque lecture (get, `in`, énumération des
//    clés), et l'app les lit par ses propres chemins : la Tafel par
//    registerLaden ; GateSweep dans chaque vue — contrôle × colonne × état
//    sans module, module × colonne × état, module × contrôle — et le
//    détail de chaque porte ; SeitenAbdeckung dans chaque vue — (profil,
//    résultat) présents, l'un, l'autre ou aucun, × colonne × état — et le
//    détail de chaque fonction ; la diagnose ⑥ (aktionenFuerDiagnose,
//    aktionenQuelleFuerDiagnose, diagnoseDaten, diagnose), le chemin de
//    DiagnoseView. Chaque lecture notée doit avoir la même réponse dans le
//    registre servi : même genre, même valeur simple, même présence, mêmes
//    clés. Ce que ⑥ rend (vers lib/diagnose.js) n'emporte rien du registre :
//    des données fraîches, sans fonction ni accesseur.
//    Les vues, et chaque compte qu'en tire un test, se calculent sur le
//    registre au moment du test : aucun compte n'y est écrit en dur, et la
//    chaîne peut régénérer les deux registres (une porte, une fonction de
//    plus ou de moins) sans que ce banc rougisse pour un compte.
//    Chaque paire de dimensions du filtre est jouée, et chaque ligne se
//    montre dans chaque mode où elle se dessine (une porte selon la colonne
//    ou le contrôle choisi, une fonction selon la colonne de ses suites) —
//    sauf les fonctions qu'aucun état du filtre de l'app ne montre dans une
//    colonne : le banc parcourt chaque état pour le prouver, et vérifie que
//    ce sont exactement celles qui viennent après les MAX_ZEILEN premières
//    de leur état le plus étroit (au 06.11 : 25 fonctions, en colonne écran).
//    Pour le coût, seules les lignes que le tableau d'une vue MONTRE
//    passent sous Proxy (chaque rendu montre exactement celles-là, dans cet
//    ordre) ; que les autres ne soient lues que par le filtre, les compteurs
//    et les listes, et lues de même, est VÉRIFIÉ sur des sondes rendues tout
//    sous Proxy (neuf vues de portes, sept de fonctions, deux détails de
//    chaque), pas sur chaque vue. Des contrôles négatifs retirent à tort un
//    champ lu, à chaque niveau des listes : la comparaison le nomme, et rien
//    d'autre. Les non-lecteurs qu'importent les lecteurs (JosanWahl, tt,
//    berlinZeit, clean) ne reçoivent jamais un objet du registre, sur les
//    chemins joués.
//    Le React du rendu est celui que le build sert, de PRODUCTION (le
//    premier test le vérifie) ; celui de développement, que vitest
//    chargeait, crée une pile (une Error) par élément : 6 à 7 fois plus
//    cher, pour le même HTML (mesuré le 05.11).
//
//  ② CE QUE L'APP POURRAIT LIRE, LU DANS SON TEXTE — PAR LISTES BLANCHES.
//    @babel/parser, @babel/traverse ; chaque nom rattaché à SA LIAISON.
//    · Ce que la projection retire est MESURÉ sur son transform, pas lu dans
//      ses listes, et sur deux entrées seulement : les registres réels, et
//      un squelette qui porte chaque clé connue à chaque niveau. Sur elles :
//      chaque liste à son niveau, rien d'autre, nulle part ailleurs. Un
//      changement du plugin ne rougit ici que s'il change ce que le plugin
//      rend pour l'une d'elles (P01, dans « NON COUVERT »).
//    · Dans les lecteurs (registerLaden, GateSweepTafel, registerSpalten, et
//      de sammler.js les deux fonctions de ⑥) : aucun accès de membre ni
//      déstructuration d'une clé retirée hors les HOMONYMES, chacun lié à
//      sa liaison (fichier#fonction, accès, déclaration du receveur) et à
//      son NIVEAU, recoupé avec la projection mesurée ; leur provenance
//      jusqu'aux registres est épinglée (HERKUNFT : déclarations et sites
//      d'appel) ; aucune clé retirée en chaîne nue ; chaque accès calculé,
//      et chaque `k in x` calculé, épinglé avec la liaison de sa clé
//      (BERECHNET) ; aucune énumération.
//    · Les listes blanches de chaque lecteur : ses imports ; CHAQUE MENTION
//      d'une globale, avec ce qui la reçoit (Object.values passé en rappel,
//      `const { values } = Object`, Object["values"], Reflect, JSON,
//      globalThis rougissent) ; son VOCABULAIRE, chaque nom de propriété
//      lu ou passé (`.constructor`, `__proto__` rougissent : par eux on
//      atteindrait Object sans le nommer) ; chaque étalement ou reste
//      (`{ a, ...reste }`) ; chaque `style` ; ce qu'il passe aux
//      non-lecteurs (chaque élément JosanWahl, enfants compris, chaque
//      appel de tt, clean, berlinZeit qui reçoit autre chose qu'un
//      littéral). Les non-lecteurs, et ce qu'ils importent, ne nomment
//      aucune clé retirée.
//    · Ce qui SORT de ⑥ vers lib/diagnose.js : chaque feuille de ce que
//      rendent aktionenFuerDiagnose et aktionenQuelleFuerDiagnose est une
//      valeur simple (littéral, gabarit, comparaison, clean(…), son slice) ;
//      un objet, une fonction, un accesseur, un étalement, un membre du
//      registre rougissent, branche jouée ou non (① vérifie aussi la sortie
//      réelle : des données fraîches, rien du registre).
//    · LE RECENSEMENT DE src/ : chaque fichier de code (.js .jsx .mjs .cjs
//      .ts .tsx .mts .cts, hors bancs, liens suivis) lu ENTIER, sans
//      préfiltre, et tout fichier qu'un import littéral atteint hors de
//      là ; une source littérale résolue comme Vite (extensions, index,
//      ./x.js pour x.ts, lien suivi) : seuls registerLaden, la Tafel et
//      DiagnoseView chargent un registre ou un lecteur. Tout le reste rougit
//      tant qu'il n'est pas épinglé avec sa raison : un import() à source
//      calculée (le gabarit de dynamic-import-vars), import.meta hors env
//      (glob, url), require, eval, Function, une chaîne ou un gabarit qui
//      nomme diagnose/ ou un .json, une source nue qui n'est pas un paquet
//      installé, un import qui ne se résout pas. index.html n'a qu'un
//      script de module (src/main.jsx), vite.config.js ni autre entrée ni
//      alias. DiagnoseView ne fait que passer le Gate Sweep à ⑥.
//    Les mutants des revues et de leurs classes (R07, R13, R19, R23, et les
//    E1, E2, E3 traités au tour 3…) sont rejoués EN MÉMOIRE à chaque
//    passage : chacun rougit ; des témoins légitimes restent verts, ou
//    rougissent en disant quoi épingler.
//    ② est strict à dessein : un nom, une mention, un import neufs rougissent
//    ; on les ajoute à la liste qui les épingle, avec leur raison.
//
//  NON COUVERT, À DESSEIN. Les évasions connues, relevées par les revues du
//  05 et du 06.11 (tours 1 à 4), que ce banc NE VOIT PAS ; aucune n'est
//  fermée ici, et la liste n'est pas close. Le test « connu-limité »
//  (à la fin du fichier) rejoue en mémoire l'exemple de chaque
//  évasion nommée (H01 à H07, P01) — ceux des lecteurs contre ②, celui du
//  plugin contre la mesure de la projection — et VÉRIFIE qu'elles sont
//  toutes encore ouvertes (19.12., règle « skipped = rouge » : plus de
//  it.skip). Qui en ferme une le voit rougir et la retire de la liste.
//  · H01 — une clé formée à l'exécution, passée à une aide qui indexe. ②
//    épingle le texte de chaque accès calculé et la liaison de sa clé ;
//    quand la clé est un paramètre de l'aide — funktionZustand(zeile,
//    spalte) lit zeile[spalte] ; de même folgeZustand(zeile, folge, spalte),
//    zellZustand(kontrolle, spalte, k), torZustand, toreFiltern —, il ne
//    suit pas l'argument jusqu'aux sites d'appel, et la phrase qui dit les
//    domaines de ces clés (au-dessus de BERECHNET) est une lecture du code,
//    non vérifiée. Exemple : l'onClick d'une ligne de fonction appelle
//    funktionZustand(z, ["profile", "Deklariert"].join("")) ; vitest y lit
//    profileDeklariert, que le build retire (le clic n'ouvrirait jamais le
//    détail en vitest, il l'ouvre au build). Ni une chaîne nue, ni un accès
//    calculé du lecteur, ni un mot neuf : rien ne rougit.
//  · H02 — la même, dans la vue combinée : {offen === z &&
//    funktionZustand(z, ["profile", "Deklariert"].join("")).unbekannt ?
//    tt("Stand unbekannt") : ""} dans une rangée. ① ne rend pas la vue
//    combinée (voir plus bas), ② ne la voit pas : ce banc reste vert. Le
//    banc de projection rougit, parce qu'il rend la vue combinée de la
//    PREMIÈRE ligne de chaque module et de chaque paire et que le HTML y
//    change ; ouverte sur une autre ligne seulement, personne ne la verrait.
//  · H04 — la même, dans une branche que les données d'aujourd'hui ne
//    prennent pas (offen.orakel === "\u0000" dans le détail) : ① ne la
//    joue pas, ② ne la voit pas.
//  · H06 — la même, dans un rappel que React n'appelle qu'AU CLIENT et qui
//    n'est pas un gestionnaire : le comparateur d'un memo (son second
//    argument), un effet (useEffect, useLayoutEffect, useInsertionEffect) ou
//    son nettoyage, une ref en rappel, useImperativeHandle, le subscribe ou
//    le getSnapshot d'un useSyncExternalStore (le serveur appelle
//    getServerSnapshot), et ce qu'ils appellent ensuite (une promesse, un
//    minuteur). renderToStaticMarkup n'en appelle aucun : ① ne les joue pas,
//    et ② y lit comme ailleurs, avec les mêmes trous. Un comparateur donné
//    au memo de TafelGemerkt tournerait en prod à chaque redessin de
//    DiagnoseView (≈ 10 fois à l'ouverture, d'après son commentaire), sans
//    aucun clic. Exemples (revue du tour 4, ses E1 et E2b) : la fin de
//    TafelGemerkt `});` devient `}, () => !!registerJetzt().abdeckung &&
//    funktionZustand(registerJetzt().abdeckung.zeilen[0], ["profile",
//    "Deklariert"].join("")).unbekannt === true);` — vrai avec le registre
//    complet (vitest), faux avec le servi (au 06.11, profileDeklariert de
//    zeilen[0] vaut ["mitarbeiter"] contre undefined) ; ou un useEffect de
//    SeitenAbdeckungInhalt fait la même lecture : ② ne rougit que sur
//    l'import neuf de useEffect (IMPORTE), et plus du tout une fois l'import
//    épinglé comme son message le demande (react est déjà le non-lecteur
//    nommé « les hooks et memo »). Les deux bancs restent verts. Écrite en
//    clair (`.profileDeklariert`), la même lecture au même endroit rougit
//    ici.
//  · H03 — un homonyme réaffecté. La provenance (HERKUNFT) suit les
//    déclarations et les sites d'appel, jamais les réaffectations (les
//    constantViolations de Babel) : un receveur épinglé, réaffecté à un
//    objet d'un autre niveau, garde son texte, sa liaison et son épingle.
//    Exemple : dans l'onClick d'une rangée, z = abdeckung, puis z.pdf — pdf
//    est retiré de la racine, et z.pdf reste l'homonyme épinglé de
//    zeilen[].pdf.
//  · H07 — une écriture dans le registre, depuis un gestionnaire (ou un
//    rappel de H06), qui fait pointer un receveur épinglé vers un objet d'un
//    autre niveau sans réaffecter aucune liaison : H03 ne la couvre pas. ②
//    relève les accès et les liaisons, pas ce qu'une écriture fait pointer ;
//    ① ne joue pas le gestionnaire. Exemple (revue du tour 4, son E3) :
//    l'onClick d'une rangée de fonction écrit abdeckung.zeilen[0] =
//    abdeckung ; la racine prend la place de la ligne 0, et la rangée qui
//    la montre ensuite lit z.pdf — l'homonyme épinglé de zeilen[].pdf — sur
//    la racine, d'où pdf est retiré. Les deux bancs restent verts.
//  · H05 — les JSXMemberExpression. ② ne les visite pas : <z.schirm /> lit
//    zeilen[].schirm, retiré, sans que le nom entre au vocabulaire ni aux
//    accès relevés. Dans un chemin joué, ① le voit (essayé sur le disque :
//    {offen.datei ? <offen.schirm /> : null} dans le détail d'une fonction
//    rougit ici) ; dans la vue combinée ({offen === z && z.datei ?
//    <z.schirm /> : null} dans une rangée) ou une branche non jouée, ce banc
//    ne voit rien. (datei et schirm sont aujourd'hui sur les mêmes lignes :
//    le registre complet rend ces exemples sans erreur ; avec le servi,
//    schirm manque et le rendu lève une erreur — le banc de projection
//    rougit ainsi sur sa vue combinée.)
//  · P01 — une règle du plugin qui dépend d'une valeur que ne portent ni
//    les registres réels, ni le squelette : la projection n'est mesurée que
//    sur ces deux entrées (② plus haut). Exemple (revue du tour 4, son P1) :
//    dans gateProjektion, `const tor = ohne(t, GATE_TOR_WEG);` devient
//    `const tor = ohne(t, t && t.modul === "zz-neu" ? [...GATE_TOR_WEG,
//    "porte"] : GATE_TOR_WEG);` — aucune porte du module zz-neu, ni dans
//    les registres, ni dans le squelette : la mesure ne change pas, les deux
//    bancs restent verts. ① et le banc de projection ne lisent que les
//    registres du jour : aucun des deux ne la voit avant qu'une régénération
//    apporte cette valeur.
//  · La vue combinée — un détail ouvert sur un tableau qui montre sa ligne,
//    l'écran qu'on voit après n'importe quel clic. ① rend les tableaux et les
//    détails séparément (un détail sous un filtre qui ne retient aucune
//    ligne), jamais ensemble : une lecture qui n'a lieu que là (offen === z
//    dans une rangée : H02, H05) n'est lue dans ce banc que par ②, qui la
//    manque si elle est de la classe de H01, H03, H05 ou H07. Le banc de
//    projection rend la vue combinée de la première ligne de chaque module
//    et de chaque paire, pas des autres.
//  · Les gestionnaires (onClick, onChange), et les rappels de H06 : ① ne
//    les joue pas (renderToStaticMarkup n'en appelle aucun) ; seul ② y lit,
//    avec les trous qu'il a partout — H01, H03, H05, H07 parmi ceux qu'on
//    connaît.
//  · ① ne voit que ce que les états joués lisent : une branche que les
//    données ne prennent pas (aucune suite BLOCKED aujourd'hui, p. ex.) n'est
//    lue que par ②. Hors des sondes, seules les lignes montrées passent sous
//    Proxy.
//  · Ce que React ou un non-lecteur ferait d'un objet du registre n'est vu
//    que sur les chemins joués (① : aucun n'en reçoit) ; ② épingle ce qui
//    leur est passé, pas ce qu'ils en font.
//  · Un code construit à l'exécution (eval, Function) n'est lu par
//    personne : le recensement le refuse tant qu'il n'est pas épinglé.
//  · Faux rouges, l'inverse d'une évasion : ② lit le texte, pas les valeurs.
//    Un champ jamais lu à un niveau, mais lu ailleurs sous le même nom sans
//    homonyme épinglé, rougit quand on l'ajoute à la liste de ce niveau —
//    zeilen ajouté à QUELLE_WEG (quellenLauf4.*.zeilen, un nombre jamais lu)
//    rougit par abdeckung.zeilen ; stand ajouté à QUELLE_WEG, de même. On
//    l'épingle alors en homonyme, avec son niveau.
//  · Le recensement lit tout src/ par liste blanche, à dessein : un lot sans
//    rapport qui ajoute un import() calculé, import.meta.url, require, new
//    Function, ou une chaîne qui nomme diagnose/ ou un .json, fait rougir ce
//    banc jusqu'à ce qu'on épingle l'ajout ; le message dit quoi épingler.
//
//  MESURÉ le 06.11 (tour 4 ; le code des tests joués n'a pas changé
//  depuis), joué seul (--maxWorkers=1), sur 4 cœurs partagés avec d'autres
//  sessions. « tests » = la somme que vitest compte pour les tests ;
//  « mur » = la commande npx vitest entière. Le message du commit en
//  reprend les totaux, avec deux passages du tour 5. Chaque test, ms :
//  normal (charge 9,5 puis 8,9) / quota CPU (cgroup) de 38 % d'un cœur
//  (charge 10,5 puis 10,2) / quota de 17 % (charge 2,6) —
//    React de production 1 121, 1 335 / 3 288, 3 607 / 7 515 ;
//    ① Tafel 324, 355 / 871, 890 / 2 486 ;
//    ① GateSweep sans module 1 451, 1 719 / 3 533, 3 926 / 10 414 ;
//    ① GateSweep par module 2 458, 2 604 / 6 214, 6 413 / 16 387 ;
//    ① détails de porte et ⑥ 1 505, 1 815 / 4 068, 3 959 / 10 404 ;
//    ① SeitenAbdeckung 1 419, 2 406 / 4 304, 3 692 / 10 705 ;
//    ① méthode 2 675, 6 056 / 8 881, 8 168 / 18 894 ;
//    ① contrôles négatifs 223, 257 / 603, 525 / 1 685 ;
//    ② projection 241, 462 / 608, 628 / 1 415 ;
//    ② garde 1 480, 1 998 / 4 296, 3 891 / 9 896 ;
//    ② lecteurs 154, 81 / 311, 209 / 609 ;
//    ② recensement, 1re moitié 3 015, 4 258 / 6 773, 6 900 / 16 983 ;
//    ② recensement, 2de moitié 4 095, 5 171 / 9 782, 10 149 / 18 611 ;
//    connu-limité : sauté.
//  Tests 20,2, 28,5 / 53,5, 53,0 / 126,0 s ; mur 22,8, 31,2 / 61,0, 60,5 /
//  141,8 s. Au calme (charge 0,6) : tests 17,0 s, mur 21,6 s. Au quota de
//  17 %, l'ancien ② SeitenAbdeckung du banc de projection (0da0cce40) dure
//  292 s et dépasse son délai de 120 s, comme chez la coordinatrice.
//  Sous 30 s dans les deux quotas : CHAQUE TEST pris seul (le plus long
//  10,1 s, puis 18,9 s). Pas le fichier : 21,6 s au calme, 31,2 s sous une
//  charge de 9, 61 s puis 142 s sous quota. Chez la coordinatrice, on ne
//  l'a pas mesuré : le quota de 17 % l'estime.
// ============================================================
import { describe, it, expect, vi } from "vitest";
// PAIE (COORD2 19.12, I174d) : le graphe d'import atteint la paie (lib/roles.js → lib/lohnKontoProfile.js, lib/geld.js → lib/lohn.js,
// lib/woche.js…). Chaque module de paie importé dans src/ est remplacé par un bouchon AVANT tout chargement : le fichier réel n'est
// jamais ouvert. Les noms viennent des lignes d'import des importeurs (jamais de la paie). Bouchon neutre : une valeur qui se laisse
// appeler (→ undefined), parcourir (vide), lire (→ bouchon) et écrire en texte (""). Clé de paie AUS, aucun droit de paie.
const { __paieStub } = vi.hoisted(() => {
  const neutre = () => {
    const f = function () { return undefined; };
    return new Proxy(f, { get(t, k) {
      if (k === Symbol.iterator) return function* () {};
      if (k === Symbol.toPrimitive || k === "toString" || k === "valueOf") return () => "";
      if (k === "then" || k === Symbol.toStringTag || k === "$$typeof") return undefined;
      if (k === "length") return 0;
      if (k in t) return t[k];
      return neutre();
    } });
  };
  return { __paieStub: (namen, mitDefault) => Object.fromEntries([...namen.map((n) => [n, neutre()]), ...(mitDefault ? [["default", () => null]] : [])]) };
});
vi.mock("../../components/LohnAusgleichHinweis.jsx", () => ({ default: () => null }));
vi.mock("../../lib/lohn.js", () => __paieStub(["LNW_BIS_2400","LNW_ZUSCHLAEGE_WIE_PAIE","LOHNART_GRUNDLOHN","MINDEST_PFLICHT_AB","PAUSENREGEL","RENTABILITAET_WIE_PAIE","ZUSCHLAG_DEF","ZUSCHLAG_TYP","deutscheFeiertage","einsatzAnzeigeTotal","feiertageFuerJahr","geldLinie","gueltigAbVon","isSakraEinsatz","isSakraFn","istEinsatz","istTagVersatz","kategorienLohn","konstatOffen","lohnMonatSperrtKosten","lohnSchalterAn","lohnStamm","lohnVoll","lohnartFuerRegel","lohnartKollisionen","maByName","mitFestenLohnarten","mitUezTagesVorlauf","naechsteFreieLohnart","netMinutes","normSd","pauseMinFor","rateFor","regelGiltAm","satzHerkunft","setAusfallBezahltZuschlaege","setPausenregel","statusWirkung","vmaRegelAm","vmaTagesSatz","zuschlaegeFuer","zuschlagPflicht","zuschlagRegelnAm"], false));
vi.mock("../../lib/lohnEinstellungenWirkung.js", () => __paieStub(["lohnEinstellungWert"], false));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheideQuelle: () => {} }));
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => (d == null || d === "" ? [] : [String(d)]), istLohnRecht: () => false }));
vi.mock("../../lib/lohnMineurs.js", () => __paieStub(["LOHN_MINEURS","lohnMineurAn"], false));
vi.mock("../../lib/lohnSchalter1117b1.js", () => __paieStub(["urlaubArbeitMitIstAn"], false));
vi.mock("../../lib/lohnSchalter1117b1e.js", () => __paieStub(["bueroEinsaetzeFuer"], false));
vi.mock("../../lib/lohnWocheSchaetzung.js", () => __paieStub(["wochenLohnSchaetzung"], false));
vi.mock("../../lib/lohnarten.js", () => __paieStub(["ABZUG_LOHNARTEN","VMA_LOHNART"], false));
vi.mock("../../lib/lohnsaetze.js", () => __paieStub(["LOHNSAETZE_KEY","STAMMDATEN_KEY","darfLohnsaetzePflegen","gemerkteLohnsaetze","lohnsaetzeMerken","ohneLohnTeil","saetzeLesbar","stammdatenLesen","stammdatenSchreiben","verschmelzen"], false));
vi.mock("../../lib/tutorial/kapitel/lohn.js", () => __paieStub(["KAPITEL_LOHN"], false));
vi.mock("../../lib/woche.js", () => __paieStub(["DOPPELFUNKTIONEN_STANDARD","EINGEBAUTE_CODES","FUNKTIONEN","FUNKTIONS_KATALOG","MAT_STATUS","NICHT_DURCHGEFUEHRT","UNVOLLSTAENDIG_TEXT","aktiveBaustellenNamen","allEinsaetze","auslastungStufe","bestaetigungsTorLesen","blockDays","blockHatEinsatz","buildAbsences","buildICSWecker","computeWeek","effektiveZelle","eigeneFunktionPruefen","einsaetzeImZeitraum","emptyBlock","fingerprint","funktionAnzeige","funktionsCode","funktionsKuerzel","funktionsLabel","geplanteSchicht","gleicherFingerprint","hinweisFuer","isAbsent","markenNormalisieren","nextShifts","niemandVorOrt","normFeld","normOrt","normZeit","packWeek","problemSchichten","ruheVerstoesse","sakraOf","schichtenVonQuelleSetzen","schnappschuss","setBestaetigungsTor","setDurchfuehrung","setEigeneFunktionen","unpackWeek","weekAuslastung","weekEinsaetze","weekEinsaetzeSichtbar","weekIndexForDate","zeileUnvollstaendig","zusatzNormalisieren","zusatzZusammenfassen"], false));
vi.mock("../../modules/antraege/lohnAuditFix1208.js", () => __paieStub(["loeschSperre","vorschussSperrstandPruefen","vorschussZielMonat"], false));
vi.mock("../../modules/dateien/lohnexport.js", () => __paieStub(["EXPORT_STAND","EXPORT_TYPEN","LOHNEXPORT_HERKUNFT","LOHNEXPORT_KEY","LOHNEXPORT_QK","ersetztText","exportBilanz","exportKanalVon","exportMann","exportMonat","exportPersonen","exportSchluessel","exportTyp","gehalteneExporte","glockenDateien","lohnExportAblegen","lohnExportEintrag","lohnExportListe","lohnExportName","lohnExportRepository","pruefsumme"], false));
vi.mock("../../modules/dokumentation/buecher/lohn.js", () => __paieStub(["LOHN_DOMAENEN","lohnbuch"], false));
vi.mock("../../modules/fuhrpark/lohnEntscheidung.js", () => __paieStub(["lohnEntscheidungenLesen"], false));
vi.mock("../../modules/lohn/abrechnungGlocke.js", () => __paieStub(["lohnAbrechnungGlockeAus"], false));
vi.mock("../../modules/lohn/abrechnungenGruppenSchalter.js", () => __paieStub(["abrechnungenGruppenAn"], false));
vi.mock("../../modules/lohn/auditFix1208.js", () => __paieStub(["auditFix1208An"], false));
vi.mock("../../modules/lohn/azk.js", () => __paieStub(["AZK_KORREKTUR_KEY"], false));
vi.mock("../../modules/lohn/azkAuszahlungMonat.js", () => __paieStub(["azkAuszahlungStatistik"], false));
vi.mock("../../modules/lohn/azkEinstellungenRegel.js", () => __paieStub(["AZK_EINSTELLUNGEN_KEY"], false));
vi.mock("../../modules/lohn/buero.js", () => __paieStub(["BUERO_QK","bueroAbwesenheitDazu","bueroKategorienJeMa","bueroLohnMonat","bueroRepository","seedeDemoBuero"], false));
vi.mock("../../modules/lohn/bueroPersonal.js", () => __paieStub(["DISPO_VERZEICHNIS_KEY","siehtBueroPersonal"], false));
vi.mock("../../modules/lohn/components/DatevPnrFeld.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/EinsatzbereichFeld.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/LohnBetragHinweis.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/LohnSperrenBaustelle.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/RechnungsausgangImport.jsx", () => __paieStub([], true));
vi.mock("../../modules/lohn/components/StundensatzMatrix.jsx", () => __paieStub(["StundensatzAbweichungen"], false));
vi.mock("../../modules/lohn/components/ZuschlagRegelZusatz.jsx", () => __paieStub(["UezHinweis","UezSchwelle","ZuschlagEinheitWahl"], false));
vi.mock("../../modules/lohn/datevGrundlage.js", () => __paieStub(["datevGrundlageCsv","datevGrundlageZeilen"], false));
vi.mock("../../modules/lohn/datevOhnePnr.js", () => __paieStub(["datevOhnePnrFragen","datevZeilenOhnePnr"], false));
vi.mock("../../modules/lohn/doppelzeile.js", () => __paieStub(["ohneDoppelzeilen"], false));
vi.mock("../../modules/lohn/einheit.js", () => __paieStub(["LOHN_EINGAENGE","lohnMonatEinheitlich"], false));
vi.mock("../../modules/lohn/farben.js", () => __paieStub(["AMBER_LESBAR"], false));
vi.mock("../../modules/lohn/feiertagAltEditor.js", () => __paieStub(["altEditorFeiertagDazu"], false));
vi.mock("../../modules/lohn/grundlageAusgleich.js", () => __paieStub(["grundlageAusgleichArgument","useGrundlageAusgleich"], false));
vi.mock("../../modules/lohn/hooks.js", () => __paieStub(["useLohnSonderfaelle"], false));
vi.mock("../../modules/lohn/klaerung.js", () => __paieStub(["LOHN_KLAERUNG_QK","lohnKlaerungRepository"], false));
vi.mock("../../modules/lohn/konditionen.js", () => __paieStub(["konditionenAnwenden","lohnMotorNachziehen"], false));
vi.mock("../../modules/lohn/konditionenVorladen.js", () => __paieStub(["useKonditionenVorladen"], false));
vi.mock("../../modules/lohn/lnVersionenMarke.js", () => __paieStub(["mitLnMarkeNachLoeschen"], false));
vi.mock("../../modules/lohn/logic.js", () => __paieStub(["NACHTRAG_SPALTE","mindestAusGeld","mindestJeTag","mindestZeile","zaehltMit"], false));
vi.mock("../../modules/lohn/lohnAusgleich.js", () => __paieStub(["abschlussVorher","lohnAusgleich"], false));
vi.mock("../../modules/lohn/lohnGruppeKategorien.js", () => __paieStub(["kategorienQuellenJeFiche"], false));
vi.mock("../../modules/lohn/lohnGruppeMaId.js", () => __paieStub(["fichenMitNamen","lohnGruppeMaIdAn","lohnGruppeResolver","lohnKarteFiche","lohnKartePrueflinge","lohnKarteZeile"], false));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeSonderfall.js", () => __paieStub(["mindestGruppen","mindestJeTagSumme","sonderfallMaId","sonderfallZelle"], false));
vi.mock("../../modules/lohn/lohnMonatQuelle.js", () => __paieStub(["lohnMonatArgumente","lohnMonatKonfig","useLohnMonatQuellen"], false));
vi.mock("../../modules/lohn/lohnabrechnungen.js", () => __paieStub(["lohnabrechnungenGruppen"], false));
vi.mock("../../modules/lohn/meineAbrechnungen.js", () => __paieStub(["abrechnungenAnzeigen","meineLohnabrechnungen"], false));
vi.mock("../../modules/lohn/mindestGrund.js", () => __paieStub(["MINDEST_GRUND_HINWEIS","MINDEST_OHNE_GRUND","MINDEST_SD_QK","mindestGrundFehler","mindestGrundPflicht","mindestGrundPruefen","mindestStammdatenLesen"], false));
vi.mock("../../modules/lohn/nachweis.js", () => __paieStub(["KATEGORIE_VORRANG","arbeitsTageVon","einTagEineKategorie","istLeserFuer","kategorienAusDaten","kategorienVerlauf","vmaRegel"], false));
vi.mock("../../modules/lohn/pruefassistent.js", () => __paieStub(["PRUEF_URSACHE","lohnAnomalien","lohnZeilenAus"], false));
vi.mock("../../modules/lohn/rechnungsausgangImport.js", () => __paieStub(["lnOffenbachImportAn"], false));
vi.mock("../../modules/lohn/rechte.js", () => __paieStub(["NUR_SUIVI_ROLLEN","darfLohn","lohnSchreibRollen","rechtEntzogenText"], false));
vi.mock("../../modules/lohn/repository.js", () => __paieStub(["LOHN_KONDITIONEN_KEY","LOHN_KONFIG_KEY","seedeDemoLohn"], false));
vi.mock("../../modules/lohn/sonderfallNamen.js", () => __paieStub(["sonderfallNamenRepository"], false));
vi.mock("../../modules/lohn/stammdatenRueckleser.js", () => __paieStub(["geprueftSchreiben"], false));
vi.mock("../../modules/lohn/stundenkontoGutschrift.js", () => __paieStub(["abwesenheitsTage","stundenkontoGutschrift"], false));
vi.mock("../../modules/lohn/stundenlohnFeld.js", () => __paieStub([], true));
vi.mock("../../modules/lohn/stundenlohnTabelle.js", () => __paieStub(["beimVerlassen","stammdatenHeute","stundenlohnAlteTabelle"], false));
vi.mock("../../modules/lohn/uezEditorSperre.js", () => __paieStub(["UEZ_EDITOR_SPERRE_TEXT","uezAktivGesperrt","uezEditorEntschaerfen"], false));
vi.mock("../../modules/lohn/vertragsWochen.js", () => __paieStub(["stundenkontoSoll","vertragsWochenstunden"], false));
vi.mock("../../modules/lohn/zeilenDerPerson.js", () => __paieStub(["lohnZeilenDerPerson"], false));
vi.mock("../../modules/lohn/zuschlagSaetze.js", () => __paieStub(["ZS_FS","ZS_NUR_LESEN","darfZuschlaegeBearbeiten"], false));
vi.mock("../../modules/ma-profil/lohnNeuMarke.js", () => __paieStub(["lohnNeuFuer","profilGlockenTypen"], false));
vi.mock("../../modules/statistik/lohnPforte.js", () => __paieStub(["useLohnPforte"], false));
vi.mock("../../modules/statistik/lohnSichtbarkeit.js", () => __paieStub(["KLEINE_GRUPPE_HINWEIS","LOHN_NICHT_SICHTBAR","istKleineGruppe"], false));
vi.mock("../../modules/statistik/lohnkosten.js", () => __paieStub(["LOHNKOSTEN_FEHLEN_WORT","LOHNKOSTEN_QK","agregatVon","lohnkostenAblegen","lohnkostenBeimAbschluss","lohnkostenFehlenAusSumme","lohnkostenLaden","lohnkostenRepository","lohnkostenServerAn","mitLohnkosten","serverMonate"], false));
vi.mock("../../modules/tagesbericht/vertretungQuelle.js", () => __paieStub(["VORAUS_TAGE","kontenNamen","meineProjizieren","meineZeitraum","planProjizieren","ungedecktJeFunktion"], false));
vi.mock("../../modules/verlauf/lohnMaske.js", () => __paieStub(["GEHALT_AKTIONEN","KORREKTUR_AKTION","STUNDENSATZ_AKTIONEN","betragVerdeckt","gehaltMaskieren","lohnsatzMaskeAn"], false));
vi.mock("../../modules/zeitbefund/maLohnSicht.js", () => __paieStub(["MA_IST_GEPRUEFT_LESEN","abrechnungGlocke","geprueftNichtFrei","korrekturGlocke","korrekturGlockeWeg","maIstLage","maLohnGlockeSenden","maLohnGlockeZurueckziehen"], false));
vi.mock("../../styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }));

// ------------------------------------------------------------
//  LE REACT DE PRODUCTION, celui que le build sert. NODE_ENV vaut
//  « production » le temps que React se charge (ci-dessous, imports
//  statiques), puis reprend sa valeur AVANT le premier module de l'app : ils
//  sont tous chargés par import() plus bas. Le runtime JSX de développement,
//  que vitest compile dans les .jsx de l'app, est redirigé vers celui de
//  production. Le premier test vérifie que c'est bien le cas.
// ------------------------------------------------------------
const PROD = vi.hoisted(() => {
  const env = globalThis.process.env.NODE_ENV;
  globalThis.process.env.NODE_ENV = "production";
  return { env, jsx: null, aufrufe: 0 };
});
vi.mock("react/jsx-dev-runtime", () => ({
  Fragment: Symbol.for("react.fragment"),
  jsxDEV: (type, props, key) => { PROD.aufrufe++; return PROD.jsx(type, props, key); },
}));
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as JSX_PROD from "react/jsx-runtime";
import "react-dom";
import { readFileSync, readdirSync, existsSync, statSync, realpathSync, writeFileSync, unlinkSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { createRequire, builtinModules } from "node:module";
import process from "node:process";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import * as BT from "@babel/types";
import {
  registerProjektionPlugin,
  GATE_WURZEL_WEG, GATE_TOR_WEG, ZELLE_WEG, ABDECKUNG_WURZEL_WEG, ZEILE_WEG, FOLGE_ZELLE_WEG, QUELLE_WEG,
} from "../../../scripts/lib/register-projektion.mjs";
PROD.jsx = JSX_PROD.jsx;
process.env.NODE_ENV = PROD.env;
const { staendeFuer, toreFiltern, funktionenFiltern, funktionZustand } = await import("../../modules/diagnose/registerSpalten.js");
const { diagnose } = await import("../../lib/diagnose.js");
const { clean: CLEAN } = await import("../../lib/format.js");

const ROOT = process.cwd();
// PAIE (COORD2 19.12, I174d) : aucun fichier de paie n'est ouvert. Filtre testé AVANT toute lecture : PAIE_NAME /i
// (même source que docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs, règle reprise/c2-seul-paie-name-i-1219) || /(^|\/)lohn/i.
// Ce que les fichiers de paie importent n'est donc pas recensé (NON COUVERT, À DESSEIN) ; leurs chemins sont listés dans c.paie.
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const paieName = (rel) => { const r = String(rel).replace(/\\/g, "/"); return /(^|\/)lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const lies = (p) => { if (paieName(p)) throw new Error(`PAIE : lecture refusée (${p})`); return readFileSync(join(ROOT, p), "utf8"); };
const html = (el) => renderToStaticMarkup(el);
/** Les registres COMPLETS : le texte des fichiers, relu en JSON — ce que vitest sert pour leur import (le banc
 *  de projection le vérifie), sans les 4 Mo de modules JSON à transformer : registerLaden reçoit ici des Proxy. */
const GATE = JSON.parse(lies("src/diagnose/gate-sweep.json"));
const ABDECKUNG = JSON.parse(lies("src/diagnose/seiten-abdeckung.json"));

/** Ce que le build sert pour un fichier source : le plugin, appliqué à son texte. */
function gebaut(rel) {
  const p = registerProjektionPlugin();
  expect(p.apply, "le build seulement : les bancs lisent les fichiers entiers").toBe("build");
  const datei = join(ROOT, rel);
  const r = p.transform(readFileSync(datei, "utf8"), datei);
  expect(r, `le plugin projette ${rel}`).toBeTruthy();
  return JSON.parse(r.code);
}
const G_BUILD = gebaut("src/diagnose/gate-sweep.json");
const A_BUILD = gebaut("src/diagnose/seiten-abdeckung.json");

const istObjekt = (v) => v !== null && typeof v === "object";
/** Un tableau de valeurs simples : aucune clé à retirer dedans. */
const FLACH = new WeakMap();
const flach = (v) => {
  if (!Array.isArray(v)) return false;
  let f = FLACH.get(v);
  if (f === undefined) { f = v.every((x) => !istObjekt(x)); FLACH.set(v, f); }
  return f;
};

// ------------------------------------------------------------
//  ① LE PROXY PROFOND. Un enregistrement par objet ou tableau du registre
//  atteint : son chemin, les clés lues (`get`), les clés demandées (`in`,
//  propriété propre), s'il a été énuméré, et combien de fois on l'a lu. Les
//  membres HÉRITÉS (map, filter, constructor…) ne sont pas des données ; une
//  clé absente l'est (lire `undefined` est une lecture). Les indices d'un
//  tableau se notent dans un octet par indice (1 = lu, 2 = demandé).
// ------------------------------------------------------------
/** Chaque Proxy et chaque copie de liste que la passe donne à l'app (pour les non-lecteurs). */
const DONNE = new WeakSet();
function spion(wurzel) {
  const knoten = [];
  const recVon = new WeakMap();   // objet nu → son enregistrement
  let fokus = null;               // { liste, menge, ersatz } : pendant une vue ou un détail
  const huelle = (ziel, pfad, muster) => {
    const liste = Array.isArray(ziel);
    const n = liste ? ziel.length : 0;
    const rec = { pfad, muster, get: new Set(), has: new Set(), idx: liste ? new Uint8Array(n) : null, keys: false, gelesen: 0 };
    knoten.push(rec);
    const kinder = new Map();
    rec.kind = (k, v) => {
      let c = kinder.get(k);
      if (!c) { c = huelle(v, [...pfad, k], `${muster}.${liste ? "[]" : k}`); kinder.set(k, c); }
      return c;
    };
    /** L'indice d'un élément (« 0 », « 12 »), ou -1 : `length`, une clé absente, « 01 » ne sont pas des indices. */
    const index = (k) => {
      if (!liste) return -1;
      const c = k.charCodeAt(0);
      if (!(c >= 48 && c <= 57) || (c === 48 && k.length > 1)) return -1;
      const i = Number(k);
      return Number.isInteger(i) && i < n ? i : -1;
    };
    const frage = (k) => { const i = index(k); if (i < 0) rec.has.add(k); else rec.idx[i] |= 2; };
    const p = new Proxy(ziel, {
      get(t, k) {
        const v = t[k];
        if (typeof k === "symbol" || typeof v === "function" || k === "__proto__") return v;
        rec.gelesen++;
        const i = index(k);
        if (i < 0) rec.get.add(k); else rec.idx[i] |= 1;
        if (!istObjekt(v) || flach(v)) return v;
        const kind = rec.kind(k, v);
        if (fokus !== null && v === fokus.liste) return fokus.ersatz || (fokus.ersatz = ersatz(v));
        return kind;
      },
      has(t, k) { if (typeof k !== "symbol") { rec.gelesen++; frage(k); } return k in t; },
      ownKeys(t) { rec.gelesen++; rec.keys = true; return Reflect.ownKeys(t); },
      getOwnPropertyDescriptor(t, k) { if (typeof k !== "symbol") { rec.gelesen++; frage(k); } return Reflect.getOwnPropertyDescriptor(t, k); },
    });
    recVon.set(ziel, rec);
    DONNE.add(p);
    return p;
  };
  /** La liste du rendu : une copie nue, où seules les lignes du fokus passent sous Proxy (à leur vrai chemin). */
  const ersatz = (liste) => {
    const listenRec = recVon.get(liste);
    const c = liste.map((e, i) => (fokus.menge.has(e) ? listenRec.kind(String(i), e) : e));
    DONNE.add(c);
    return c;
  };
  return {
    proxy: huelle(wurzel, [], ""),
    knoten,
    /** f() avec `liste` (un tableau NU du registre) lue comme une copie nue où seuls les `zeilen` passent
     *  sous Proxy. Rend combien de lectures ces lignes ont reçues sous Proxy pendant f(). */
    mitZeilen(liste, zeilen, f) {
      const menge = new Set(zeilen);
      const gelesen = () => { let s = 0; for (const e of menge) s += recVon.has(e) ? recVon.get(e).gelesen : 0; return s; };
      const vor = gelesen();
      fokus = { liste, menge, ersatz: null };
      try { f(); } finally { fokus = null; }
      return gelesen() - vor;
    },
  };
}

const bei = (o, pfad) => pfad.reduce((x, k) => (istObjekt(x) ? x[k] : undefined), o);
const art = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);
/** Deux réponses à une même lecture : même genre ; une valeur simple, égale ; un tableau de valeurs
 *  simples (passé nu), égal en entier ; un objet, ses propres lectures se comparent chacune. */
const gleich = (v1, v2) => {
  if (art(v1) !== art(v2)) return false;
  if (!istObjekt(v1)) return Object.is(v1, v2);
  if (flach(v1)) return JSON.stringify(v1) === JSON.stringify(v2);
  return true;
};

/** Les lectures dont la réponse diffère entre le registre complet et le projeté. */
function abweichungen(knoten, voll, proj) {
  const aus = [];
  for (const rec of knoten) {
    const n1 = bei(voll, rec.pfad); const n2 = bei(proj, rec.pfad);
    const wo = (k) => [...rec.pfad, k].join(".");
    if (rec.keys) {
      const k1 = istObjekt(n1) ? Object.keys(n1) : null; const k2 = istObjekt(n2) ? Object.keys(n2) : null;
      if (JSON.stringify(k1) !== JSON.stringify(k2)) aus.push(`keys ${rec.pfad.join(".") || "(racine)"}`);
    }
    const get = (k) => { if (!gleich(istObjekt(n1) ? n1[k] : undefined, istObjekt(n2) ? n2[k] : undefined)) aus.push(`get ${wo(k)}`); };
    const has = (k) => { if ((istObjekt(n1) && k in n1) !== (istObjekt(n2) && k in n2)) aus.push(`has ${wo(k)}`); };
    for (const k of rec.get) get(k);
    for (const k of rec.has) has(k);
    if (rec.idx) for (let i = 0; i < rec.idx.length; i++) {
      if (rec.idx[i] & 1) get(String(i));
      if (rec.idx[i] & 2) has(String(i));
    }
  }
  return aus;
}

/** Les lectures qu'un relevé a notées et que la passe n'a pas notées (« get tore.12.porte »…). */
const SEP = "\u0001";
function fehlenIn(passeKnoten, andereKnoten) {
  const nachPfad = new Map(passeKnoten.map((r) => [r.pfad.join(SEP), r]));
  const aus = [];
  for (const r of andereKnoten) {
    const p = nachPfad.get(r.pfad.join(SEP));
    const wo = (k) => [...r.pfad, k].join(".");
    if (r.keys && !(p && p.keys)) aus.push(`keys ${r.pfad.join(".")}`);
    for (const k of r.get) if (!(p && p.get.has(k))) aus.push(`get ${wo(k)}`);
    for (const k of r.has) if (!(p && p.has.has(k))) aus.push(`has ${wo(k)}`);
    if (r.idx) for (let i = 0; i < r.idx.length; i++) {
      const fehlt = r.idx[i] & ~(p && p.idx ? p.idx[i] : 0);
      if (fehlt & 1) aus.push(`get ${wo(i)}`);
      if (fehlt & 2) aus.push(`has ${wo(i)}`);
    }
  }
  return aus;
}

/** Les motifs lus (les indices d'un tableau écrits « [] ») : « tore.[].kontrollen.AUDIT.stand ». */
function motive(knoten) {
  const aus = new Set();
  for (const rec of knoten) {
    const vor = rec.muster ? rec.muster.slice(1) + "." : "";
    for (const k of rec.get) aus.add(vor + k);
    if (rec.idx && rec.idx.some((b) => b & 1)) aus.add(vor + "[]");
  }
  return aus;
}

/** Un filtre qu'aucune ligne ne remplit : le détail seul, sans tableau. */
const NIEMAND = "\u0000niemand";
/** Les colonnes que filtre chaque tableau, et le nombre de (colonne, état) qu'offre le filtre de l'app pour elles
 *  (l'état vide compris) : calculé par staendeFuer, jamais écrit. */
const TOR_SPALTEN = ["code", "banc", "ecran"];
const FUNKTION_SPALTEN = ["banc", "ecran"];
const spalteStand = (spalten) => spalten.reduce((s, sp) => s + 1 + staendeFuer(sp).length, 0);
/** MAX_ZEILEN de GateSweepTafel.jsx (non exporté) : chaque vue vérifie sur son rendu qu'elle montre ces lignes-là,
 *  dans cet ordre (lues à leur cellule en gras). */
const MAX_ZEILEN = 120;

/** Les vues des portes, par familles : contrôle × colonne × état (sans module) ; module × colonne × état ;
 *  module × contrôle. Chaque paire de dimensions du filtre est jouée, et chaque porte se montre dans chaque
 *  configuration de colonnes (un module tient sous MAX_ZEILEN). */
function gateAnsichten(g) {
  const sp = [];
  for (const spalte of TOR_SPALTEN) for (const stand of ["", ...staendeFuer(spalte)]) sp.push({ spalte, stand });
  const module = [...new Set(g.tore.map((t) => t.modul))];
  const ohneModul = []; const proModul = [];
  for (const kontrolle of ["", ...g.kontrollen]) for (const s of sp) ohneModul.push({ ...s, kontrolle });
  for (const modul of module) for (const s of sp) proModul.push({ modul, ...s });
  for (const modul of module) for (const kontrolle of g.kontrollen) proModul.push({ modul, kontrolle });
  return { ohneModul, proModul };
}
/** Les vues des fonctions : chaque (profil, résultat) présent, l'un ou l'autre ou aucun, × colonne × état. */
function abdeckungAnsichten(a) {
  const paare = new Map();
  for (const z of a.zeilen) for (const profil of ["", z.profil]) for (const ergebnis of ["", z.result]) paare.set(`${profil}${SEP}${ergebnis}`, { profil, ergebnis });
  const aus = [];
  for (const p of paare.values()) for (const spalte of FUNKTION_SPALTEN) for (const stand of ["", ...staendeFuer(spalte)]) aus.push({ ...p, spalte, stand });
  return aus;
}

// ------------------------------------------------------------
//  L'APP DE LA PASSE : ses modules chargés une fois, les registres COMPLETS
//  sous Proxy (registerLaden lit les modules JSON : ici, les Proxy), et les
//  non-lecteurs qu'importent les lecteurs (JosanWahl, tt, berlinZeit, clean)
//  enveloppés : ils notent tout objet du registre qu'on leur passerait.
// ------------------------------------------------------------
/** Tout objet du registre : un nœud des fichiers, un Proxy ou une copie de liste de la passe. */
const ROH = new WeakSet();
for (const w of [GATE, ABDECKUNG]) {
  const stapel = [w];
  while (stapel.length) { const o = stapel.pop(); if (ROH.has(o)) continue; ROH.add(o); for (const v of Object.values(o)) if (istObjekt(v)) stapel.push(v); }
}
const vomRegister = (v) => istObjekt(v) && (DONNE.has(v) || ROH.has(v));
/** Ce qui, dans une sortie, n'est pas une donnée simple : un objet du registre, une fonction (elle pourrait en
 *  rendre un plus tard), un accesseur, un symbole, un prototype autre que celui d'un objet ou d'un tableau. */
function nichtRein(v, wo = "", aus = [], tiefe = 0) {
  if (typeof v === "function") { aus.push(`${wo} : une fonction`); return aus; }
  if (typeof v === "symbol") { aus.push(`${wo} : un symbole`); return aus; }
  if (!istObjekt(v)) return aus;
  if (vomRegister(v)) { aus.push(`${wo} : un objet du registre`); return aus; }
  if (tiefe > 20) { aus.push(`${wo} : trop profond`); return aus; }
  const proto = Object.getPrototypeOf(v);
  if (proto !== Object.prototype && proto !== Array.prototype && proto !== null) aus.push(`${wo} : un prototype étranger`);
  for (const k of Reflect.ownKeys(v)) {
    if (typeof k === "symbol") { aus.push(`${wo} : une clé symbole`); continue; }
    const d = Object.getOwnPropertyDescriptor(v, k);
    if (d.get || d.set) { aus.push(`${wo}.${k} : un accesseur`); continue; }
    if (!(Array.isArray(v) && k === "length")) nichtRein(d.value, `${wo}.${k}`, aus, tiefe + 1);
  }
  return aus;
}
/** Ce que la diagnose ⑥ a rendu pendant la passe (aktionenFuerDiagnose, aktionenQuelleFuerDiagnose). */
const SECHS = {};
const FREMD = [];                                   // « JosanWahl › value », « tt[0] »…
const NICHT_LESER = { aufrufe: {}, huellen: {} };
function pruefeWert(wer, v, tiefe = 0) {
  if (vomRegister(v)) { FREMD.push(wer); return; }
  if (!istObjekt(v) || tiefe > 12) return;
  if (Array.isArray(v)) { v.forEach((x, i) => pruefeWert(`${wer}[${i}]`, x, tiefe + 1)); return; }
  if (v.$$typeof && v.props) for (const [k, x] of Object.entries(v.props)) pruefeWert(`${wer} › ${k}`, x, tiefe + 1);
}
const huelle = (name, f) => {
  const h = (...args) => { NICHT_LESER.aufrufe[name] = (NICHT_LESER.aufrufe[name] || 0) + 1; args.forEach((x, i) => pruefeWert(`${name}[${i}]`, x)); return f(...args); };
  NICHT_LESER.huellen[name] = h;
  return h;
};

let UMGEBUNG = null;
const umgebung = () => UMGEBUNG || (UMGEBUNG = (async () => {
  const g = spion(GATE);
  const a = spion(ABDECKUNG);
  vi.resetModules();
  const MOCKS = {
    "../../diagnose/gate-sweep.json": () => ({ default: g.proxy }),
    "../../diagnose/seiten-abdeckung.json": () => ({ default: a.proxy }),
    "../../i18n.js": async (orig) => { const m = await orig(); return { ...m, tt: huelle("tt", m.tt) }; },
    "../../lib/dates.js": async (orig) => { const m = await orig(); return { ...m, berlinZeit: huelle("berlinZeit", m.berlinZeit) }; },
    "../../lib/format.js": async (orig) => { const m = await orig(); return { ...m, clean: huelle("clean", m.clean) }; },
    "../../modules/gemeinsam/JosanWahl.jsx": async (orig) => {
      const m = await orig();
      const W = (props) => {
        NICHT_LESER.aufrufe.JosanWahl = (NICHT_LESER.aufrufe.JosanWahl || 0) + 1;
        for (const [k, v] of Object.entries(props)) pruefeWert(`JosanWahl › ${k}`, v);
        return createElement(m.default, props);
      };
      NICHT_LESER.huellen.JosanWahl = W;
      return { ...m, default: W };
    },
  };
  for (const [pfad, f] of Object.entries(MOCKS)) vi.doMock(pfad, f);
  try {
    const L = await import("../../modules/diagnose/registerLaden.js");
    const r = await L.registerLaden();
    expect(r.gate).toBe(g.proxy);
    expect(r.abdeckung).toBe(a.proxy);
    const M = await import("../../modules/diagnose/components/GateSweepTafel.jsx");
    const S = await import("../../modules/diagnose/sammler.js");
    return { g, a, M, S };
  } finally {
    for (const pfad of Object.keys(MOCKS)) vi.doUnmock(pfad);
    vi.resetModules();
  }
})());

/** Le texte tel que React l'écrit dans le HTML. */
const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
/** La cellule en gras d'une ligne du tableau : la porte (GateSweep), la fonction (SeitenAbdeckung). */
const ZEILENKOPF = /<td><b>([^<]*)<\/b><\/td>/g;
/** Une vue : seules les lignes que le tableau MONTRE passent sous Proxy (les autres lignes ne sont lues
 *  que par le filtre, les compteurs et les listes, que la Tafel et les détails lisent à l'identique :
 *  les sondes tout sous Proxy le vérifient). Le rendu montre, dans l'ordre, exactement ces lignes-là. */
function ansicht(s, liste, gefiltert, render, was, kopf) {
  const gezeigt = gefiltert.slice(0, MAX_ZEILEN);
  let h = "";
  s.mitZeilen(liste, gezeigt, () => { h = render(); });
  expect((h.match(/<tr>/g) || []).length, `${was} : les lignes montrées`).toBe(gezeigt.length ? gezeigt.length + 1 : 0);
  expect([...h.matchAll(ZEILENKOPF)].map((m) => m[1]), `${was} : ces lignes-là`).toEqual(gezeigt.map((x) => esc(kopf(x))));
  if (gefiltert.length > MAX_ZEILEN) expect(h, was).toContain(`… ${gefiltert.length - MAX_ZEILEN} weitere`);
  return h;
}
const torDetail = (M, gate, porte) => {
  const h = html(createElement(M.GateSweep, { gate, start: { modul: NIEMAND, detail: porte } }));
  expect(h, porte).toContain(`data-tor="`);
  return h;
};
const funktionDetail = (M, abdeckung, anker) => {
  const h = html(createElement(M.SeitenAbdeckung, { abdeckung, start: { profil: NIEMAND, detail: anker } }));
  expect(h, anker).toContain("data-funktion=");
  return h;
};

// ------------------------------------------------------------
//  LES PASSES : chacune une fois par fichier, quel que soit le test qui la
//  demande en premier (`-t` compris). Les relevés s'additionnent.
// ------------------------------------------------------------
const TEILE = {};
const teil = (name, f) => TEILE[name] || (TEILE[name] = f());
const tafelPasse = () => teil("tafel", async () => {
  const { M } = await umgebung();
  const t = html(createElement(M.default));
  expect(t).not.toContain("Register wird geladen");
  expect(t).toContain("GATE SWEEP");
  expect(t).toContain("SEITEN-ABDECKUNG");
  return t.length;
});
const gateAnsichtenPasse = (familie) => teil(`gate-${familie}`, async () => {
  const { g, M } = await umgebung();
  let n = 0;
  for (const start of gateAnsichten(GATE)[familie]) {
    ansicht(g, GATE.tore, toreFiltern(GATE.tore, GATE.kontrollen, start), () => html(createElement(M.GateSweep, { gate: g.proxy, start })), JSON.stringify(start), (t) => t.porte);
    n++;
  }
  return n;
});
const gateDetailPasse = () => teil("gate-details", async () => {
  const { g, M, S } = await umgebung();
  let n = 0;
  for (const t of GATE.tore) {
    expect(g.mitZeilen(GATE.tore, [t], () => torDetail(M, g.proxy, t.porte)), `${t.porte} lue sous Proxy`).toBeGreaterThan(0);
    n++;
  }
  // La diagnose ⑥, le chemin de DiagnoseView (l. 542-543) ; ce qu'elle rend part vers lib/diagnose.js.
  SECHS.aktionen = S.aktionenFuerDiagnose(g.proxy);
  SECHS.aktionenQuelle = S.aktionenQuelleFuerDiagnose(g.proxy);
  const d = diagnose(S.diagnoseDaten({ aktionen: SECHS.aktionen, aktionenQuelle: SECHS.aktionenQuelle }));
  expect((d.befunde || []).some((b) => b.pruefung === "aktionen_ohne_verlauf")).toBe(true);
  return n;
});
const abdeckungPasse = () => teil("abdeckung", async () => {
  const { a, M } = await umgebung();
  const n = { ansichten: 0, details: 0 };
  for (const start of abdeckungAnsichten(ABDECKUNG)) {
    ansicht(a, ABDECKUNG.zeilen, funktionenFiltern(ABDECKUNG.zeilen, start), () => html(createElement(M.SeitenAbdeckung, { abdeckung: a.proxy, start })), JSON.stringify(start), (z) => z.funktion);
    n.ansichten++;
  }
  for (const z of ABDECKUNG.zeilen) {
    expect(a.mitZeilen(ABDECKUNG.zeilen, [z], () => funktionDetail(M, a.proxy, z.anker)), `${z.anker} lue sous Proxy`).toBeGreaterThan(0);
    n.details++;
  }
  return n;
});
const allePassen = async () => {
  await tafelPasse(); await gateAnsichtenPasse("ohneModul"); await gateAnsichtenPasse("proModul"); await gateDetailPasse(); await abdeckungPasse();
  return umgebung();
};

// ------------------------------------------------------------
//  ② LE GARDE STATIQUE. Les lecteurs, lus par @babel/parser et parcourus
//  par @babel/traverse (comme n464 et les audits de la maison) : chaque nom
//  y est rattaché à SA LIAISON (la déclaration ou le paramètre qui le lie),
//  jamais à son seul texte.
// ------------------------------------------------------------
const traverse = traverseModule.default || traverseModule;
const VISITE = BT.VISITOR_KEYS || BT.default.VISITOR_KEYS;
const AST = (code) => parse(code, { sourceType: "module", plugins: ["jsx"] });
const eben = (s) => s.replace(/\s+/g, " ").trim();
const LISTEN = { GATE_WURZEL_WEG, GATE_TOR_WEG, ZELLE_WEG, ABDECKUNG_WURZEL_WEG, ZEILE_WEG, FOLGE_ZELLE_WEG, QUELLE_WEG };

// ------------------------------------------------------------
//  ② CE QUE LA PROJECTION RETIRE, MESURÉ — pas lu dans ses listes. Le
//  transform du plugin, appliqué au texte des registres réels et à un
//  SQUELETTE (chaque tableau réduit à un élément qui réunit tous les siens,
//  chaque objet complété de chaque clé que les deux registres connaissent) :
//  à chaque niveau (« tore.[].kontrollen.AUDIT.banc »), les clés du complet
//  que le servi n'a plus. Une liste changée, un niveau de plus se voient
//  ici, et ② les lit à travers WEG ; un autre changement du plugin, s'il
//  change ce que le plugin rend pour l'une de ces deux entrées — pas s'il
//  dépend d'une valeur qu'aucune ne porte (P01, dans « NON COUVERT »).
// ------------------------------------------------------------
/** Le complet contre le servi : les niveaux où se tient un objet, et les clés retirées à chacun. */
function vergleiche(voll, servi, reg, entfernt, niveaus, pfad = "") {
  if (!istObjekt(voll)) return;
  if (Array.isArray(voll)) {
    for (let i = 0; i < voll.length; i++) vergleiche(voll[i], istObjekt(servi) ? servi[i] : undefined, reg, entfernt, niveaus, pfad ? `${pfad}.[]` : "[]");
    return;
  }
  const n = `${reg}:${pfad}`;
  if (niveaus) niveaus.add(n);
  for (const k of Object.keys(voll)) {
    if (!istObjekt(servi) || Array.isArray(servi) || !(k in servi)) { if (!entfernt.has(n)) entfernt.set(n, new Set()); entfernt.get(n).add(k); continue; }
    vergleiche(voll[k], servi[k], reg, entfernt, niveaus, pfad ? `${pfad}.${k}` : k);
  }
}
const SCHLUESSEL = new Set(Object.values(LISTEN).flat());
for (const w of [GATE, ABDECKUNG]) {
  const stapel = [w];
  while (stapel.length) {
    const o = stapel.pop();
    if (Array.isArray(o)) { for (const x of o) if (istObjekt(x)) stapel.push(x); continue; }
    for (const k of Object.keys(o)) { SCHLUESSEL.add(k); if (istObjekt(o[k])) stapel.push(o[k]); }
  }
}
const verschmelze = (a, b) => (Array.isArray(a) && Array.isArray(b) ? a.concat(b)
  : istObjekt(a) && istObjekt(b) && !Array.isArray(a) && !Array.isArray(b)
    ? Object.keys(b).reduce((c, k) => { c[k] = k in c ? verschmelze(c[k], b[k]) : b[k]; return c; }, { ...a })
    : istObjekt(a) ? a : b);
const skelett = (o) => {
  if (Array.isArray(o)) { const xs = o.filter(istObjekt); return xs.length ? [skelett(xs.reduce(verschmelze))] : o.slice(0, 1); }
  if (!istObjekt(o)) return o;
  const c = {};
  for (const k of Object.keys(o)) c[k] = skelett(o[k]);
  for (const k of SCHLUESSEL) if (!(k in c)) c[k] = "∅";
  return c;
};
const servi = (o, rel) => JSON.parse(registerProjektionPlugin().transform(JSON.stringify(o), join(ROOT, rel)).code);
const ENTFERNT = new Map();   // « gate:tore.[] » → les clés que la projection y retire
const NIVEAUS = new Set();    // chaque niveau où les registres réels portent un objet
vergleiche(GATE, G_BUILD, "gate", ENTFERNT, NIVEAUS);
vergleiche(ABDECKUNG, A_BUILD, "abd", ENTFERNT, NIVEAUS);
const G_SKELETT = skelett(GATE);
const A_SKELETT = skelett(ABDECKUNG);
vergleiche(G_SKELETT, servi(G_SKELETT, "src/diagnose/gate-sweep.json"), "gate", ENTFERNT, null);
vergleiche(A_SKELETT, servi(A_SKELETT, "src/diagnose/seiten-abdeckung.json"), "abd", ENTFERNT, null);
const WEG = new Map();   // clé → les niveaux où la projection la retire (mesuré)
for (const [niveau, ks] of ENTFERNT) for (const k of ks) WEG.set(k, [...(WEG.get(k) || []), niveau]);
const kurz = (niveaus) => [...new Set(niveaus.map((n) => n.replace(/(kontrollen|folgen)\.[^.]+/g, "$1.*")))].join(", ");
const globRe = (g) => new RegExp(`^${g.replace(/[.[\]]/g, "\\$&").replace(/\*/g, "[^.]+")}$`);
/** Ce que disent les listes exportées : chacune, au niveau où le plugin l'applique. */
const REGELN = [
  ["gate:", "GATE_WURZEL_WEG"], ["gate:quellenLauf4.*", "QUELLE_WEG"], ["gate:tore.[]", "GATE_TOR_WEG"],
  ["gate:tore.[].kontrollen.*.banc", "ZELLE_WEG"], ["gate:tore.[].kontrollen.*.ecran", "ZELLE_WEG"],
  ["abd:", "ABDECKUNG_WURZEL_WEG"], ["abd:quellenLauf4.*", "QUELLE_WEG"], ["abd:zeilen.[]", "ZEILE_WEG"],
  ["abd:zeilen.[].banc", "ZELLE_WEG"], ["abd:zeilen.[].ecran", "ZELLE_WEG"],
  ["abd:zeilen.[].folgen.*.banc", "FOLGE_ZELLE_WEG"], ["abd:zeilen.[].folgen.*.ecran", "FOLGE_ZELLE_WEG"],
];

/** Les lecteurs. De sammler.js, les deux fonctions de la diagnose ⑥ seulement (le reste du fichier lit
 *  d'autres sources ; ce qu'elles appellent hors d'elles est épinglé plus bas). */
const LESER = {
  "registerLaden.js": { pfad: "src/modules/diagnose/registerLaden.js" },
  "GateSweepTafel.jsx": { pfad: "src/modules/diagnose/components/GateSweepTafel.jsx" },
  "registerSpalten.js": { pfad: "src/modules/diagnose/registerSpalten.js" },
  "sammler.js": { pfad: "src/modules/diagnose/sammler.js", nur: ["aktionenFuerDiagnose", "aktionenQuelleFuerDiagnose"] },
};
const leserQuellen = () => Object.fromEntries(Object.entries(LESER).map(([n, l]) => [n, lies(l.pfad)]));

/** Les fonctions qui rendent un sous-ensemble de leur premier argument (registerSpalten.js, lu ici). */
const TEILMENGE = new Set(["toreFiltern", "funktionenFiltern"]);
/** Une expression dont le TEXTE fixe déjà le niveau : sa provenance ne change rien, on ne la remonte pas. */
const NIVEAU = [
  ["preuve", /^\(?\w+(?: && \w+)?\.beweis\)? \|\| \{\}$/],                                       // l'intérieur d'une preuve : aucune liste n'y touche
  ["contrôle", /^(?:\w+\.kontrollen\[\w+\]|\(\w+\.kontrollen \|\| \{\}\)\.\w+) \|\| (?:\{\}|null)$/], // kontrollen[K] : aucune liste n'agit à ce niveau
];
/** Ce qui énumère un objet (ses clés) : une copie, un export, un journal. */
const AUFZAEHLUNG = /^(?:Object\.(?:keys|values|entries|assign|fromEntries|getOwnPropertyNames|getOwnPropertyDescriptors|getOwnPropertySymbols)|JSON\.stringify|structuredClone|Reflect\.(?:ownKeys|get|has|getOwnPropertyDescriptor))$/;

/** Ce que ② relève d'un lecteur : les accès à une clé retirée (avec la liaison de leur receveur), les clés en
 *  chaîne nue, les accès calculés (avec la liaison de leur clé), les énumérations, ce qu'il importe, chaque
 *  mention d'une globale (avec ce qui la reçoit), chaque étalement ou reste, chaque nom de propriété qu'il
 *  lit ou passe (son vocabulaire), les `style`, les composants importés, la provenance de chaque receveur
 *  d'une clé retirée, et, pour ⑥, ce qui sort : chaque feuille de ce que la fonction rend. */
function releve(datei, code, nur) {
  const ast = AST(code);
  const src = (n) => eben(code.slice(n.start, n.end));
  const name = (f) => {
    const n = f.node; const par = f.parentPath;
    if (n.id && n.id.name) return n.id.name;
    if (par.isVariableDeclarator() && par.node.id.type === "Identifier") return par.node.id.name;
    if ((par.isCallExpression() || par.isOptionalCallExpression()) && par.node.arguments.includes(n)) return src(par.node.callee);
    if (par.isJSXExpressionContainer() && par.parentPath.isJSXAttribute()) return `${par.parentPath.node.name.name}={…}`;
    return "(…)";
  };
  /** La fonction NOMMÉE qui contient p (un rappel se range sous la sienne). */
  const benannt = (p) => {
    for (let f = p.isFunction() ? p : p.getFunctionParent(); f; f = f.parentPath.getFunctionParent()) {
      if (f.node.id && f.node.id.name) return f.node.id.name;
      if (f.parentPath.isVariableDeclarator() && f.parentPath.node.id.type === "Identifier") return f.parentPath.node.id.name;
    }
    return "(module)";
  };
  const wo = (p) => `${datei}#${benannt(p)}`;
  const drin = (p) => {
    if (!nur) return true;
    const top = p.findParent((q) => q.isFunctionDeclaration() && q.parentPath.isExportNamedDeclaration());
    return !!top && nur.includes(top.node.id.name);
  };
  const params = (f) => f.node.params.map(src).join(", ");
  /** La liaison d'un identifiant : sa déclaration, son paramètre (avec sa fonction), son import, ou « global ». */
  const liaison = (idp) => {
    const n = idp.node.name;
    const b = idp.scope.getBinding(n);
    if (!b) return `global ${n}`;
    if (b.kind === "module") return `import ${n} from ${src(b.path.parentPath.node.source)}`;
    if (b.path.isVariableDeclarator()) {
      const loop = b.path.parentPath.parentPath;
      if (!b.path.node.init && (loop.isForOfStatement() || loop.isForInStatement())) return `for (${b.kind} ${src(b.path.node.id)} ${loop.isForOfStatement() ? "of" : "in"} ${src(loop.node.right)})`;
      return `${b.kind} ${src(b.path.node)}`;
    }
    if (b.kind === "param") { const f = b.path.isFunction() ? b.path : b.path.findParent((q) => q.isFunction()); return `${name(f)}(${params(f)})`; }
    if (b.kind === "hoisted") return `function ${n}`;
    return `${b.kind} ${n}`;
  };
  const wurzel = (p) => { let r = p; while (r.isMemberExpression() || r.isOptionalMemberExpression()) r = r.get("object"); return r; };
  const beschreibe = (p) => {
    const r = wurzel(p);
    if (r.isIdentifier()) return liaison(r);
    if (r.isCallExpression() || r.isOptionalCallExpression()) return `${src(r.node.callee)}(…)`;
    return `(${r.type})`;
  };
  const schluessel = (n) => (!n.computed && n.property.type === "Identifier" ? n.property.name
    : n.computed && n.property.type === "StringLiteral" ? n.property.value
      : n.computed && n.property.type === "TemplateLiteral" && !n.property.expressions.length ? n.property.quasis[0].value.cooked : null);
  /** Le paramètre ou la déclaration qui porte une déstructuration. */
  const besitzer = (p) => {
    let q = p;
    while (q.parentPath && (q.parentPath.isObjectProperty() || q.parentPath.isObjectPattern() || q.parentPath.isArrayPattern()
      || q.parentPath.isAssignmentPattern() || q.parentPath.isRestElement())) q = q.parentPath;
    const par = q.parentPath;
    if (par.isFunction()) return `${name(par)}(${params(par)})`;
    if (par.isVariableDeclarator()) return `${par.parentPath.node.kind} ${src(par.node)}`;
    return `(${par.type}) ${src(par.node)}`;
  };
  /** Ce qui reçoit une mention d'une globale : l'appel qu'elle fait, l'appel qui la reçoit, ou son parent. */
  const erwaehnung = (p) => {
    let e = p;
    while ((e.parentPath.isMemberExpression() || e.parentPath.isOptionalMemberExpression()) && e.parentPath.node.object === e.node) e = e.parentPath;
    const par = e.parentPath;
    if ((par.isCallExpression() || par.isOptionalCallExpression() || par.isNewExpression()) && par.node.callee === e.node) return src(par.node);
    if ((par.isCallExpression() || par.isOptionalCallExpression() || par.isNewExpression()) && par.node.arguments.includes(e.node)) {
      const c = par.node.callee;
      const kopf = (c.type === "MemberExpression" || c.type === "OptionalMemberExpression") && !c.computed ? `….${c.property.name}` : src(c);
      return `${kopf}(${par.node.arguments.map((a) => (a === e.node ? src(a) : "…")).join(", ")})`;
    }
    return `${src(e.node)} ⟶ (${par.type}) ${src(par.node)}`;
  };

  const aus = {
    zugriffe: [], nackt: [], berechnet: new Set(), aufzaehlung: [], importe: new Set(), globale: new Set(), herkunft: new Set(),
    erwaehnung: [], spreizung: [], vokabular: new Set(), stil: [], anNichtLeser: [], ausgabe: { sicher: [], unsicher: [] },
  };

  // --- La provenance d'un receveur : la chaîne de ses liaisons jusqu'à une racine.
  /** Les sources de données d'une expression : la tige d'une chaîne de membres, d'un appel de méthode, d'un filtre. */
  const stamm = (p) => {
    if (!p || !p.node) return [];
    if (p.isIdentifier()) return [p];
    if (p.isMemberExpression() || p.isOptionalMemberExpression()) return stamm(p.get("object"));
    if (p.isCallExpression() || p.isOptionalCallExpression()) {
      const c = p.get("callee");
      if (c.isMemberExpression() || c.isOptionalMemberExpression()) return stamm(c.get("object"));
      if (c.isIdentifier() && c.node.name === "useMemo") return stamm(p.get("arguments")[0].get("body"));
      if (c.isIdentifier() && TEILMENGE.has(c.node.name)) return stamm(p.get("arguments")[0]);
      return [{ ende: `${src(c.node)}(…)` }];
    }
    if (p.isConditionalExpression()) return [...stamm(p.get("consequent")), ...stamm(p.get("alternate"))];
    if (p.isLogicalExpression()) return [...stamm(p.get("left")), ...stamm(p.get("right"))];
    if (p.isArrayExpression()) return p.get("elements").flatMap((e) => stamm(e.isSpreadElement() ? e.get("argument") : e));
    if (p.isObjectExpression()) return p.get("properties").flatMap((e) => (e.isSpreadElement() ? stamm(e.get("argument")) : e.isObjectProperty() ? stamm(e.get("value")) : []));
    if (p.isJSXExpressionContainer()) return stamm(p.get("expression"));
    return [];   // un littéral : rien du registre
  };
  const gesehen = new Set();
  const glied = (ort, text, e0) => {
    const e = e0 && e0.node && e0.isJSXExpressionContainer() ? e0.get("expression") : e0;
    const t = e && e.node ? src(e.node) : null;
    const nv = t !== null ? NIVEAU.find(([, re]) => re.test(t)) : null;
    aus.herkunft.add(`${ort} : ${text}${nv ? ` ▪ ${nv[0]}` : ""}`);
    if (t !== null && !nv) for (const y of stamm(e)) verfolge(y);
  };
  const verfolge = (x) => {
    if (x.ende) { aus.herkunft.add(`= ${x.ende}`); return; }
    const b = x.scope.getBinding(x.node.name);
    if (!b) { aus.herkunft.add(`= global ${x.node.name}`); return; }
    if (gesehen.has(b)) return;
    gesehen.add(b);
    if (b.kind === "module") { aus.herkunft.add(`= ${liaison(x)}`); return; }
    if (b.path.isVariableDeclarator()) {
      const loop = b.path.parentPath.parentPath;
      glied(wo(b.path), liaison(x), b.path.node.init ? b.path.get("init") : (loop.isForOfStatement() ? loop.get("right") : null));
      return;
    }
    if (b.kind !== "param") { aus.herkunft.add(`${wo(b.path)} : ${liaison(x)}`); return; }
    const f = b.path.isFunction() ? b.path : b.path.findParent((q) => q.isFunction());
    const idx = f.node.params.findIndex((pp) => pp.start <= b.identifier.start && b.identifier.end <= pp.end);
    const pp = f.get("params")[idx];
    const fname = f.node.id ? f.node.id.name : f.parentPath.isVariableDeclarator() ? f.parentPath.node.id.name : null;
    if (!fname && (f.parentPath.isCallExpression() || f.parentPath.isOptionalCallExpression())) {   // un rappel : la liste qu'il parcourt
      glied(wo(f.parentPath), `${name(f)}(${params(f)})`, f.parentPath.get("callee"));
      return;
    }
    // Une prop déstructurée : son nom, et sa valeur par défaut.
    let prop = null; let dflt = null;
    if (pp && pp.isObjectPattern()) {
      const o = pp.get("properties").find((q) => q.isObjectProperty() && q.node.value.start <= b.identifier.start && b.identifier.end <= q.node.value.end);
      if (o) { prop = o.node.key.name; if (o.get("value").isAssignmentPattern()) dflt = o.get("value.right"); }
    }
    aus.herkunft.add(`${wo(f)} : ${fname}(${params(f)})`);
    if (dflt) glied(wo(f), `défaut ${src(dflt.node)}`, dflt);
    if (f.parentPath.isExportNamedDeclaration() || f.parentPath.isExportDefaultDeclaration()) aus.herkunft.add(`${wo(f)} : export ${fname}`);
    const fb = fname ? f.parentPath.scope.getBinding(fname) : null;
    for (const r of fb ? fb.referencePaths : []) {
      if (r.isExportNamedDeclaration() || r.isExportDefaultDeclaration()) continue;
      const par = r.parentPath;
      if (par.isJSXClosingElement()) continue;
      if (par.isJSXOpeningElement()) {
        const etale = par.node.attributes.some((at) => at.type === "JSXSpreadAttribute") ? " {…}" : "";
        const at = par.get("attributes").find((q) => q.isJSXAttribute() && q.node.name.name === prop);
        glied(wo(par), `<${fname} ${prop}=${at ? src(at.node.value) : "∅"}${etale}>`, at ? at.get("value") : null);
      } else if ((par.isCallExpression() || par.isOptionalCallExpression()) && par.node.callee === r.node) {
        glied(wo(par), `${fname}(${par.node.arguments.map((q, i) => (i === idx ? src(q) : "…")).join(", ")})`, par.get("arguments")[idx] || null);
      } else aus.herkunft.add(`${wo(r)} : ${fname} passé tel quel (${par.type})`);
    }
  };

  // --- ⑥ : ce qui SORT de la fonction, feuille à feuille.
  /** Ce qu'une fonction rend : ses `return` (pas ceux des fonctions qu'elle contient), ou le corps d'une flèche. */
  const rueckgaben = (f) => {
    const b = f.get("body");
    if (!b.isBlockStatement()) return [b];
    const r = [];
    f.traverse({ Function(q) { q.skip(); }, ReturnStatement(q) { r.push(q.get("argument")); } });
    return r;
  };
  /** Une feuille sûre est une valeur simple, qui ne peut porter aucun objet du registre : un littéral, un gabarit,
   *  une comparaison, un opérateur, clean(…) (lib/format.js : toujours une chaîne), son .slice(…). Un objet ou un
   *  tableau n'est sûr qu'écrit à même la sortie, et fait de feuilles sûres ; .map(f) rend les sorties de f.
   *  Tout le reste (un membre, une fonction, un accesseur, un étalement, un appel, un paramètre) ne l'est pas. */
  const ausgabe = (p, ort, ziel, vu = new Set(), nurEinfach = false) => {
    const n = p.node;
    const t = n ? src(n) : "(rien)";
    const ja = () => { ziel.sicher.push(`${ort} : ${t}`); };
    const nein = (warum) => { ziel.unsicher.push(`${ort} : ${t} — ${warum}`); };
    if (!n) return ja();
    switch (n.type) {
      case "StringLiteral": case "NumericLiteral": case "BooleanLiteral": case "NullLiteral": case "BigIntLiteral":
      case "TemplateLiteral": case "BinaryExpression": return ja();
      case "UnaryExpression": return n.operator === "delete" ? nein("delete") : ja();
      case "LogicalExpression": ausgabe(p.get("left"), ort, ziel, vu, nurEinfach); return ausgabe(p.get("right"), ort, ziel, vu, nurEinfach);
      case "ConditionalExpression": ausgabe(p.get("consequent"), ort, ziel, vu, nurEinfach); return ausgabe(p.get("alternate"), ort, ziel, vu, nurEinfach);
      case "SequenceExpression": { const e = p.get("expressions"); return ausgabe(e[e.length - 1], ort, ziel, vu, nurEinfach); }
      case "ObjectExpression":
        if (nurEinfach) return nein("un objet passé par un nom (il peut changer avant de sortir)");
        for (const q of p.get("properties")) {
          if (q.isObjectProperty() && !q.node.computed && (q.node.key.type === "Identifier" || q.node.key.type === "StringLiteral")) {
            ausgabe(q.get("value"), `${ort}.${q.node.key.type === "Identifier" ? q.node.key.name : q.node.key.value}`, ziel, vu);
          } else nein(`${q.type}${q.node.kind ? ` ${q.node.kind}` : ""}${q.node.computed ? " calculée" : ""}`);
        }
        return undefined;
      case "ArrayExpression":
        if (nurEinfach) return nein("un tableau passé par un nom (il peut changer avant de sortir)");
        for (const q of p.get("elements")) if (q.node) { if (q.isSpreadElement()) nein("étalement"); else ausgabe(q, `${ort}[]`, ziel, vu); }
        return undefined;
      case "CallExpression": {
        const c = p.get("callee");
        if (c.isIdentifier({ name: "clean" })) {
          const b = c.scope.getBinding("clean");
          if (b && b.kind === "module" && b.path.parentPath.node.source.value === "../../lib/format.js") return ja();
        }
        if (c.isMemberExpression() && !c.node.computed && c.node.property.name === "slice") return ausgabe(c.get("object"), ort, ziel, vu, nurEinfach);
        if (!nurEinfach && c.isMemberExpression() && !c.node.computed && c.node.property.name === "map" && n.arguments.length === 1) {
          const f = p.get("arguments")[0];
          if (f.isArrowFunctionExpression() || f.isFunctionExpression()) { for (const r of rueckgaben(f)) ausgabe(r, `${ort}[]`, ziel, vu); return undefined; }
        }
        return nein("un appel");
      }
      case "Identifier": {
        const b = p.scope.getBinding(n.name);
        if (!b && n.name === "undefined") return ja();
        if (b && b.kind === "const" && b.path.isVariableDeclarator() && b.path.node.id.type === "Identifier" && b.path.node.init && !vu.has(b)) {
          vu.add(b);
          return ausgabe(b.path.get("init"), `${ort} ⟸ ${n.name}`, ziel, vu, true);
        }
        return nein(b ? `une liaison ${b.kind}` : "une globale");
      }
      default: return nein(n.type);
    }
  };

  traverse(ast, {
    "MemberExpression|OptionalMemberExpression"(p) {
      if (!drin(p)) return;
      const n = p.node; const k = schluessel(n);
      if (k !== null) aus.vokabular.add(k);
      if (k !== null && WEG.has(k)) {
        aus.zugriffe.push({ k, wo: wo(p), wer: src(n), bindung: beschreibe(p.get("object")) });
        for (const y of stamm(p.get("object"))) verfolge(y);
      } else if (n.computed && k === null && n.property.type !== "NumericLiteral") {
        aus.berechnet.add(`${wo(p)} : ${src(n)} ⟸ ${beschreibe(p.get("property"))}`);
      }
    },
    ObjectPattern(p) {
      if (!drin(p)) return;
      for (const q of p.get("properties")) {
        if (!q.isObjectProperty()) continue;
        const key = q.node.key;
        const k = !q.node.computed && key.type === "Identifier" ? key.name : key.type === "StringLiteral" ? key.value : null;
        if (k === null) { aus.berechnet.add(`${wo(p)} : { [${src(key)}] } ⟸ ${besitzer(p)}`); continue; }
        aus.vokabular.add(k);
        if (!WEG.has(k)) continue;
        aus.zugriffe.push({ k, wo: wo(p), wer: `{${k}}`, bindung: besitzer(p) });
        const v = q.get("value");
        const id = v.isAssignmentPattern() ? v.get("left") : v;
        if (id.isIdentifier()) verfolge(id);
      }
    },
    "StringLiteral|TemplateLiteral"(p) {
      if (!drin(p)) return;
      const v = p.isStringLiteral() ? p.node.value : !p.node.expressions.length ? p.node.quasis[0].value.cooked : null;
      if (v === null || !WEG.has(v)) return;
      const par = p.parentPath;
      if ((par.isMemberExpression() || par.isOptionalMemberExpression()) && par.node.property === p.node) return;   // un accès : relevé plus haut
      if (par.isObjectProperty() && par.node.key === p.node && par.parentPath.isObjectPattern()) return;           // une déstructuration : idem
      if (par.isImportDeclaration() || par.isExportNamedDeclaration() || par.isExportAllDeclaration()) return;
      aus.nackt.push(`${wo(p)} : ${src(p.node)}`);
    },
    "CallExpression|OptionalCallExpression"(p) {
      if (!drin(p)) return;
      const c = p.get("callee");
      if (AUFZAEHLUNG.test(src(c.node))) aus.aufzaehlung.push(`${wo(p)} : ${src(p.node)}`);
      if (c.isImport() && p.node.arguments[0]) aus.importe.add(`import(${src(p.node.arguments[0])})`);
      // Une fonction d'un non-lecteur (tt, clean, berlinZeit…) qui reçoit autre chose qu'un littéral : épinglé.
      const b = c.isIdentifier() ? p.scope.getBinding(c.node.name) : null;
      if (b && b.kind === "module" && !LESER_MODULE.has(src(b.path.parentPath.node.source)) && b.path.parentPath.node.source.value !== "react"
        && p.node.arguments.some((a) => a.type !== "StringLiteral" && a.type !== "NumericLiteral")) aus.anNichtLeser.push(`${wo(p)} : ${src(p.node)}`);
    },
    BinaryExpression(p) {   // `k in x` : une clé demandée, littérale (son nom entre au vocabulaire) ou calculée (épinglée)
      if (!drin(p) || p.node.operator !== "in") return;
      const l = p.get("left");
      if (l.isStringLiteral()) aus.vokabular.add(l.node.value);
      else aus.berechnet.add(`${wo(p)} : ${src(p.node)} ⟸ ${l.isIdentifier() ? liaison(l) : `(${l.node.type})`}`);
    },
    "SpreadElement|RestElement|JSXSpreadAttribute"(p) { if (drin(p)) aus.spreizung.push(`${wo(p)} : (${p.parentPath.type}) ${src(p.node)}`); },
    ForInStatement(p) { if (drin(p)) aus.aufzaehlung.push(`${wo(p)} : for (… in ${src(p.node.right)})`); },
    ImportDeclaration(p) {
      if (nur) return;
      aus.importe.add(`${src(p.node.source)} : ${p.node.specifiers.map((s) => (s.type === "ImportDefaultSpecifier" ? `default ${s.local.name}`
        : s.type === "ImportNamespaceSpecifier" ? `* as ${s.local.name}` : s.imported.name === s.local.name ? s.local.name : `${s.imported.name} as ${s.local.name}`)).join(", ")}`);
    },
    "ExportNamedDeclaration|ExportAllDeclaration"(p) { if (!nur && p.node.source) aus.importe.add(`export from ${src(p.node.source)}`); },
    ReferencedIdentifier(p) {
      if (!drin(p) || p.isJSXIdentifier()) return;
      const n = p.node.name;
      const b = p.scope.getBinding(n);
      if (!b) { aus.globale.add(n); aus.erwaehnung.push(`${wo(p)} : ${erwaehnung(p)}`); }
      else if (nur && b.kind === "module") aus.importe.add(`${n} ← ${src(b.path.parentPath.node.source)}`);
      else if (nur && !drin(b.path)) aus.importe.add(`${n} : ${b.kind} du module`);
    },
    JSXOpeningElement(p) {   // un composant : pris hors du fichier, il se lit comme un identifiant ; importé, ce qu'il reçoit est épinglé
      if (!drin(p) || p.node.name.type !== "JSXIdentifier" || !/^[A-Z]/.test(p.node.name.name)) return;
      const b = p.scope.getBinding(p.node.name.name);
      if (!b) { aus.globale.add(p.node.name.name); aus.erwaehnung.push(`${wo(p)} : <${p.node.name.name}>`); }
      else if (b.kind === "module") aus.anNichtLeser.push(`${wo(p)} : ${src(p.parentPath.node)}`);   // l'élément entier : ses attributs et ses enfants
    },
    JSXAttribute(p) {
      if (!drin(p)) return;
      const nm = p.node.name.type === "JSXNamespacedName" ? `${p.node.name.namespace.name}:${p.node.name.name.name}` : p.node.name.name;
      aus.vokabular.add(nm);
      if (nm === "style" || nm === "dangerouslySetInnerHTML") aus.stil.push(`${wo(p)} : ${src(p.node)}`);
    },
    FunctionDeclaration(p) {   // ⑥ : ce que rend chacune des deux fonctions
      if (!nur || !p.node.id || !nur.includes(p.node.id.name) || !p.parentPath.isExportNamedDeclaration()) return;
      for (const r of rueckgaben(p)) ausgabe(r, p.node.id.name, aus.ausgabe);
    },
  });
  return aus;
}

/** Les homonymes : un accès à une clé que la projection retire, mais sur un objet d'un AUTRE niveau que celui où
 *  elle la retire. Chacun est lié à SA LIAISON (fichier#fonction, accès, déclaration du receveur) et à son
 *  NIVEAU (« gate:tore.[] » ; props et état neuf ne sont pas le registre) : ② vérifie que la projection, mesurée,
 *  ne retire pas sa clé à ce niveau ; la provenance de ces liaisons est épinglée dans HERKUNFT (déclarations et
 *  sites d'appel, jamais une réaffectation : « NON COUVERT, À DESSEIN », H03) ; ① vérifie leur valeur aux
 *  chemins joués. */
const HOMONYME = [
  // [clé, fichier#fonction, accès, liaison du receveur, pourquoi, niveaux lus]
  ["tore", "GateSweepTafel.jsx#GateSweepInhalt", "gate.tore", "GateSweepInhalt({ gate, start = {} })",
    "la racine du Gate Sweep (provenance : useRegister) ; seul folgen[f].banc|ecran.tore, dans l'Abdeckung, est retiré", ["gate:"]],
  ["tore", "GateSweepTafel.jsx#SeitenAbdeckungInhalt", "offen.tore", "const offen = detail ? zeilen.find((z) => z.anker === detail) : null",
    "zeilen[].tore, les portes d'une fonction ; seul folgen[f].banc|ecran.tore est retiré", ["abd:zeilen.[]"]],
  ["tore", "sammler.js#aktionenFuerDiagnose", "registre.tore", "aktionenFuerDiagnose(registre)",
    "la racine du Gate Sweep, que DiagnoseView passe (recensement)", ["gate:"]],
  ["pdf", "GateSweepTafel.jsx#SeitenAbdeckungInhalt", "offen.pdf", "const offen = detail ? zeilen.find((z) => z.anker === detail) : null",
    "zeilen[].pdf ; seule la racine de l'Abdeckung perd pdf", ["abd:zeilen.[]"]],
  ["pdf", "GateSweepTafel.jsx#SeitenAbdeckungInhalt", "z.pdf", "gefiltert.slice(0, MAX_ZEILEN).map(z)",
    "zeilen[].pdf (gefiltert : funktionenFiltern de zeilen) ; seule la racine perd pdf", ["abd:zeilen.[]"]],
  ["quelle", "GateSweepTafel.jsx#SpaltenZaehler", "{quelle}", "SpaltenZaehler({ spalte, z, quelle })",
    "une prop, lue sur l'objet des props (jamais étalé : provenance) ; sa valeur est quellenLauf4.banc|ecran", ["props"]],
  ["quelle", "sammler.js#aktionenQuelleFuerDiagnose", "registre.quelle", "aktionenQuelleFuerDiagnose(registre)",
    "la racine du Gate Sweep garde sa quelle ; elle n'est retirée que de la racine de l'Abdeckung et de zeilen[]", ["gate:"]],
  ["grund", "GateSweepTafel.jsx#gespieltText", "b.grund", "const b = (c && c.beweis) || {}",
    "beweis.grund d'une cellule jouée (porte ou fonction) : aucune liste ne touche l'intérieur d'une preuve",
    ["gate:tore.[].kontrollen.*.*.beweis", "abd:zeilen.[].*.beweis"]],
  ["grund", "GateSweepTafel.jsx#GateSweepInhalt", "c.grund", "const c = offen.kontrollen[k] || {}",
    "kontrollen[K].grund, le motif de la lecture du code : aucune liste n'agit à ce niveau", ["gate:tore.[].kontrollen.*"]],
  ["grund", "GateSweepTafel.jsx#KontrollZellen", "c.grund", "KontrollZellen({ c, k, gruende })",
    "c = t.kontrollen[kontrolle] || {} (provenance) : kontrollen[K].grund", ["gate:tore.[].kontrollen.*"]],
  ["grund", "GateSweepTafel.jsx#zustandZusatz", "r.grund", "zustandZusatz(r)",
    "r est l'état neuf que rendent codeZustand, gespieltZustand, zellZustand et folgeZustand (provenance)", ["état"]],
  ["grund", "registerSpalten.js#gespieltZustand", "b.grund", "const b = c.beweis || {}",
    "beweis.grund d'une cellule jouée : aucune liste ne touche l'intérieur d'une preuve",
    ["gate:tore.[].kontrollen.*.*.beweis", "abd:zeilen.[].*.beweis"]],
  ["grund", "registerSpalten.js#folgeZustand", "b.grund", "const b = c.beweis || {}",
    "beweis.grund de la cellule de suite ; FOLGE_ZELLE_WEG retire c.grund, jamais b.grund", ["abd:zeilen.[].folgen.*.*.beweis"]],
  ["grund", "sammler.js#aktionenFuerDiagnose", "audit.grund", "const audit = (t.kontrollen || {}).AUDIT || null",
    "kontrollen.AUDIT.grund : aucune liste n'agit à ce niveau", ["gate:tore.[].kontrollen.AUDIT"]],
  ["n", "GateSweepTafel.jsx#Sec", "{n}", "Sec({ n, t, sub, children, kopf, anker })",
    "une prop (le numéro de la section), lue sur l'objet des props, jamais étalé ; la signature a gagné `anker` avec les ancres posées dans le code (64cd0067c1), d'où ce recalage", ["props"]],
  ["n", "GateSweepTafel.jsx#Laedt", "{n}", "Laedt({ n, t })",
    "une prop (le numéro de la section), lue sur l'objet des props, jamais étalé", ["props"]],
  // 14.11.2026 (K12 · le registre dit POURQUOI un contrôle n'est pas joué) — DEUX
  //  HOMONYMES DE PLUS, ET CE SONT DES HOMONYMES AU SENS STRICT : `warumText(w)` ne
  //  reçoit QUE `c.warum` (un seul appelant, GateSweepTafel.jsx:136), et ses champs
  //  vivent DANS cet objet. Les clés de même nom que la projection retire sont
  //  ailleurs : `gesten` à zeilen[] (ZEILE_WEG) et `grund` aux cellules de suite
  //  (FOLGE_ZELLE_WEG). Mesuré sur les registres réels : zeilen[].banc.warum.gesten
  //  188 → 188 et zeilen[].ecran.warum.grund 417 → 417 — rien ne tombe.
  ["gesten", "GateSweepTafel.jsx#warumText", "w.gesten", "warumText(w)",
    "warum.gesten (le nombre de gestes sans ligne de preuve) ; seul zeilen[].gesten est retiré, un autre niveau", ["abd:zeilen.[].*.warum"]],
  ["grund", "GateSweepTafel.jsx#warumText", "w.grund", "warumText(w)",
    "warum.grund (la phrase du « nicht spielbar ») ; seul folgen[f].banc|ecran.grund est retiré, un autre niveau", ["abd:zeilen.[].*.warum"]],
  ["ausgelassen", "GateSweepTafel.jsx#SeitenAbdeckungInhalt", "s.ausgelassen", "const s = abdeckung.summe",
    "summe.ausgelassen, le compteur de l'en-tête ; seul zeilen[].ausgelassen est retiré", ["abd:summe"]],
  ["brauchtStaging", "GateSweepTafel.jsx#SeitenAbdeckungInhalt", "s.brauchtStaging", "const s = abdeckung.summe",
    "summe.brauchtStaging, le compteur de l'en-tête ; seul zeilen[].brauchtStaging est retiré", ["abd:summe"]],
];
/** Les niveaux d'un homonyme où la projection, mesurée, retire sa clé (doit rester vide), et ceux qui n'existent pas. */
const homonymNiveau = ([k, wo, wer, , , niveaus]) => niveaus.flatMap((n) => {
  if (n === "props" || n === "état") return [];
  const re = globRe(n);
  const da = [...NIVEAUS].filter((x) => re.test(x));
  if (!da.length) return [`${wo} : ${wer} — le niveau ${n} n'existe pas dans les registres`];
  return [...ENTFERNT.keys()].filter((x) => re.test(x) && ENTFERNT.get(x).has(k)).map((x) => `${wo} : ${wer} — la projection retire ${k} au niveau ${x}, celui qu'il lit`);
});

/** Tout ce que ② relève des lecteurs donnés (les fichiers du disque, ou une copie mutée en mémoire ; un
 *  fichier inchangé n'est pas relu). */
const RELEVE = new Map();
function pruefe(quellen) {
  const r = {
    verboten: [], getroffen: new Set(), nackt: [], berechnet: [], aufzaehlung: [], herkunft: [], importe: {}, globale: {},
    erwaehnung: {}, spreizung: [], vokabular: {}, stil: [], anNichtLeser: [], ausgabe: { sicher: [], unsicher: [] },
  };
  for (const [datei, { nur }] of Object.entries(LESER)) {
    const schon = RELEVE.get(datei);
    const x = schon && schon.code === quellen[datei] ? schon.x : releve(datei, quellen[datei], nur);
    RELEVE.set(datei, { code: quellen[datei], x });
    for (const z of x.zugriffe) {
      const h = HOMONYME.find(([k, wo, wer, bindung]) => k === z.k && wo === z.wo && wer === z.wer && bindung === z.bindung);
      if (h) r.getroffen.add(h);
      else r.verboten.push(`${z.wo} : ${z.wer} ⟸ ${z.bindung} (retirée : ${kurz(WEG.get(z.k))})`);
    }
    r.nackt.push(...x.nackt);
    r.berechnet.push(...x.berechnet);
    r.aufzaehlung.push(...x.aufzaehlung);
    r.herkunft.push(...x.herkunft);
    r.importe[datei] = [...x.importe].sort();
    r.globale[datei] = [...x.globale].sort();
    for (const e of x.erwaehnung) r.erwaehnung[e] = (r.erwaehnung[e] || 0) + 1;
    r.spreizung.push(...x.spreizung);
    r.vokabular[datei] = [...x.vokabular].sort();
    r.stil.push(...x.stil);
    r.anNichtLeser.push(...x.anNichtLeser);
    r.ausgabe.sicher.push(...x.ausgabe.sicher);
    r.ausgabe.unsicher.push(...x.ausgabe.unsicher);
  }
  for (const k of ["verboten", "nackt", "berechnet", "aufzaehlung", "herkunft"]) r[k] = [...new Set(r[k])].sort();
  for (const k of ["spreizung", "stil"]) r[k].sort();
  r.anNichtLeser = [...new Set(r.anNichtLeser)].sort();   // ce qui part : un même texte, au même endroit, ne part pas autrement
  r.erwaehnung = Object.fromEntries(Object.entries(r.erwaehnung).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  return r;
}

/** Ce que ② compare d'un relevé à l'autre : chaque liste épinglée (de ⑥, ce qui sort sans être sûr). */
const EPINGLE = ["verboten", "nackt", "berechnet", "aufzaehlung", "herkunft", "importe", "erwaehnung", "spreizung", "vokabular", "stil", "anNichtLeser", "ausgabe"];
const wert = (r, k) => JSON.stringify(k === "ausgabe" ? r.ausgabe.unsicher : r[k]);
/** ② sur une copie EN MÉMOIRE des lecteurs où `datei` reçoit ces mutations, chacune à un point présent une fois. */
function mutiert(echt, datei, aenderungen) {
  let code = echt[datei];
  for (const [alt, neu] of aenderungen) {
    expect(code.split(alt).length - 1, `${datei} contient une fois le point de mutation ${alt.slice(0, 60)}`).toBe(1);
    code = code.replace(alt, () => neu);
  }
  return pruefe({ ...echt, [datei]: code });
}

// ------------------------------------------------------------
//  ② CE QUI EST ÉPINGLÉ. Toute différence rougit et se lit dans le diff :
//  un nouvel accès calculé, une provenance changée, un nouvel import.
// ------------------------------------------------------------
/** Les accès calculés des lecteurs, chacun avec la liaison de sa clé. CE QUI EST VÉRIFIÉ : le texte de chaque
 *  accès et la liaison de sa clé, rien de plus — un accès neuf, ou une clé liée autrement, rougit. CE QUI NE
 *  L'EST PAS (lu dans le code d'aujourd'hui) : les domaines des clés — ["banc", "ecran"] et FOLGEN_REIHE (des
 *  noms de colonne et de suite), K = gate.kontrollen, r.z / code.z (un état : gruen, rot, ohne, offen,
 *  blockiert), c.grund (un code de motif) ; SYMBOL, CHIP, ZIFFER et les compteurs `s` de registerSpalten ne
 *  sont pas le registre. Quand la clé est un PARAMÈTRE d'une aide (zeile[spalte] dans funktionZustand,
 *  f[spalte] et zeile.folgen[folge] dans folgeZustand, kontrolle[spalte] dans zellZustand…), ce qu'on lui
 *  passe aux sites d'appel n'est pas suivi : « NON COUVERT, À DESSEIN », H01. ① compare ce que ces accès
 *  lisent dans les états joués. */
const BERECHNET = [
  "GateSweepTafel.jsx#GateSweepInhalt : SYMBOL[code.z] ⟸ const code = codeZustand(c, k)",
  "GateSweepTafel.jsx#GateSweepInhalt : SYMBOL[r.z] ⟸ const r = gespieltZustand(c[sp])",
  "GateSweepTafel.jsx#GateSweepInhalt : SYMBOL[r.z] ⟸ const r = zellZustand(c, spalte, k)",
  "GateSweepTafel.jsx#GateSweepInhalt : SYMBOL[z] ⟸ [\"gruen\", \"rot\", \"blockiert\", \"ohne\", \"offen\"].map(z)",
  "GateSweepTafel.jsx#GateSweepInhalt : ZIFFER[i] ⟸ K.map(k, i)",
  "GateSweepTafel.jsx#GateSweepInhalt : c[sp] ⟸ [\"banc\", \"ecran\"].map(sp)",
  "GateSweepTafel.jsx#GateSweepInhalt : c[spalte] ⟸ const [spalte, setSpalte] = useState(start.spalte || \"code\")",
  "GateSweepTafel.jsx#GateSweepInhalt : gate.gruende[c.grund] ⟸ const c = offen.kontrollen[k] || {}",
  "GateSweepTafel.jsx#GateSweepInhalt : offen.kontrollen[k] ⟸ K.map(k, i)",
  "GateSweepTafel.jsx#GateSweepInhalt : t.kontrollen[k] ⟸ K.map(k)",
  "GateSweepTafel.jsx#GateSweepInhalt : t.kontrollen[kontrolle] ⟸ const [kontrolle, setKontrolle] = useState(start.kontrolle || \"\")",
  "GateSweepTafel.jsx#KontrollZellen : SYMBOL[code.z] ⟸ const code = codeZustand(c, k)",
  "GateSweepTafel.jsx#KontrollZellen : SYMBOL[r.z] ⟸ const r = gespieltZustand(c[sp])",
  "GateSweepTafel.jsx#KontrollZellen : c[sp] ⟸ [\"banc\", \"ecran\"].map(sp)",
  "GateSweepTafel.jsx#KontrollZellen : gruende[c.grund] ⟸ KontrollZellen({ c, k, gruende })",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : CHIP[r.z] ⟸ const r = funktionZustand(z, sp)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : SYMBOL[r.z] ⟸ const r = folgeZustand(offen, f, sp)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : SYMBOL[r.z] ⟸ const r = folgeZustand(z, f, spalte)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : SYMBOL[r.z] ⟸ const r = funktionZustand(offen, sp)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : SYMBOL[r.z] ⟸ const r = funktionZustand(z, sp)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : offen.folgen[f] ⟸ FOLGEN_REIHE.map(f)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : offen.folgen[f][sp] ⟸ [\"banc\", \"ecran\"].map(sp)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : offen[f] ⟸ FOLGEN_REIHE.map(f)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : offen[sp] ⟸ [\"banc\", \"ecran\"].map(sp)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : z[f] ⟸ FOLGEN_REIHE.map(f)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : z[sp] ⟸ [\"banc\", \"ecran\"].map(sp)",
  "registerSpalten.js#folgeZustand : f[spalte] ⟸ folgeZustand(zeile, folge, spalte)",
  "registerSpalten.js#folgeZustand : zeile.folgen[folge] ⟸ folgeZustand(zeile, folge, spalte)",
  "registerSpalten.js#funktionZustand : zeile[spalte] ⟸ funktionZustand(zeile, spalte)",
  "registerSpalten.js#torZustand : (tor.kontrollen || {})[k] ⟸ kontrollen.map(k)",
  "registerSpalten.js#toreFiltern : (t.kontrollen || {})[kontrolle] ⟸ toreFiltern(tore, kontrollen, { modul = \"\", kontrolle = \"\", spalte = \"code\", stand = \"\" } = {})",
  "registerSpalten.js#zaehleFunktionen : s[funktionZustand(z, spalte).z] ⟸ funktionZustand(…)",
  "registerSpalten.js#zaehleTore : (t.kontrollen || {})[k] ⟸ for (const k of kontrollen)",
  "registerSpalten.js#zaehleTore : s[zellZustand((t.kontrollen || {})[k], spalte, k).z] ⟸ zellZustand(…)",
  "registerSpalten.js#zellZustand : kontrolle[spalte] ⟸ zellZustand(kontrolle, spalte, k)",
];
/** La provenance des receveurs homonymes, jusqu'à leurs racines : useRegister / registerJetzt (les
 *  registres), un export (recensé plus bas), un état neuf (codeZustand…), ou un niveau que le texte fixe
 *  (▪ preuve, ▪ contrôle). Les sites d'appel y sont : une prop étalée y laisserait « {…} ». Une réaffectation
 *  du receveur (x = … après sa déclaration) n'y est pas : « NON COUVERT, À DESSEIN », H03. */
const HERKUNFT = [
  // 14.11.2026 (K12) — les sept provenances de `warumText` et de `gespieltText` :
  //  warumText ne reçoit que c.warum (un seul site d'appel), et gespieltText reçoit
  //  la cellule jouée de la colonne lue. Elles sont ajoutées parce que le
  //  « pourquoi » d'un non-joué est NEUF dans la Tafel, pas parce qu'une
  //  provenance aurait bougé.
  "= codeZustand(…)",
  "= folgeZustand(…)",
  "= gespieltZustand(…)",
  "= registerJetzt(…)",
  "= useRegister(…)",
  "= zellZustand(…)",
  "GateSweepTafel.jsx#GateSweep : <GateSweepInhalt gate={gate}>",
  "GateSweepTafel.jsx#GateSweep : <Laedt n=\"🚪\">",
  "GateSweepTafel.jsx#GateSweep : GateSweep({ gate = registerJetzt().gate, start = {} })",
  "GateSweepTafel.jsx#GateSweep : défaut registerJetzt().gate",
  "GateSweepTafel.jsx#GateSweep : export GateSweep",
  "GateSweepTafel.jsx#GateSweepInhalt : <KontrollZellen c={t.kontrollen[kontrolle] || {}}> ▪ contrôle",
  "GateSweepTafel.jsx#GateSweepInhalt : <Sec n=\"🚪\">",
  "GateSweepTafel.jsx#GateSweepInhalt : <SpaltenZaehler quelle={quellen && quellen.banc}>",
  "GateSweepTafel.jsx#GateSweepInhalt : <SpaltenZaehler quelle={quellen && quellen.ecran}>",
  "GateSweepTafel.jsx#GateSweepInhalt : GateSweepInhalt({ gate, start = {} })",
  "GateSweepTafel.jsx#GateSweepInhalt : const c = offen.kontrollen[k] || {} ▪ contrôle",
  "GateSweepTafel.jsx#GateSweepInhalt : const code = codeZustand(c, k)",
  "GateSweepTafel.jsx#GateSweepInhalt : const quellen = gate.quellenLauf4",
  "GateSweepTafel.jsx#GateSweepInhalt : const r = zellZustand(c, spalte, k)",
  "GateSweepTafel.jsx#GateSweepInhalt : gespieltText(c[sp])",
  "GateSweepTafel.jsx#GateSweepInhalt : zustandZusatz(code)",
  "GateSweepTafel.jsx#GateSweepInhalt : zustandZusatz(r)",
  "GateSweepTafel.jsx#KontrollZellen : KontrollZellen({ c, k, gruende })",
  "GateSweepTafel.jsx#KontrollZellen : const code = codeZustand(c, k)",
  "GateSweepTafel.jsx#KontrollZellen : gespieltText(c[sp])",
  "GateSweepTafel.jsx#KontrollZellen : zustandZusatz(code)",
  "GateSweepTafel.jsx#Laedt : <Sec n={n}>",
  "GateSweepTafel.jsx#Laedt : Laedt({ n, t })",
  "GateSweepTafel.jsx#Sec : Sec({ n, t, sub, children, kopf, anker })",
  "GateSweepTafel.jsx#SeitenAbdeckung : <Laedt n=\"📘\">",
  "GateSweepTafel.jsx#SeitenAbdeckung : <SeitenAbdeckungInhalt abdeckung={abdeckung}>",
  "GateSweepTafel.jsx#SeitenAbdeckung : SeitenAbdeckung({ abdeckung = registerJetzt().abdeckung, start = {} })",
  "GateSweepTafel.jsx#SeitenAbdeckung : défaut registerJetzt().abdeckung",
  "GateSweepTafel.jsx#SeitenAbdeckung : export SeitenAbdeckung",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : <Sec n=\"📘\">",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : <SpaltenZaehler quelle={quellen && quellen.banc}>",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : <SpaltenZaehler quelle={quellen && quellen.ecran}>",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : SeitenAbdeckungInhalt({ abdeckung, start = {} })",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : const gefiltert = useMemo(() => funktionenFiltern(zeilen, { profil, ergebnis, spalte, stand }), [zeilen, profil, ergebnis, spalte, stand])",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : const offen = detail ? zeilen.find((z) => z.anker === detail) : null",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : const quellen = abdeckung.quellenLauf4",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : const r = folgeZustand(offen, f, sp)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : const r = folgeZustand(z, f, spalte)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : const s = abdeckung.summe",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : const zeilen = abdeckung.zeilen",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : gefiltert.slice(0, MAX_ZEILEN).map(z)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : gespieltText(offen[sp])",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : gespieltText(z[sp])",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : zustandZusatz(r)",
  "GateSweepTafel.jsx#SpaltenZaehler : SpaltenZaehler({ spalte, z, quelle })",
  "GateSweepTafel.jsx#TafelInhalt : <GateSweep gate={gate}>",
  "GateSweepTafel.jsx#TafelInhalt : <SeitenAbdeckung abdeckung={abdeckung}>",
  "GateSweepTafel.jsx#TafelInhalt : const { gate, abdeckung } = useRegister()",
  "GateSweepTafel.jsx#gespieltText : const b = (c && c.beweis) || {} ▪ preuve",
  "GateSweepTafel.jsx#gespieltText : const r = gespieltZustand(c)",
  "GateSweepTafel.jsx#gespieltText : gespieltText(c)",
  "GateSweepTafel.jsx#gespieltText : warumText(c.warum)",
  "GateSweepTafel.jsx#gespieltText : zustandZusatz(r)",
  "GateSweepTafel.jsx#warumText : warumText(w)",
  "GateSweepTafel.jsx#zustandZusatz : zustandZusatz(r)",
  "registerSpalten.js#folgeZustand : const b = c.beweis || {} ▪ preuve",
  "registerSpalten.js#gespieltZustand : const b = c.beweis || {} ▪ preuve",
  "sammler.js#aktionenFuerDiagnose : aktionenFuerDiagnose(registre)",
  "sammler.js#aktionenFuerDiagnose : const audit = (t.kontrollen || {}).AUDIT || null ▪ contrôle",
  "sammler.js#aktionenFuerDiagnose : export aktionenFuerDiagnose",
  "sammler.js#aktionenQuelleFuerDiagnose : aktionenQuelleFuerDiagnose(registre)",
  "sammler.js#aktionenQuelleFuerDiagnose : export aktionenQuelleFuerDiagnose",
];
/** Ce que chaque lecteur importe. */
const IMPORTE = {
  "registerLaden.js": [
    "\"react\" : useEffect, useState",
    "import(\"../../diagnose/gate-sweep.json\")",
    "import(\"../../diagnose/seiten-abdeckung.json\")",
  ],
  "GateSweepTafel.jsx": [
    "\"../../../i18n.js\" : tt",
    "\"../../../lib/dates.js\" : berlinZeit",
    "\"../../gemeinsam/JosanWahl.jsx\" : default JosanWahl",
    "\"../registerLaden.js\" : registerJetzt, useRegister",
    "\"../registerSpalten.js\" : SYMBOL, FOLGEN_REIHE, staendeFuer, codeZustand, gespieltZustand, zellZustand, funktionZustand, folgeZustand, toreFiltern, funktionenFiltern, zaehleTore, zaehleFunktionen, beideGruen, beweisKurz, beweisLang, ohneGift",
    "\"react\" : memo, useMemo, useState",
  ],
  "registerSpalten.js": [],
  "sammler.js": [
    "clean ← \"../../lib/format.js\"",
  ],
};

/** Chaque mention d'une globale dans un lecteur, avec ce qui la reçoit, et combien de fois : une LISTE BLANCHE.
 *  Object, Reflect, JSON, globalThis… donnent les énumérations (Object.values passé en rappel, `const { values }
 *  = Object`, Object["values"](…)) : toute mention qui n'est pas celle-là, à cet endroit, rougit. */
const ERWAEHNUNG = [
  // [mention, fois, pourquoi]
  ["GateSweepTafel.jsx#GateSweepInhalt : new Set(gate.tore.map((t) => t.modul))", 1, "un Set des modules des portes : des chaînes, jamais les clés d'un objet"],
  ["GateSweepTafel.jsx#GateSweepInhalt : ….filter(Boolean)", 1, "les textes du titre d'une cellule (contrôle, colonne, état, motif, preuve) : Boolean ne reçoit que des chaînes"],
  ["GateSweepTafel.jsx#KontrollZellen : ….filter(Boolean)", 2, "les textes d'un titre (état, motif, preuve) : des chaînes"],
  ["GateSweepTafel.jsx#SeitenAbdeckungInhalt : String(s.quote)", 1, "summe.quote, un nombre, écrit avec une virgule"],
  ["GateSweepTafel.jsx#SeitenAbdeckungInhalt : new Set(zeilen.map((z) => z.profil))", 1, "un Set des profils des fonctions : des chaînes"],
  ["GateSweepTafel.jsx#SeitenAbdeckungInhalt : new Set(zeilen.map((z) => z.result))", 1, "un Set des résultats de la campagne : des chaînes"],
  // 14.11.2026 (K12) : 2 → 3. Le titre d'une cellule de fonction assemble
  //  maintenant aussi le « pourquoi » d'un non-joué (gespieltText → warumText).
  ["GateSweepTafel.jsx#SeitenAbdeckungInhalt : ….filter(Boolean)", 3, "les textes d'un titre (colonne, état, motif, attente, pourquoi) : des chaînes"],
  ["GateSweepTafel.jsx#SpaltenZaehler : Array.isArray(quelle.dateien)", 1, "dit si quellenLauf4.<colonne>.dateien est une liste, sans lire ses éléments"],
  ["GateSweepTafel.jsx#gespieltText : ….filter(Boolean)", 2, "les morceaux d'une preuve (statut, motif, fichier) : des chaînes"],
  ["registerLaden.js#registerLaden : Promise.all([ import(\"../../diagnose/gate-sweep.json\"), import(\"../../diagnose/seiten-abdeckung.json\"), ])", 1,
    "les deux import() des registres, attendus ensemble : Promise.all ne lit que les deux promesses"],
  ["registerLaden.js#useRegister : console.warn(\"[diagnose] Register\", e)", 1, "l'erreur d'un import() raté, jamais un registre"],
  ["registerLaden.js#useRegister : undefined ⟶ (ReturnStatement) return undefined;", 1, "le nettoyage vide de l'effet, quand les deux registres sont déjà lus"],
  ["registerSpalten.js#(module) : Object.freeze([\"banc\", \"ecran\"])", 1, "gèle une constante du module (SPALTEN_FUNKTION) : aucun objet du registre"],
  ["registerSpalten.js#(module) : Object.freeze([\"code\", \"banc\", \"ecran\"])", 1, "gèle une constante du module (SPALTEN) : aucun objet du registre"],
  ["registerSpalten.js#(module) : Object.freeze([\"rueckweg\", \"monatLock\", \"notification\", \"verlauf\"])", 1, "gèle une constante du module (FOLGEN_REIHE) : aucun objet du registre"],
  ["registerSpalten.js#(module) : Object.freeze({ gruen: \"🟢\", rot: \"🔴\", ohne: \"⚪\", offen: \"◌\", blockiert: \"⊘\" })", 1, "gèle une constante du module (SYMBOL) : aucun objet du registre"],
  ["registerSpalten.js#folgeZustand : Number.isInteger(b.zeile)", 1, "la ligne d'une preuve de suite, un nombre"],
  ["registerSpalten.js#gespieltZustand : Number.isInteger(b.zeile)", 1, "la ligne d'une preuve, un nombre"],
  ["registerSpalten.js#ohneGift : String(text == null ? \"\" : text)", 1, "le motif d'une preuve (une chaîne), rendu sans poison"],
  // 14.11.2026 — `anker`, arrivé avec les ancres posées dans le code (64cd0067c1) :
  //  Sec choisit l'attribut data-anker de la section, ou rien. La mention de
  //  `undefined` est ce repli, pas un objet du registre.
  ["GateSweepTafel.jsx#Sec : undefined ⟶ (LogicalExpression) anker || undefined", 1, "le repli de l'attribut data-anker de la section : une prop, jamais un objet du registre"],
  // 14.11.2026 (K12) — les trois mentions de warumText. `w` est c.warum, et ces
  //  deux Array.isArray ne font que dire la FORME de deux de ses champs, sans
  //  lire leurs éléments autrement que par join (des chaînes et des nombres).
  ["GateSweepTafel.jsx#warumText : Array.isArray(w.beispiele)", 1, "dit si warum.beispiele est une liste, avant de joindre ses chaînes ; aucune énumération de clés"],
  ["GateSweepTafel.jsx#warumText : Array.isArray(w.tage)", 1, "dit si warum.tage est une liste de jours, avant de joindre ses chaînes"],
  ["GateSweepTafel.jsx#warumText : ….filter(Boolean)", 2, "les morceaux de la phrase du « pourquoi » (motif, preuve) : des chaînes"],
  ["sammler.js#aktionenFuerDiagnose : Array.isArray(registre.tore)", 1, "dit si le registre porte une liste de portes, sans lire ses éléments"],
];
/** Le vocabulaire de chaque lecteur : chaque nom de propriété qu'il lit (membre, clé littérale, déstructuration)
 *  ou qu'il passe (attribut JSX). Une LISTE BLANCHE : `.constructor`, `.__proto__`, un nom neuf rougissent — par
 *  eux un lecteur atteindrait Object sans le nommer. Un champ neuf lu s'ajoute ici, après avoir vérifié WEG. */
const VOKABULAR = {
  "registerLaden.js": "abdeckung all default gate then warn",
  "GateSweepTafel.jsx": "abdeckung anker art ausDokument ausZweiterQuelle ausgelassen banc beide beispiele beleg beweis blockiert brauchtStaging c children className data-anker data-blockiert data-fehler data-folge data-funktion data-kontrolle data-spalte data-stand data-tor datei dateien detail downstream ecran ergebnis erzeugtAm fehlt filter find folgen funktion funktionen gate gesten gruen gruende grund includes input isArray join k key kontrolle kontrollen kopf length map modul motif n nichtGespielt nichtZuordenbar offen ohne ohneBeleg onChange onClick orakel pass pdf phase porte portes profil quelle quellenLauf4 quote quoteSpielbar regel replace result rot schirmeNachAbbildung seiten slice sort spalte stand start statut style sub summe szenario t tage target title tore unbekannt unlesbar upstream value warum wrongRole z zeile zeilen",
  "registerSpalten.js": "beleg beweis datei ergebnis every filter folgen freeze geste grund includes isInteger kontrolle kontrollen length map modul profil replace result spalte stand tor z zeile",
  "sammler.js": "AUDIT erzeugtAm filter grund isArray kontrollen length map modul porte quelle schreibend slice stand tore",
};
/** Les étalements et les restes des lecteurs : un `{ ...x }`, un `{ a, ...reste }`, `<X {...p} />` énumèrent x ;
 *  un tableau étalé ne parcourt que ses éléments. Chacun épinglé, avec ce qu'il étale. */
const SPREIZUNG = [
  // [étalement, pourquoi]
  ["GateSweepTafel.jsx#GateSweepInhalt : (ArrayExpression) ...new Set(gate.tore.map((t) => t.modul))", "un Set de chaînes étalé en tableau : ses valeurs, jamais les clés d'un objet"],
  ["GateSweepTafel.jsx#SeitenAbdeckungInhalt : (ArrayExpression) ...new Set(zeilen.map((z) => z.profil))", "un Set de chaînes (les profils) étalé en tableau"],
  ["GateSweepTafel.jsx#SeitenAbdeckungInhalt : (ArrayExpression) ...new Set(zeilen.map((z) => z.result))", "un Set de chaînes (les résultats) étalé en tableau"],
];
/** Les `style` (React énumère l'objet qu'il reçoit) et `dangerouslySetInnerHTML` des lecteurs. */
const STIL = [
  "GateSweepTafel.jsx#GateSweepInhalt : style={{ overflowX: \"auto\" }}",          // un littéral : aucun objet du registre
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : style={{ overflowX: \"auto\" }}",
];
/** Ce que les lecteurs passent aux non-lecteurs : chaque élément d'un composant importé (JosanWahl : ses
 *  attributs ET ses enfants), chaque appel d'une fonction importée (tt, clean, berlinZeit) qui reçoit autre chose
 *  qu'un littéral. Un objet du registre qui partirait vers eux, joué ou non, change l'un de ces textes. */
const AN_NICHT_LESER = [   // des états (chaînes), des gestionnaires, des littéraux, des champs de texte du registre (porte, module, résultat, attente, date)
  "GateSweepTafel.jsx#GateSweepInhalt : <JosanWahl className=\"inp sm\" value={kontrolle} onChange={neu(setKontrolle)}> <option value=\"\">{tt(\"Alle Kontrollen\")}</option> {K.map((k) => <option key={k} value={k}>{k}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#GateSweepInhalt : <JosanWahl className=\"inp sm\" value={modul} onChange={neu(setModul)}> <option value=\"\">{tt(\"Alle Module\")}</option> {module.map((m) => <option key={m} value={m}>{m}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#GateSweepInhalt : <JosanWahl className=\"inp sm\" value={spalte} onChange={(e) => { setSpalte(e.target.value); if (stand && !staendeFuer(e.target.value).includes(stand)) setStand(\"\"); setDetail(null); }}> {[\"code\", \"banc\", \"ecran\"].map((x) => <option key={x} value={x}>{spaltenName(x)}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#GateSweepInhalt : <JosanWahl className=\"inp sm\" value={stand} onChange={neu(setStand)}> <option value=\"\">{tt(\"Alle Stände\")}</option> {staendeFuer(spalte).map((x) => <option key={x} value={x}>{zustandWort(x)}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#Sec : tt(sub)",
  "GateSweepTafel.jsx#Sec : tt(t)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : <JosanWahl className=\"inp sm\" value={ergebnis} onChange={neu(setErgebnis)}> <option value=\"\">{tt(\"Alle Ergebnisse\")}</option> {ergebnisse.map((r) => <option key={r} value={r}>{tt(r)}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : <JosanWahl className=\"inp sm\" value={profil} onChange={neu(setProfil)}> <option value=\"\">{tt(\"Alle Profile\")}</option> {profile.map((p) => <option key={p} value={p}>{p}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : <JosanWahl className=\"inp sm\" value={spalte} onChange={neu(setSpalte)}> {[\"banc\", \"ecran\"].map((x) => <option key={x} value={x}>{spaltenName(x)}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : <JosanWahl className=\"inp sm\" value={stand} onChange={neu(setStand)}> <option value=\"\">{tt(\"Alle Stände\")}</option> {staendeFuer(spalte).map((x) => <option key={x} value={x}>{zustandWort(x)}</option>)} </JosanWahl>",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : tt(offen[f] || \"nicht gemessen\")",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : tt(r)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : tt(z.result)",
  "GateSweepTafel.jsx#SeitenAbdeckungInhalt : tt(z[f] || \"nicht gemessen\")",
  "GateSweepTafel.jsx#ts : berlinZeit(iso)",
  "sammler.js#aktionenFuerDiagnose : clean(audit && audit.grund)",
  "sammler.js#aktionenFuerDiagnose : clean(t.modul)",
  "sammler.js#aktionenFuerDiagnose : clean(t.porte)",
  "sammler.js#aktionenQuelleFuerDiagnose : clean(registre.erzeugtAm)",
  "sammler.js#aktionenQuelleFuerDiagnose : clean(registre.quelle)",
];

/** Les modules qu'importent les lecteurs sans être des lecteurs : ils ne reçoivent que des valeurs
 *  (chaînes, nombres, gestionnaires, éléments), jamais un objet du registre ; ① le vérifie à chaque rendu. */
const NICHT_LESER_MODULE = {
  "\"react\"": "les hooks et memo",
  "\"../../gemeinsam/JosanWahl.jsx\"": "la liste de choix : value (une chaîne), onChange, className et des <option> de chaînes",
  "\"../../../i18n.js\"": "tt, l'identité d'une chaîne",
  "\"../../../lib/dates.js\"": "berlinZeit, un horodatage (chaîne)",
  "\"../../lib/format.js\"": "clean, une chaîne (porte, module, motif, date, source)",
};

const LESER_MODULE = new Set(["\"../registerLaden.js\"", "\"../registerSpalten.js\"", "\"../../diagnose/gate-sweep.json\"", "\"../../diagnose/seiten-abdeckung.json\""]);
const ZIELE = {
  "src/diagnose/gate-sweep.json": "gate-sweep.json", "src/diagnose/seiten-abdeckung.json": "seiten-abdeckung.json",
  "src/modules/diagnose/registerLaden.js": "registerLaden.js", "src/modules/diagnose/registerSpalten.js": "registerSpalten.js",
  "src/modules/diagnose/components/GateSweepTafel.jsx": "GateSweepTafel.jsx",
};

// ------------------------------------------------------------
//  ② LE RECENSEMENT DE src/, PAR LISTE BLANCHE. Chaque fichier de code de
//  src/ (hors bancs : .js .jsx .mjs .cjs .ts .tsx .mts .cts, liens suivis),
//  et tout fichier hors de là qu'un import littéral atteint, lu ENTIER par
//  @babel/parser — aucun préfiltre sur des mots. Une source d'import
//  littérale se résout comme Vite la résout ; tout le reste rougit tant
//  qu'il n'est pas épinglé avec sa raison : un import() à source calculée
//  (le gabarit de dynamic-import-vars), import.meta hors import.meta.env
//  (import.meta.glob, import.meta.url), require, une chaîne ou un gabarit
//  qui nomme diagnose/ ou un .json hors d'une source d'import, une source
//  nue qui n'est pas un paquet installé, un import qui ne se résout pas.
// ------------------------------------------------------------
/** Les import() à source calculée : chacun avec sa raison. */
const IMPORT_BERECHNET = {
  // 14.11.2026 — TROIS SOURCES CALCULÉES DU HARNAIS B1, arrivées par le socle.
  //  Elles vivent sous src/ (donc le recensement les lit) mais AUCUNE source de
  //  l'app ne les charge : mesuré, 0 import de monteIn hors __vorschau__ et des
  //  outils, et les deux .cjs sont des outils Playwright lancés par node. Le
  //  build n'en fait aucun module, et ce que leur import() atteint est une vue
  //  de prévisualisation ou le compteur de session d'un module DÉJÀ servi par
  //  le serveur de dev — jamais un registre, jamais un lecteur.
  "src/modules/maTeamB1/__vorschau__/monteIn.jsx : import(/* @vite-ignore */ chemin)":
    "le harnais de prévisualisation B1 monte une vue dont le chemin vient de l'outil appelant (werkzeug/coque-team.cjs) : @vite-ignore, le build n'en fait aucun module, et ce chemin désigne un composant de __vorschau__, pas un registre",
  "src/modules/maTeamB1/werkzeug/palette-kein-rpc.cjs : import(u)":
    "outil Playwright (node) : l'import() s'exécute DANS LE NAVIGATEUR par p.evaluate, sur l'URL du module de garde déjà servi par le serveur de dev (le même module que l'app, ?t=… compris), pour lire ohneSitzungZaehler — jamais un registre, jamais un lecteur, et jamais dans le build",
  "src/modules/maTeamB1/werkzeug/tap-team.cjs : import(B + \"/src/modules/maTeamB1/__vorschau__/monteIn.jsx\")":
    "le même outil, l'autre bout : il charge le harnais de prévisualisation par son chemin littéral, dans le navigateur, contre le serveur de dev — une source littérale préfixée de la base, aucun registre",
  "src/components/FaulerBildschirm.jsx : import(/* @vite-ignore */ u)":
    "recharge un morceau DÉJÀ construit, par son URL (cache-bust après un 404 de déploiement) : @vite-ignore, le build n'en fait aucun module, et ce qu'il recharge est ce que le build a servi",
};
/** import.meta hors import.meta.env (Vite remplace import.meta.env.X par sa valeur) : chacun avec sa raison. */
const IMPORT_META = {
  // 14.11.2026 — CINQ MENTIONS, ARRIVÉES PAR LE SOCLE, ET AUCUNE NE CHARGE DE MODULE.
  //  Les quatre premières sont l'ADRESSE d'un gabarit PDF : `new URL(…,
  //  import.meta.url).href` rend une URL d'ASSET que le build copie et hache
  //  (audit2 perf P1, 10.11) — jamais un module, donc jamais un registre.
  //  La cinquième est le crochet du serveur de dev : absent du build.
  "src/lib/dokument/original/laden.js : new URL(\"../../../assets/vorlagen/baustellen-checkliste.pdf\", import.meta.url)":
    "l'adresse du gabarit PDF, rendue en .href : un asset copié par le build, pas un module",
  "src/lib/dokument/original/laden.js : new URL(\"../../../assets/vorlagen/interne-baustellenkontrolle.pdf\", import.meta.url)":
    "la même adresse d'asset, pour le gabarit de la contrôle interne de chantier",
  "src/lib/dokument/original/laden.js : new URL(\"../../../assets/vorlagen/lnw-fwd.pdf\", import.meta.url)":
    "la même adresse d'asset, pour le gabarit LNW-FWD",
  "src/lib/dokument/original/laden.js : new URL(\"../../../assets/vorlagen/lnw-infrago.pdf\", import.meta.url)":
    "la même adresse d'asset, pour le gabarit LNW-Infrago",
  "src/modules/ma-design/seedPalette.js : import.meta.glob(\"../**/seedPalette.*.js\")":
    "le SEUL glob de src/, et il charge des modules : l'assembleur des fragments de palette de démonstration. Son motif les nomme par leur fichier (seedPalette.<écran>.js) — mesuré : 11 fragments sous src/modules/, aucun registre (.json) et aucun lecteur ne peut y correspondre. Il est NON eager et sous `import.meta.env.DEV && paletteAktiv()` : en production la condition vaut false dès la compilation, le build n'en garde aucun morceau (le pavé de la l.90-93 dit pourquoi un glob eager, lui, partait dans dist/)",
  "src/main.jsx : import.meta.hot":
    "le crochet de rechargement du serveur de dev (il recharge la page) : undefined dans le build, et il ne nomme aucun module",
  // 06.12.2026 (M40-W2, épinglé selon la règle du message du banc ; arrivé avec T8 SchrittSteuerung, 5f3ae891fe / 4b225a8b98) :
  //  un glob « eager » sur UN fichier littéral, sans motif. Mesuré : sa fermeture (rejeuRechner.js → rejeuRechner.worker.js,
  //  lib/zwilling/reglerSimulation.js) ne nomme ni diagnose/ ni un .json, et ces fichiers sont eux-mêmes recensés.
  "src/modules/tagesbericht/components/SchrittSteuerung.jsx : import.meta.glob(\"../../zwillingRechner/rejeuRechner.js\", { eager: true })":
    "un glob eager sur UN fichier littéral (le jumeau du lot R, rejeuRechner.js), pas un motif : pour Vite c'est un import statique de ce seul fichier ; sa fermeture (rejeuRechner.worker.js, lib/zwilling/reglerSimulation.js) ne charge ni registre ni lecteur, et chacun de ces fichiers est recensé ici comme les autres", "src/modules/zwillingRegler/selbst/SelbstWahl.jsx : import.meta.glob(\"../../*/autopilot*/selbst.js\", { eager: true })": "AUTO-1214 lot 3g (14.12) : le point d'inscription des fenêtres autopilote (convention src/modules/<module>/autopilot*/selbst.js, chacune ajoute son interrupteur à la page Selbstständigkeit). Mesuré au 14.12 : AUCUN fichier ne répond au motif ; le motif ne peut nommer que des selbst.js, jamais diagnose/ ni un registre .json", "src/modules/v2/anschluss/laufHintergrund.js : new URL(\"./laufWorker.js\", import.meta.url)": "PERF-LAUF (18.12), épinglé par PLANSPIEL-3 sur ordre de COORD : l'adresse d'un Worker module (new Worker(new URL(…), { type: \"module\" })), clé perf:lauf_worker_1218 ; Vite en fait un chunk de laufWorker.js, dont la fermeture (v2/szenario/gesamt.js, lib/schalterKarte.js) est recensée ici comme le reste ; aucun registre ni lecteur chargé par cette adresse", "src/modules/v2/recette/werkzeug/recette-bericht.mjs : new URL(\"../../../../..\", import.meta.url)": "V2-RECETTE (18.12) : un OUTIL node (recette-bericht.mjs, lancé à la main par recette-lauf.sh) qui calcule la racine du dépôt pour lire les sorties de banc ; aucune source de l'app ne l'importe, le build n'en fait aucun module, et il ne charge ni registre ni lecteur",
};
/** require : chacun avec sa raison. */
const REQUIRE_NUTZUNG = {
  // 14.11.2026 — LES 33 `require` SONT TOUS DANS LES OUTILS B1, arrivés par le socle.
  //  src/modules/maTeamB1/werkzeug/ porte 26 outils .cjs (CommonJS) que NODE lance
  //  — des sondes Playwright de la fenêtre B1. Mesuré : aucune source de l'app ne
  //  les charge (seules trois mentions en commentaire), et le build n'en fait aucun
  //  module. Ce qu'ils requièrent est le pilote du navigateur ou un module de node :
  //  jamais un registre, jamais un lecteur. Ils sont sous src/, donc le recensement
  //  les lit — et c'est bien ainsi : le jour où l'un d'eux nommerait un registre, la
  //  clause le dirait.
  "src/modules/maTeamB1/werkzeug/coque-team.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/dispo-aendern.cjs : require('playwright')":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/entwurf-reiter.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/fab-pastille.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/fil-ikonen-44.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/fil-premium.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/fil-verankert.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/gesendet-blatt.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/gruppe-schreiben.cjs : require('playwright')":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/hinweis-tippen.cjs : require('playwright')":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/jw-toucher.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/klick-team.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/komponist-team.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/kontrast-dunkel.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/ma-jetons-werte.cjs : require(\"fs\")":
    "le module « fs » de node, chargé par l'outil quand node le lance : hors du graphe de l'app",
  "src/modules/maTeamB1/werkzeug/ma-jetons-werte.cjs : require(\"path\")":
    "le module « path » de node, chargé par l'outil quand node le lance : hors du graphe de l'app",
  "src/modules/maTeamB1/werkzeug/ma-jetons-werte.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/neu-nachricht-senden.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/palette-kein-rpc.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/pillen-44.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/privat-schreiben.cjs : require('playwright')":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/scroll-bureau.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/sous-ecrans-recouvrement-app.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/sprache-team.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/tap-team.cjs : require(\"node:fs\")":
    "le module « node:fs » de node, chargé par l'outil quand node le lance : hors du graphe de l'app",
  "src/modules/maTeamB1/werkzeug/tap-team.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/team-bureau-geometrie.cjs : require(\"node:child_process\")":
    "le module « node:child_process » de node, chargé par l'outil quand node le lance : hors du graphe de l'app",
  "src/modules/maTeamB1/werkzeug/team-bureau-geometrie.cjs : require(\"node:fs\")":
    "le module « node:fs » de node, chargé par l'outil quand node le lance : hors du graphe de l'app",
  "src/modules/maTeamB1/werkzeug/team-bureau-geometrie.cjs : require(\"node:os\")":
    "le module « node:os » de node, chargé par l'outil quand node le lance : hors du graphe de l'app",
  "src/modules/maTeamB1/werkzeug/team-bureau-geometrie.cjs : require(\"node:path\")":
    "le module « node:path » de node, chargé par l'outil quand node le lance : hors du graphe de l'app",
  "src/modules/maTeamB1/werkzeug/team-bureau-geometrie.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/team-suche.cjs : require('playwright')":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
  "src/modules/maTeamB1/werkzeug/vollbild-team.cjs : require(\"playwright\")":
    "le pilote du navigateur, chargé par node quand l'outil tourne",
};
/** eval, Function : du code construit à l'exécution, que ni le build ni ce recensement ne lisent. Chacun avec sa raison. */
const LAUFZEIT = {};
/** Les chaînes et gabarits qui nomment diagnose/ ou un .json, hors des sources d'import : chacun avec sa raison. */
const PLANSPIEL_PROVENANCE = "la ville générée du Planspiel (concept:planspiel_1215, chunk paresseux, clé AUS : jamais chargée) : citation de PROVENANCE dans ses données ou ses textes (fichier source d une fiche, d un registre, route citée) — du texte, jamais importé ; les .json que la ville lit sont embarqués (PL_DATEI), ses replis fetch de la page autonome ne servent pas dans l app";
const PFADE = {
  // 15.12.2026 (H1 intégration Planspiel 1215) — 45 citations de provenance du bundle généré planspiel.gen.js (app-bauen.mjs).
  //  Régénérer le bundle peut changer ces extraits : relever à nouveau ce banc et repiquer la liste.
  "src/modules/planspiel1215/host/planspiel.gen.js : \"/diagnose\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"KATALOG-1213.json · Feld d\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"Konzept Kap. 17, stadt.json#konzept.schutz\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"P §5 ; listen.json#rattachement\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"daten.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"docs/ZWILLING-1213/KATALOG-1213.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"docs/planspiel-1215/stadt.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"docs/planspiel-1215/zahlen-register.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"element-motor.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"katalog-1213.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"katalogModelle-1204.gen.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"listen.json#rattachement (Konzept §5)\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"listen.json#rattachement ; P §5\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"netzKern.gen.json#register\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"src/lib/zwilling/katalogModelle-1204.gen.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"src/lib/zwilling/katalogModelle.gen.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"src/lib/zwilling/netzKern.gen.json · netzBasis.js\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"src/lib/zwilling/netzKern.gen.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"src/modules/diagnose/clientFehler.js\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"src/modules/diagnose/components/DiagnoseView.jsx\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"src/modules/zwillingRegler/messung/schalterManifest.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"stadt.json#konzept.schritte, Audits A/B\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"stadt.json#konzept.schritte\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"stadt.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"zahlen-register.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"…\":\"Zug : Karte der Prod (karte-prod-1215.json, 01:45Z) + hotfix:machbarkeit_paar…\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"…e seule du 28.11 (ablaeufe-prod-20261128.json) — ids, fonctions et délais seulem…\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"…e seule du 28.11 (ablaeufe-prod-20261128.json, sha256 10d3afec5d5745ab6e93390132…\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"…quelle\":\"docs/ZWILLING-1213/KATALOG-1213.json (ohne Spalte fr) = Seed 2026121303…\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"…quelle\":\"docs/ZWILLING-1213/KATALOG-1213.json (seed de supabase/migrations/20261…\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/host/planspiel.gen.js : \"…src/lib/zwilling/katalogModelle-1204.gen.json\",\"funktion\":\"Vorlage · simuliereSi…\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/lesen/ablaeufe.js : \"src/modules/tagesbericht/profilVerteilungV2.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/lesen/fiche.js : \"fiche.gen.json\"":
    PLANSPIEL_PROVENANCE,
  // PLANSPIEL-2 D1b (18.12), épinglé par PLANSPIEL-3 sur ordre de COORD : le champ « quelle » du catalogue 1217, un texte
  "src/modules/planspiel1215/lesen/katalog1217.js : \"docs/ablaeufe-1217/KATALOG.json (700, Steuerpult)\"": PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/lesen/katalog1217.js : \"lesen/ablaeufeV2_1216.gen.json (533)\"": PLANSPIEL_PROVENANCE,
  // E8 (PLANSPIEL-3, 18.12) : la fiche sans maquette nomme sa source, la table élément → intérieur (texte de provenance, pas de lecture)
  "src/modules/planspiel1215/lesen/fiche.js : \"innen/zuordnung.gen.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/lesen/fiche.js : \"src/modules/tagesbericht/profilVerteilungV2.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/lesen/geschichten.js : \"src/modules/tagesbericht/profilVerteilungV2.json\"":
    PLANSPIEL_PROVENANCE,
  "src/modules/planspiel1215/lesen/regelkreis.js : \"src/lib/zwilling/draht-entscheidungen-20261128.json\"":
    PLANSPIEL_PROVENANCE,
  // 13.12.2026 (Z1 F5b) — le registre des comportements du Zwilling nomme l'écran hôte de son panneau Diagnose.
  "src/modules/zwillingRegler/verhalten/register.js : \"src/modules/diagnose/components/DiagnoseView.jsx\"":
    "le chemin de l'écran hôte dans le registre des comportements (verhalten/register.js, champ montiert) : lu par les bancs et le script de liste, jamais importé ni chargé à l'exécution",
  // 29.11.2026 (M9, relevé des rouges préexistants du train38) — DEUX NOMS DE TÉLÉCHARGEMENT DE PLUS, même famille
  //  que storage.js et backup.js : le fichier « Meine Daten » du Tagesbericht que le navigateur enregistre.
  "src/modules/tagesbericht/components/MeineDaten.jsx : \"tagesbericht-meine-daten-ueberblick.json\"":
    "le nom du fichier « Überblick » de Meine Daten que le navigateur télécharge (MeineDaten.jsx, ueberblickDatei) : un nom de fichier, jamais un chemin de module ni un registre",
  "src/modules/tagesbericht/components/MeineDaten.jsx : `tagesbericht-meine-daten-${…}.json`":
    "le nom du fichier par année de Meine Daten que le navigateur télécharge (MeineDaten.jsx, datei(j)) : un nom de fichier, jamais un chemin de module ni un registre",
  // 14.11.2026 — DEUX NOMS DE TÉLÉCHARGEMENT DE PLUS, même famille que les deux
  //  premiers : ce sont les noms que le navigateur donne au fichier qu'il
  //  enregistre, assemblés à l'exécution. Aucun n'est un chemin de module, et
  //  aucun ne nomme un registre.
  // 14.11.2026 — TROIS MENTIONS DE PLUS, arrivées par le socle : deux sont du
  //  TEXTE de commentaire DANS un gabarit de CSS (les feuilles de style de l'app
  //  sont des gabarits : leur en-tête voyage avec elles), la troisième est le nom
  //  du fichier de sortie d'un outil .cjs. Aucune ne nomme un chemin de module.
  "src/modules/ma-profil/profilStil.js : `…t tailles en jetons (table ma-app-tokens.json : --muted → --tx-muted, --line…`":
    "du TEXTE dans un gabarit de CSS : le commentaire d'en-tête de la feuille nomme la table de jetons du prototype (profilStil.js:11). Aucun chemin, aucun module — et ce fichier n'est pas un lecteur",
  "src/modules/maTeamB1/werkzeug/tap-team.cjs : \"tap-team.json\"":
    "le nom du fichier de SORTIE de l'outil B1, par défaut, que node écrit (tap-team.cjs:28) : un nom de fichier produit, jamais un chemin de module ni un registre",
  "src/styles/ma-app-tokens.js : `…s de l'IMAGE ---------- ma-app-tokens.json « farben » donne, pour chaque coul…`":
    "du TEXTE dans un gabarit de CSS, même famille : le commentaire explique ce que « farben » de la table de jetons donne (ma-app-tokens.js:49). Aucun chemin de module",
  "src/lib/storage.js : \".json\"":
    "la fin du nom du fichier « meine-version-<…>.json » que le navigateur télécharge (storage.js:3354) : un nom de fichier, pas un chemin",
  "src/modules/diagnose/warteschlange.js : `warteschlange-${…}.json`":
    "le nom du fichier d'export de la file d'attente, horodaté (warteschlangeExport) : un nom de fichier que le navigateur enregistre, pas un chemin de module",
  "src/lib/backup.js : `josan-backup_${…}-${…}-${…}_${…}${…}.json`": "le nom du fichier de sauvegarde que le navigateur télécharge : jamais un chemin de module",
  "src/lib/dokument/nachweisPaket.js : `Nachweis-Paket_${…}-${…}_${…}_${…}.json`": "le nom du paquet de preuves que le navigateur télécharge : jamais un chemin de module",
  "src/modules/diagnose/components/DiagnoseView.jsx : \"application/json,.json\"": "l'attribut accept du champ de fichier de la restauration : un type de fichier, pas un chemin",
  "src/styles.js : `…ERO DE LIGNE par LAUF-4 (HERITAGE-LAUF-4.json, PORTE-3, K16V, ANC2/ANC3 : l.1…`": "un commentaire de la feuille de styles (un gabarit CSS) qui nomme un fichier du cahier : du texte", "src/modules/projektierung/austauschCsv.js : `${…}${…}.json`": "le nom du fichier d'échange d'un dossier de Projektierung que le navigateur télécharge (austauschCsv.js:100, `<basis>[_anonym].json`) : un nom de fichier produit, jamais un chemin de module ni un registre", "src/modules/projektierung/components/AustauschAbschnitt.jsx : \".json,application/json\"": "l'attribut accept du champ de fichier de l'import d'un dossier de Projektierung (AustauschAbschnitt.jsx:91) : un type de fichier, pas un chemin, même famille que DiagnoseView", "src/modules/projekte/components/LvDbPanel.jsx : \".json,application/json\"": "M3 LV DB (08.12) : l'attribut accept du champ de fichier « LV importieren (JSON) » : un type de fichier, pas un chemin, même famille qu'AustauschAbschnitt", "src/modules/v2/recette/werkzeug/recette-bericht.mjs : \".json\"": "V2-RECETTE (18.12) : l'outil node recette-bericht.mjs filtre les sorties JSON de banc (x.endsWith(\".json\")) dans un dossier de travail ; il n'est importé par aucune source de l'app et ne lit aucun registre de diagnose/",
};

/** Les extensions que Vite essaie (resolve.extensions par défaut). */
const ENDUNGEN = [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json"];
const CODE = /\.[cm]?[jt]sx?$/;
const DATEI = new Map();
const istDatei = (rel) => {
  let v = DATEI.get(rel);
  if (v === undefined) { try { v = statSync(join(ROOT, rel)).isFile(); } catch { v = false; } DATEI.set(rel, v); }
  return v;
};
const ECHT = new Map();
const echt = (rel) => {
  let v = ECHT.get(rel);
  if (v === undefined) { try { v = relative(ROOT, realpathSync(join(ROOT, rel))).replace(/\\/g, "/"); } catch { v = rel; } ECHT.set(rel, v); }
  return v;
};
/** Une source relative, ou depuis la racine, résolue comme Vite : le fichier, avec une extension, ./x.js pour x.ts,
 *  un index ; le lien symbolique suivi jusqu'au fichier réel. `extra` : des fichiers en mémoire (les mutants). */
const AUFGELOEST = new Map();   // le monde du disque : chemin joint → fichier résolu
function aufloesen(vonRel, spec, extra = null) {
  const rein = spec.split(/[?#]/)[0];
  if (!rein.startsWith(".") && !rein.startsWith("/")) return null;
  const b = (rein.startsWith("/") ? rein.slice(1) : join(dirname(vonRel), rein)).replace(/\\/g, "/");
  const ts = b.match(/^(.*)\.([cm]?)js(x?)$/);
  const kandidaten = () => [b, ...ENDUNGEN.map((e) => b + e), ...(ts ? [`${ts[1]}.${ts[2]}ts${ts[3]}`] : []), ...ENDUNGEN.map((e) => `${b}/index${e}`)];
  const da = (k) => extra && Object.prototype.hasOwnProperty.call(extra, k);
  if (extra && kandidaten().some(da)) {   // un fichier en mémoire parmi les candidats : l'ordre de Vite, fichier par fichier
    for (const k of kandidaten()) { if (da(k)) return k; if (istDatei(k)) return echt(k); }
  }
  if (!AUFGELOEST.has(b)) {
    let z = null;
    for (const k of kandidaten()) if (istDatei(k)) { z = echt(k); break; }
    AUFGELOEST.set(b, z);
  }
  return AUFGELOEST.get(b);
}
const PAKETE = new Map();
/** Une source nue : un module de Node, ou un paquet installé (node_modules/<nom>/package.json). */
const paketDa = (spec) => {
  const s = spec.split(/[?#]/)[0];
  if (s.startsWith("node:")) return true;
  const nom = s.split("/").slice(0, s.startsWith("@") ? 2 : 1).join("/");
  if (builtinModules.includes(nom)) return true;
  if (!PAKETE.has(nom)) PAKETE.set(nom, existsSync(join(ROOT, "node_modules", nom, "package.json")));
  return PAKETE.get(nom);
};
/** Les sources d'import littérales d'un code (pour les non-lecteurs). */
function importeVon(code) {
  const aus = [];
  traverse(AST(code), {
    enter(p) {
      const n = p.node;
      const q = n.type === "ImportDeclaration" || n.type === "ExportNamedDeclaration" || n.type === "ExportAllDeclaration" ? n.source
        : n.type === "CallExpression" && n.callee.type === "Import" ? n.arguments[0] : null;
      if (q && q.type === "StringLiteral") aus.push(q.value);
    },
  });
  return aus;
}
/** Les non-lecteurs qu'importent les lecteurs, et tout ce qu'ils importent à leur tour (dans src/). */
function nichtLeserHuelle(lesen = lies) {
  const start = ["src/modules/gemeinsam/JosanWahl.jsx", "src/i18n.js", "src/lib/dates.js", "src/lib/format.js"];
  const aus = {}; const offen = [...start];
  while (offen.length) {
    const d = offen.pop();
    if (aus[d] !== undefined) continue;
    aus[d] = lesen(d);
    for (const q of importeVon(aus[d])) { const z = aufloesen(d, q); if (z && CODE.test(z) && !paieName(z)) offen.push(z); }
  }
  return aus;
}
/** Les fichiers de code de src/ (hors bancs) : chemin relatif → texte. Les liens symboliques sont suivis. */
let SRC = null;
function srcQuellen() {
  if (SRC) return SRC;
  const aus = {}; const besucht = new Set();
  const lauf = (dir) => {
    const wirklich = realpathSync(join(ROOT, dir));
    if (besucht.has(wirklich)) return;
    besucht.add(wirklich);
    for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (paieName(rel)) continue;   // PAIE : ni dossier ni fichier de paie, avant toute lecture
      const st = e.isSymbolicLink() ? statSync(join(ROOT, rel)) : e;
      if (st.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lauf(rel); continue; }
      if (st.isFile() && CODE.test(e.name)) aus[rel] = readFileSync(join(ROOT, rel), "utf8");
    }
  };
  lauf("src");
  return (SRC = aus);
}
/** Les fichiers de src/ en deux moitiés de même poids (par ordre des chemins) : le recensement se lit en deux tests,
 *  chacun loin de son délai même où la machine est lente ; le second lit le tout (la première moitié déjà lue). */
function haelften(alle) {
  const namen = Object.keys(alle).sort();
  const gesamt = namen.reduce((s, n) => s + alle[n].length, 0);
  let summe = 0; let i = 0;
  while (i < namen.length && summe < gesamt / 2) summe += alle[namen[i++]].length;
  return [namen.slice(0, i), namen.slice(i)];
}
/** Ce qu'un fichier de code charge ou nomme, lu ENTIER (mis en mémoire par texte : les mutants ne relisent que le
 *  fichier qu'ils changent). Parcours à plat de l'AST, par les clés de visite de @babel/types. */
const ZENSUS = new Map();
/** Un chemin vers src/diagnose/ (le segment « diagnose » suivi ou précédé d'une barre) ou un .json. */
const PFAD = /diagnose[\\/]|[\\/]diagnose\b|\.json/i;
const istRuf = (x, kind) => x && (x.type === "CallExpression" || x.type === "OptionalCallExpression" || x.type === "NewExpression")
  && (x.callee === kind || x.arguments.includes(kind));
function zensusDatei(rel, roh) {
  const schon = ZENSUS.get(rel);
  if (schon && schon.roh === roh) return schon;
  const aus = { roh, quellen: [], berechnet: [], meta: [], require: [], laufzeit: [], pfade: [], nennt: false };
  const plugins = /\.[cm]?tsx$/.test(rel) ? ["typescript", "jsx"] : /\.[cm]?ts$/.test(rel) ? ["typescript"] : ["jsx"];
  const ast = parse(roh, { sourceType: "module", plugins, attachComment: false });
  const text = (n) => eben(roh.slice(n.start, n.end));
  const alsQuelle = new WeakSet();
  const literal = (q) => (q && q.type === "StringLiteral" ? q.value
    : q && q.type === "TemplateLiteral" && !q.expressions.length ? q.quasis[0].value.cooked : null);
  const stapel = [ast.program, null, null];
  while (stapel.length) {
    const opa = stapel.pop(); const par = stapel.pop(); const n = stapel.pop();
    let q; let art = false;
    if (n.type === "ImportDeclaration") { q = n.source; art = true; }
    else if ((n.type === "ExportNamedDeclaration" || n.type === "ExportAllDeclaration") && n.source) { q = n.source; art = true; }
    else if (n.type === "CallExpression" && n.callee.type === "Import") { q = n.arguments[0]; art = true; }
    else if (n.type === "ImportExpression") { q = n.source; art = true; }
    if (art) {
      const s = literal(q);
      if (s === null) aus.berechnet.push(`${rel} : ${text(n)}`);
      else { aus.quellen.push(s); alsQuelle.add(q); }
    } else if (n.type === "MetaProperty") {
      const env = par && (par.type === "MemberExpression" || par.type === "OptionalMemberExpression") && par.object === n && !par.computed && par.property.name === "env";
      if (!env) aus.meta.push(`${rel} : ${text(istRuf(opa, par) ? opa : istRuf(par, n) ? par : par || n)}`);
    } else if (n.type === "Identifier" && (n.name === "require" || n.name === "eval" || n.name === "Function")) {
      const eigen = par && (((par.type === "MemberExpression" || par.type === "OptionalMemberExpression") && par.property === n && !par.computed)
        || ((par.type === "ObjectProperty" || par.type === "ObjectMethod" || par.type === "ClassMethod" || par.type === "ClassProperty") && par.key === n && !par.computed));
      if (!eigen) aus[n.name === "require" ? "require" : "laufzeit"].push(`${rel} : ${text(istRuf(par, n) ? par : n)}`);
    } else if ((n.type === "StringLiteral" || n.type === "TemplateLiteral") && !alsQuelle.has(n)) {
      const v = n.type === "StringLiteral" ? n.value : n.quasis.map((x) => (x.value.cooked ?? x.value.raw)).join("${…}");
      const m = PFAD.exec(v);
      if (m) { const q = n.type === "StringLiteral" ? "\"" : "`"; aus.pfade.push(`${rel} : ${q}${v.length > 100 ? `…${eben(v.slice(Math.max(0, m.index - 40), m.index + 40))}…` : v}${q}`); }
    } else if ((n.type === "Identifier" || n.type === "JSXIdentifier") && (n.name === "aktionenFuerDiagnose" || n.name === "aktionenQuelleFuerDiagnose")) aus.nennt = true;
    const keys = VISITE[n.type];
    if (!keys) continue;
    for (const k of keys) {
      const v = n[k];
      if (!v) continue;
      if (Array.isArray(v)) { for (let i = v.length - 1; i >= 0; i--) if (v[i]) stapel.push(v[i], n, par); } else if (typeof v.type === "string") stapel.push(v, n, par);
    }
  }
  ZENSUS.set(rel, aus);
  return aus;
}
/** Les entrées du build : index.html (vite.config.js n'en nomme pas d'autre), ses scripts. Un script de module en
 *  ligne se recenserait comme un fichier de src/ ; ici, il n'y en a aucun. */
function eintritte() {
  return [...lies("index.html").matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(([, attr, inhalt]) => {
    const quelle = (attr.match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
    return `${/\btype\s*=\s*["']?module/i.test(attr) ? "module" : "classique"} ${quelle || `en ligne (${inhalt.trim().length} caractères)`}`;
  });
}
/** DiagnoseView, qui monte la Tafel et nourrit ⑥ : ce qu'elle importe des registres et des lecteurs, ses appels de
 *  useRegister, ce qu'elle fait du Gate Sweep, et ce que reçoit la Tafel. */
const VIEW = "src/modules/diagnose/components/DiagnoseView.jsx";
let VIEW_MERK = null;
function diagnoseView(code) {
  if (VIEW_MERK && VIEW_MERK.code === code) return VIEW_MERK.view;
  const view = { importe: {}, aufrufe: [], nutzungen: [], tafeln: [] };
  traverse(AST(code), {
    ImportDeclaration(p) {
      const z = ZIELE[aufloesen(VIEW, p.node.source.value)];
      if (z) view.importe[z] = p.node.specifiers.map((s) => (s.type === "ImportDefaultSpecifier" ? "default" : s.imported ? s.imported.name : "*"));
    },
    CallExpression(p) {
      if (p.node.callee.type !== "Identifier" || p.node.callee.name !== "useRegister") return;
      const v = p.parentPath.node;
      view.aufrufe.push(v.type === "VariableDeclarator" && v.id.type === "ObjectPattern" ? v.id.properties.map((q) => (q.key ? q.key.name : "…")) : v.type);
    },
    Identifier(p) {
      if (p.node.name !== "GATE_SWEEP") return;
      const e = p.parentPath.node;
      view.nutzungen.push(e.type === "CallExpression" ? `${e.callee.name}()` : e.type === "ObjectProperty" ? `{ ${e.key.name}: GATE_SWEEP }` : e.type);
    },
    JSXOpeningElement(p) { if (p.node.name.name === "GateSweepTafel") view.tafeln.push(p.node.attributes.length); },
  });
  view.nutzungen.sort();
  VIEW_MERK = { code, view };
  return view;
}
/** Le recensement (`zusatz` : des fichiers hors de src/ ou de bancs, en mémoire) : qui, dans src/, importe les registres ou les lecteurs (source littérale, chemin résolu) ; tout
 *  ce qui charge autrement (import() calculé, import.meta, require), les chemins écrits, les sources nues inconnues,
 *  les imports non résolus, les fichiers atteints hors de src/ ; qui nomme les deux fonctions de ⑥ ; DiagnoseView. */
function recensement(quellen, zusatz = {}) {
  const mehr = { ...zusatz };
  for (const rel of Object.keys(quellen)) if (!istDatei(rel)) mehr[rel] = true;
  const extra = Object.keys(mehr).length ? mehr : null;
  const alle = new Map(Object.entries(quellen)); const offen = [...alle.keys()];
  const c = { dateien: 0, bezug: {}, aufrufer: [], berechnet: [], meta: [], require: [], laufzeit: [], pfade: [], unbekannt: [], unaufgeloest: [], ausserhalb: [], paie: [] };
  while (offen.length) {
    const rel = offen.pop();
    const z = zensusDatei(rel, alle.get(rel));
    c.dateien++;
    const t = new Set();
    for (const s of z.quellen) {
      if (!s.startsWith(".") && !s.startsWith("/")) { if (!paketDa(s)) c.unbekannt.push(`${rel} : ${s}`); continue; }
      const ziel = aufloesen(rel, s, extra);
      if (!ziel) { c.unaufgeloest.push(`${rel} : ${s}`); continue; }
      if (paieName(ziel)) { c.paie.push(ziel); continue; }   // PAIE : jamais lu, jamais recensé
      if (ZIELE[ziel]) t.add(ZIELE[ziel]);
      if (CODE.test(ziel) && !alle.has(ziel) && !ziel.split("/").includes("node_modules")) { alle.set(ziel, zusatz[ziel] ?? lies(ziel)); c.ausserhalb.push(ziel); offen.push(ziel); }
    }
    if (t.size) c.bezug[rel] = [...t].sort();
    if (z.nennt) c.aufrufer.push(rel);
    c.berechnet.push(...z.berechnet); c.meta.push(...z.meta); c.require.push(...z.require); c.laufzeit.push(...z.laufzeit); c.pfade.push(...z.pfade);
  }
  for (const k of ["aufrufer", "berechnet", "meta", "require", "laufzeit", "pfade", "unbekannt", "unaufgeloest", "ausserhalb", "paie"]) c[k] = [...new Set(c[k])].sort();
  c.bezug = Object.fromEntries(Object.entries(c.bezug).sort(([a], [b]) => (a < b ? -1 : 1)));
  c.view = diagnoseView(alle.get(VIEW));
  return c;
}

describe("PERF 05.11 · Diagnose — chaque champ lu par l'app survit à la projection du build", () => {
  it("le rendu passe par le React que le build sert : fichiers de production, aucun de développement", async () => {
    const { M } = await umgebung();
    const req = createRequire(import.meta.url);
    // Les fichiers de React EXÉCUTÉS. Le chargeur ESM de Node inscrit aussi au cache, sans les exécuter
    // (loaded = false), les deux branches de `react/index.js` pour en lire les noms d'export.
    const cjs = Object.keys(req.cache).filter((k) => /node_modules[\\/]react(-dom)?[\\/]cjs[\\/]/.test(k) && req.cache[k].loaded)
      .map((k) => k.split(/node_modules[\\/]/).pop().replace(/\\/g, "/"));
    expect(cjs.filter((k) => /development/.test(k))).toEqual([]);
    expect(cjs).toEqual(expect.arrayContaining(["react/cjs/react.production.js", "react/cjs/react-jsx-runtime.production.js", "react-dom/cjs/react-dom-server-legacy.node.production.js"]));
    expect(JSX_PROD.Fragment).toBe(Symbol.for("react.fragment"));
    const vor = PROD.aufrufe;
    expect(html(createElement(M.SeitenAbdeckung, { abdeckung: null }))).toContain("Register wird geladen");
    expect(PROD.aufrufe, "les .jsx de l'app passent par le runtime redirigé").toBeGreaterThan(vor);
    expect(process.env.NODE_ENV, "NODE_ENV rendu avant les modules de l'app").toBe(PROD.env);
  });

  it("① la Tafel, par registerLaden : chaque chemin lu donne la même valeur dans les registres que le build sert", async () => {
    await tafelPasse();
    const { g, a } = await umgebung();
    expect(abweichungen(g.knoten, GATE, G_BUILD)).toEqual([]);
    expect(abweichungen(a.knoten, ABDECKUNG, A_BUILD)).toEqual([]);
  }, 120000);

  it("① GateSweep · chaque vue sans module (contrôle × colonne × état) — même valeur", async () => {
    // Les comptes se calculent sur le registre : une porte ou un contrôle de plus ou de moins ne rougit pas.
    expect({ tore: GATE.tore.length > 0, kontrollen: GATE.kontrollen.length > 0 }).toEqual({ tore: true, kontrollen: true });
    expect(await gateAnsichtenPasse("ohneModul")).toBe((1 + GATE.kontrollen.length) * spalteStand(TOR_SPALTEN));
    const { g } = await umgebung();
    expect(abweichungen(g.knoten, GATE, G_BUILD)).toEqual([]);
  }, 120000);

  it("① GateSweep · chaque vue par module (module × colonne × état, module × contrôle) — même valeur", async () => {
    const module = new Set(GATE.tore.map((t) => t.modul)).size;
    expect(module).toBeGreaterThan(1);
    expect(await gateAnsichtenPasse("proModul")).toBe(module * spalteStand(TOR_SPALTEN) + module * GATE.kontrollen.length);
    const { g } = await umgebung();
    expect(abweichungen(g.knoten, GATE, G_BUILD)).toEqual([]);
  }, 120000);

  it("① GateSweep · chaque détail de porte, et la diagnose ⑥ — même valeur ; ce que ⑥ rend n'emporte rien du registre", async () => {
    expect(await gateDetailPasse()).toBe(GATE.tore.length);
    const { g } = await umgebung();
    expect(abweichungen(g.knoten, GATE, G_BUILD)).toEqual([]);
    // Ce que ⑥ rend part vers lib/diagnose.js : des données simples (chaînes, booléens, null), fraîches, sans
    // objet du registre, sans fonction ni accesseur qui en rendrait un plus tard.
    expect(SECHS.aktionen.length).toBeGreaterThan(100);
    expect(nichtRein(SECHS.aktionen, "aktionen"), "ce que rend aktionenFuerDiagnose").toEqual([]);
    expect(typeof SECHS.aktionenQuelle).toBe("string");
    // Et la méthode le verrait : une porte sous Proxy, un nœud nu, une fonction, un accesseur.
    expect(nichtRein([{ tor: g.proxy.tore[0] }, { roh: GATE.tore[1] }, { spaeter: () => GATE.tore[2] },
      Object.defineProperty({}, "tor", { get: () => GATE.tore[3], enumerable: true })], "x"))
      .toEqual(["x.0.tor : un objet du registre", "x.1.roh : un objet du registre", "x.2.spaeter : une fonction", "x.3.tor : un accesseur"]);
  }, 120000);

  it("① SeitenAbdeckung : chaque vue (profil × résultat présents × colonne × état), chaque détail de fonction — même valeur", async () => {
    const n = await abdeckungPasse();
    const paare = new Set(ABDECKUNG.zeilen.map((z) => `${z.profil}${SEP}${z.result}`)).size;
    const profile = new Set(ABDECKUNG.zeilen.map((z) => z.profil)).size;
    const ergebnisse = new Set(ABDECKUNG.zeilen.map((z) => z.result)).size;
    // Calculés sur le registre : une fonction, un profil, un résultat de plus ou de moins ne rougit pas.
    expect({ zeilen: ABDECKUNG.zeilen.length > 0, profile: profile > 0, ergebnisse: ergebnisse > 0, paare: paare >= Math.max(profile, ergebnisse) })
      .toEqual({ zeilen: true, profile: true, ergebnisse: true, paare: true });
    expect(n).toEqual({ ansichten: (1 + profile + ergebnisse + paare) * spalteStand(FUNKTION_SPALTEN), details: ABDECKUNG.zeilen.length });
    const { a } = await umgebung();
    expect(abweichungen(a.knoten, ABDECKUNG, A_BUILD)).toEqual([]);
  }, 120000);

  it("① la méthode voit ce qu'elle doit voir : motifs lus, chaque ligne lue dans son détail et montrée dans chaque mode où l'app peut la montrer, les lignes montrées suffisent (sondes tout sous Proxy)", async () => {
    const { g, a, M } = await allePassen();
    const mg = motive(g.knoten); const ma = motive(a.knoten);
    for (const m of [
      "erzeugtAm", "summe.portes", "summe.ohne", "kontrollen", "gruende.L",                                    // l'en-tête et le détail
      "quellenLauf4.banc.dateien", "quellenLauf4.ecran.unlesbar", "quellenLauf4.banc.nichtZuordenbar",
      "tore.[]", "tore.length", "tore.[].porte", "tore.[].modul", "tore.[].datei", "tore.[].zeile", "tore.[].kontrollen.AUDIT",
      "tore.[].kontrollen.AUDIT.stand", "tore.[].kontrollen.AUDIT.beleg", "tore.[].kontrollen.AUDIT.zeile", "tore.[].kontrollen.AUDIT.grund",
      "tore.[].kontrollen.AUDIT.banc.stand", "tore.[].kontrollen.AUDIT.banc.beweis.datei", "tore.[].kontrollen.AUDIT.banc.beweis.statut",
      "tore.[].kontrollen.WRONG ACTOR.ecran.stand",
      "tore.[].schreibend", "quelle",                                                                          // la diagnose ⑥ seule
    ]) expect(mg.has(m), `gate : ${m}`).toBe(true);
    for (const m of [
      "erzeugtAm", "regel", "summe.quote", "summe.ausgelassen", "summe.brauchtStaging", "quellenLauf4.ecran.unlesbar",
      "zeilen.[]", "zeilen.[].anker", "zeilen.[].funktion", "zeilen.[].pdf", "zeilen.[].profil", "zeilen.[].result",
      "zeilen.[].szenario", "zeilen.[].wrongRole", "zeilen.[].orakel", "zeilen.[].datei", "zeilen.[].blockiert", "zeilen.[].blockiert.motif",
      "zeilen.[].tore", "zeilen.[].verlauf", "zeilen.[].banc.stand", "zeilen.[].banc.beweis.geste",
      "zeilen.[].folgen.verlauf.banc.stand", "zeilen.[].folgen.rueckweg.banc.beweis.tor", "zeilen.[].folgen.verlauf.ecran.fehlt",
    ]) expect(ma.has(m), `abdeckung : ${m}`).toBe(true);
    // Chaque ligne lue sous Proxy dans son détail : l'oracle d'une fonction, le fichier d'une porte, sur chaque ligne.
    const jede = (s, liste, k) => new Set(s.knoten.filter((r) => r.pfad.length === 2 && r.pfad[0] === liste && r.get.has(k)).map((r) => r.pfad[1])).size;
    expect(jede(a, "zeilen", "orakel")).toBe(ABDECKUNG.zeilen.length);
    expect(jede(g, "tore", "datei")).toBe(GATE.tore.length);

    // Chaque ligne se montre dans une vue de la passe, dans chaque MODE où elle se dessine : une porte selon
    // la colonne (sans contrôle) ou selon le contrôle choisi ; une fonction selon la colonne de ses suites.
    // Calculé par le filtre de l'app ; `ansicht` vérifie sur chaque rendu que le tableau montre ces lignes-là.
    const gezeigt = (vues, filter, modus, id) => {
      const aus = new Set();
      for (const st of vues) for (const x of filter(st).slice(0, MAX_ZEILEN)) aus.add(`${modus(st)}${SEP}${id(x)}`);
      return aus;
    };
    const gv = gateAnsichten(GATE);
    const tore = gezeigt([...gv.ohneModul, ...gv.proModul], (st) => toreFiltern(GATE.tore, GATE.kontrollen, st),
      (st) => (st.kontrolle ? `contrôle ${st.kontrolle}` : `colonne ${st.spalte || "code"}`), (t) => t.porte);
    // Chaque porte dans chacun des 3 + K modes : vrai tant qu'un module tient sous MAX_ZEILEN portes (les vues par
    // module le montrent alors entier) ; sinon, c'est ici que ça se lit.
    const groesster = Math.max(...[...new Set(GATE.tore.map((t) => t.modul))].map((m) => GATE.tore.filter((t) => t.modul === m).length));
    expect(groesster, "un module de plus de MAX_ZEILEN portes : ajoute des vues module × contrôle × état").toBeLessThanOrEqual(MAX_ZEILEN);
    expect(tore.size).toBe((3 + GATE.kontrollen.length) * GATE.tore.length);
    const fFilter = (st) => funktionenFiltern(ABDECKUNG.zeilen, st);
    const fModus = (st) => `colonne ${st.spalte || "banc"}`;
    const funktionen = gezeigt(abdeckungAnsichten(ABDECKUNG), fFilter, fModus, (z) => z.anker);
    // Les fonctions : la passe montre tout ce que montrent TOUS les états du filtre de l'app (vides compris) ;
    // celles qu'aucun état ne montre dans une colonne sont, calculé sur le registre (sans indice ni compte
    // écrit), exactement celles qui viennent après les MAX_ZEILEN premières de leur état le plus étroit (leur
    // profil, leur résultat, la colonne, leur état dans la colonne) : l'app ne les y montre jamais (au 06.11,
    // 25 fonctions en colonne écran).
    const profileAlle = [...new Set(ABDECKUNG.zeilen.map((z) => z.profil))];
    const ergebnisseAlle = [...new Set(ABDECKUNG.zeilen.map((z) => z.result))];
    const alle = [];
    for (const profil of ["", ...profileAlle]) for (const ergebnis of ["", ...ergebnisseAlle])
      for (const spalte of FUNKTION_SPALTEN) for (const stand of ["", ...staendeFuer(spalte)]) alle.push({ profil, ergebnis, spalte, stand });
    expect(alle.length).toBe((1 + profileAlle.length) * (1 + ergebnisseAlle.length) * spalteStand(FUNKTION_SPALTEN));
    const erreichbar = gezeigt(alle, fFilter, fModus, (z) => z.anker);
    expect([...erreichbar].filter((x) => !funktionen.has(x))).toEqual([]);
    const nie = ABDECKUNG.zeilen.flatMap((z, i) => FUNKTION_SPALTEN.filter((sp) => !erreichbar.has(`colonne ${sp}${SEP}${z.anker}`)).map((sp) => `${sp} ${i}`));
    const eng = new Map();   // l'état le plus étroit d'une ligne dans une colonne → ses lignes, filtrées une fois
    const engVon = (z, sp) => {
      const st = { profil: z.profil, ergebnis: z.result, spalte: sp, stand: funktionZustand(z, sp).z };
      const k = Object.values(st).join(SEP);
      if (!eng.has(k)) eng.set(k, fFilter(st));
      return eng.get(k);
    };
    const spaet = ABDECKUNG.zeilen.flatMap((z, i) => FUNKTION_SPALTEN.filter((sp) => engVon(z, sp).indexOf(z) >= MAX_ZEILEN).map((sp) => `${sp} ${i}`));
    expect(nie, "ce qu'aucun état ne montre = ce qui vient après les MAX_ZEILEN premières de son état le plus étroit").toEqual(spaet);
    expect(funktionen.size + nie.length, "chaque (colonne, fonction) est montrée par la passe, ou l'app ne la montre jamais").toBe(2 * ABDECKUNG.zeilen.length);

    // Les sondes : une vue ou un détail rendus TOUT sous Proxy ne lisent rien que les passes n'aient noté.
    const module = [...new Set(GATE.tore.map((t) => t.modul))];
    const gateProben = [
      { spalte: "code" }, { spalte: "code", stand: "rot" }, { spalte: "code", stand: "gruen", kontrolle: "AUDIT" },
      { spalte: "banc", stand: "offen" }, { spalte: "banc", stand: "gruen", kontrolle: "RÜCKWEG" }, { spalte: "ecran", kontrolle: "WRONG ACTOR" },
      { modul: module[module.length - 1], spalte: "banc", stand: "rot" }, { modul: module[0], kontrolle: "AUDIT" }, { modul: module[3], spalte: "ecran", stand: "offen" },
    ];
    for (const start of gateProben) {
      const ganz = spion(GATE);
      html(createElement(M.GateSweep, { gate: ganz.proxy, start }));
      expect(ganz.knoten.length, JSON.stringify(start)).toBeGreaterThan(GATE.tore.length);
      expect(fehlenIn(g.knoten, ganz.knoten), JSON.stringify(start)).toEqual([]);
    }
    for (const t of [GATE.tore[0], GATE.tore[GATE.tore.length - 1]]) {
      const ganz = spion(GATE);
      torDetail(M, ganz.proxy, t.porte);
      expect(fehlenIn(g.knoten, ganz.knoten), t.porte).toEqual([]);
    }
    const z0 = ABDECKUNG.zeilen[0];
    const abdeckungProben = [
      { spalte: "banc" }, { spalte: "ecran", stand: "offen" }, { profil: "mitarbeiter", spalte: "ecran", stand: "gruen" },
      { ergebnis: "PASS", spalte: "banc", stand: "rot" }, { profil: "mitarbeiter", ergebnis: "PASS", spalte: "ecran" },
      { profil: z0.profil, ergebnis: z0.result, spalte: "banc", stand: "offen" }, { ergebnis: "BLOCKED", spalte: "ecran" },
    ];
    for (const start of abdeckungProben) {
      const ganz = spion(ABDECKUNG);
      html(createElement(M.SeitenAbdeckung, { abdeckung: ganz.proxy, start }));
      expect(ganz.knoten.length, JSON.stringify(start)).toBeGreaterThan(ABDECKUNG.zeilen.length);
      expect(fehlenIn(a.knoten, ganz.knoten), JSON.stringify(start)).toEqual([]);
    }
    for (const z of [ABDECKUNG.zeilen[0], ABDECKUNG.zeilen[ABDECKUNG.zeilen.length - 1]]) {
      const ganz = spion(ABDECKUNG);
      funktionDetail(M, ganz.proxy, z.anker);
      expect(fehlenIn(a.knoten, ganz.knoten), z.anker).toEqual([]);
    }
    // Et la comparaison le verrait : une lecture que la passe n'a pas, ajoutée au relevé, est nommée (la dernière
    // porte qui porte une cellule banc d'AUDIT, cherchée dans le registre).
    const ganz = spion(GATE);
    const letzte = GATE.tore.findLastIndex((t) => istObjekt(t.kontrollen) && istObjekt(t.kontrollen.AUDIT) && istObjekt(t.kontrollen.AUDIT.banc));
    expect(letzte).toBeGreaterThanOrEqual(0);
    void ganz.proxy.tore[letzte].kontrollen.AUDIT.banc.n;
    expect(fehlenIn(g.knoten, ganz.knoten)).toContain(`get tore.${letzte}.kontrollen.AUDIT.banc.n`);
  }, 120000);

  it("① contrôles négatifs : un champ lu, retiré à tort à chaque niveau des listes, est vu ; les non-lecteurs ne reçoivent aucun objet du registre", async () => {
    const { g, a } = await allePassen();
    /** Une copie du registre sans la clé `k` à chaque nœud du motif (« * » = chaque clé ou indice). */
    const ohne = (o, motiv, k) => {
      if (!istObjekt(o)) return o;
      const c = Array.isArray(o) ? o.slice() : { ...o };
      if (!motiv.length) { delete c[k]; return c; }
      const [kopf, ...rest] = motiv;
      for (const x of kopf === "*" ? Object.keys(o) : [].concat(kopf)) if (x in o) c[x] = ohne(o[x], rest, k);
      return c;
    };
    const faelle = [
      // [liste, registre, motif, clé, ce que la méthode doit dire et rien d'autre]
      ["GATE_WURZEL_WEG", "g", [], "erzeugtAm", /^get erzeugtAm$/],
      ["GATE_TOR_WEG", "g", ["tore", "*"], "datei", /^get tore\.\d+\.datei$/],
      ["ZELLE_WEG (Gate)", "g", ["tore", "*", "kontrollen", "*", ["banc", "ecran"]], "stand", /^get tore\.\d+\.kontrollen\.[^.]+\.(banc|ecran)\.stand$/],
      ["QUELLE_WEG (Gate)", "g", ["quellenLauf4", ["banc", "ecran"]], "dateien", /^get quellenLauf4\.(banc|ecran)\.dateien$/],
      ["ABDECKUNG_WURZEL_WEG", "a", [], "regel", /^get regel$/],
      ["ZEILE_WEG", "a", ["zeilen", "*"], "orakel", /^get zeilen\.\d+\.orakel$/],
      ["ZELLE_WEG (Abdeckung)", "a", ["zeilen", "*", ["banc", "ecran"]], "beweis", /^get zeilen\.\d+\.(banc|ecran)\.beweis(\.\w+)?$/],
      ["FOLGE_ZELLE_WEG", "a", ["zeilen", "*", "folgen", "*", ["banc", "ecran"]], "fehlt", /^get zeilen\.\d+\.folgen\.[^.]+\.(banc|ecran)\.fehlt$/],
      ["QUELLE_WEG (Abdeckung)", "a", ["quellenLauf4", ["banc", "ecran"]], "unlesbar", /^get quellenLauf4\.(banc|ecran)\.unlesbar$/],
    ];
    for (const [liste, wer, motiv, k, erwartet] of faelle) {
      const [s, voll, gebautesRegister] = wer === "g" ? [g, GATE, G_BUILD] : [a, ABDECKUNG, A_BUILD];
      const ab = abweichungen(s.knoten, voll, ohne(gebautesRegister, motiv, k));
      expect(ab.length, `${liste} + ${k}`).toBeGreaterThan(0);
      expect(ab.filter((x) => !erwartet.test(x)), `${liste} + ${k} : rien d'autre`).toEqual([]);
    }
    // `in`, l'énumération des clés et un tableau de valeurs simples (comparé entier) se notent et se comparent aussi.
    const voll = { a: 1, b: { c: 2, d: 3 }, l: [{ x: 1 }, { x: 2 }], f: ["p", "q"] };
    const s = spion(voll);
    expect("a" in s.proxy).toBe(true);
    expect(Object.keys(s.proxy.b)).toEqual(["c", "d"]);
    expect(s.proxy.l.map((e) => e.x)).toEqual([1, 2]);
    expect(s.proxy.f.join()).toBe("p,q");
    expect(abweichungen(s.knoten, voll, { b: { c: 2 }, l: [{ x: 1 }, {}], f: ["p"] }))
      .toEqual(["get f", "has a", "keys b", "has b.d", "get l.1.x"]);
    expect(abweichungen(s.knoten, voll, voll)).toEqual([]);

    // Les non-lecteurs : appelés pendant les passes, jamais avec un objet du registre.
    expect(FREMD).toEqual([]);
    for (const n of ["tt", "berlinZeit", "clean", "JosanWahl"]) expect(NICHT_LESER.aufrufe[n] || 0, n).toBeGreaterThan(100);
    // Et ils le verraient : un Proxy, une copie de liste, un nœud nu, un enfant d'élément.
    NICHT_LESER.huellen.tt(g.proxy.summe);
    NICHT_LESER.huellen.clean(GATE.tore[0]);
    NICHT_LESER.huellen.JosanWahl({ value: "x", children: [createElement("option", { value: a.proxy.zeilen })] });
    expect(FREMD.splice(0)).toEqual(["tt[0]", "clean[0]", "JosanWahl › children[0] › value"]);
  }, 120000);

  it("② la projection retire, mesuré, ce que ses listes disent ; aucune clé retirée lue hors homonymes, chacun lié et lu à un niveau que rien ne retire ; aucune chaîne nue, aucun accès calculé hors ceux nommés, aucune énumération ; la provenance des homonymes est celle-là ; ce qui sort de ⑥ n'est fait que de valeurs simples", () => {
    // La projection, MESURÉE sur son transform pour les registres réels et le squelette : chaque liste à son niveau,
    // rien d'autre, nulle part ailleurs — pour ces deux entrées-là (P01, dans « NON COUVERT »).
    const gemessen = Object.fromEntries([...ENTFERNT].map(([n, ks]) => [n, [...ks].sort()]).sort(([a], [b]) => (a < b ? -1 : 1)));
    const gesagt = Object.fromEntries(Object.keys(gemessen).map((n) => {
      const regel = REGELN.find(([g]) => globRe(g).test(n));
      return [n, regel ? [...LISTEN[regel[1]]].sort() : "aucune liste ne le dit"];
    }));
    expect(gemessen, "la projection retire, mesuré, ce que ses listes disent, au niveau où elles le disent").toEqual(gesagt);
    expect(REGELN.filter(([g]) => !Object.keys(gemessen).some((n) => globRe(g).test(n))).map(([g]) => g), "chaque liste agit").toEqual([]);
    expect([...WEG.keys()].sort()).toEqual([...new Set(Object.values(LISTEN).flat())].sort());

    const r = pruefe(leserQuellen());
    expect(r.verboten, "une clé que la projection retire, lue par un lecteur : si le receveur est d'un autre niveau, c'est un homonyme (HOMONYME, avec son niveau)").toEqual([]);
    expect(r.nackt, "une clé retirée écrite en chaîne nue dans un lecteur (x[\"clé\"], une liste de clés…)").toEqual([]);
    expect(r.aufzaehlung, "une énumération dans un lecteur (Object.keys, values, entries, for…in…) : elle lirait chaque clé, retirée ou non").toEqual([]);
    expect(r.berechnet, "un accès calculé (x[k], `k in x` calculé) : si k ne peut être une clé retirée, épingle-le dans BERECHNET avec la liaison de k").toEqual(BERECHNET);
    expect(r.herkunft, "la provenance d'un homonyme a changé : vérifie ce qu'il reçoit, puis épingle HERKUNFT").toEqual(HERKUNFT);
    // Pas d'homonyme dormant : chacun est encore rencontré ; chacun dit pourquoi il passe, et à quel niveau il lit.
    expect(HOMONYME.filter((h) => !r.getroffen.has(h)).map((h) => `${h[1]} : ${h[2]}`), "un homonyme épinglé que les lecteurs ne contiennent plus : retire-le de HOMONYME").toEqual([]);
    for (const [k, , , , warum, niveaus] of HOMONYME) {
      expect(WEG.has(k), k).toBe(true);
      expect(warum.length, k).toBeGreaterThan(20);
      expect(niveaus.length, k).toBeGreaterThan(0);
    }
    // Et ce niveau, recoupé avec la projection mesurée : elle n'y retire pas la clé qu'il lit.
    expect(HOMONYME.flatMap(homonymNiveau), "un homonyme lu à un niveau où la projection retire sa clé").toEqual([]);

    // ⑥ : ce que rendent aktionenFuerDiagnose et aktionenQuelleFuerDiagnose part vers lib/diagnose.js. Chaque feuille
    // est une valeur simple (chaîne de clean, littéral, comparaison) : aucun objet, aucune fonction, aucun accesseur
    // du registre n'en sort, dans aucune branche, jouée ou non.
    expect(r.ausgabe.unsicher, "ce qui sort de ⑥ doit être une valeur simple : un objet, une fonction ou un membre du registre partirait vers lib/diagnose.js").toEqual([]);
    expect(r.ausgabe.sicher).toEqual(expect.arrayContaining([
      "aktionenFuerDiagnose : null", "aktionenFuerDiagnose[].id : clean(t.porte)", "aktionenFuerDiagnose[].typ : clean(t.modul)",
      "aktionenFuerDiagnose[].hatVerlauf : true", "aktionenFuerDiagnose[].befreit : clean(audit && audit.grund)",
      "aktionenQuelleFuerDiagnose : \"\"", "aktionenQuelleFuerDiagnose ⟸ woher : clean(registre.quelle)",
    ]));
  }, 120000);

  it("② le garde voit ce qu'il doit voir : les mutants des revues et de leurs classes, appliqués en mémoire, rougissent ; une lecture de plus d'un champ déjà lu, ou une sortie simple de plus de ⑥, non", () => {
    const echt = leserQuellen();
    const basis = pruefe(echt);
    const mute = (datei, aenderungen) => mutiert(echt, datei, aenderungen);
    const DETAIL_SA = `<div className="kf-item-z"><span>{tt("Orakel")}</span><span className="fns">{offen.orakel || "—"}</span></div>`;
    const DETAIL_GS = `<span className="fns">{offen.datei}:{offen.zeile}</span></div>`;
    const BEIDE = `<div className="kf-item-z"><span>{tt("Auf beiden Seiten grün")}: <b>{zaehler.beide}</b></span></div>`;
    const BLOCKED_FOLGE = `    return b.grund ? { z: "blockiert", grund: b.grund } : { z: "rot", ohneBeleg: true };\n  }\n  return { z: "offen", unbekannt: true };\n}\n\n/** Le filtre des portes`;
    /** La branche BLOCKED de folgeZustand (aucune suite BLOCKED aujourd'hui : ① ne la joue pas) lit la cellule autrement. */
    const blocked = (zeilen) => [[BLOCKED_FOLGE, BLOCKED_FOLGE.replace("    return b.grund ?", `    ${zeilen}\n    if (!b.grund && motiv) return { z: "blockiert", grund: motiv };\n    return b.grund ?`)]];
    const SUCHE = `.find((v) => typeof v === "string" && v !== c.stand)`;
    const SPALTEN = `export const SPALTEN = Object.freeze(["code", "banc", "ecran"]);`;
    const TYP = `typ: clean(t.modul) || "?",`;
    const SUITE = `<span key={sp} data-spalte={sp} data-stand={r.z}>{SYMBOL[r.z]} {spaltenName(sp)}: {zustandWort(r.z)}`;
    const faelle = [
      // [ce que dit la revue, fichier, [[avant, après]…], ce qui doit changer (null : rien d'épinglé ne change)]
      ["R23 : zeilen[].brauchtStaging sous un filtre profil × colonne écran, receveur nommé s", "GateSweepTafel.jsx",
        [[BEIDE, `${BEIDE}\n      {profil && spalte === "ecran" ? <div className="fns">{gefiltert.filter((s) => s.brauchtStaging).length}</div> : null}`]], "verboten"],
      ["R07 : { quelle } déstructuré d'une fonction dans un gestionnaire", "GateSweepTafel.jsx",
        [[DETAIL_SA, `${DETAIL_SA}\n          <span onClick={() => { const { quelle } = offen; console.log(quelle); }} />`]], "verboten"],
      ["R13 : folgeZustand lit c.grund dans la branche BLOCKED", "registerSpalten.js",
        [[BLOCKED_FOLGE, BLOCKED_FOLGE.replace(`return b.grund ? { z: "blockiert", grund: b.grund } :`, `return b.grund ? { z: "blockiert", grund: b.grund } : c.grund ? { z: "blockiert", grund: c.grund } :`)]], "verboten"],
      ["revue 4 : folgeZustand, const grund = b.grund || c.grund", "registerSpalten.js",
        [[BLOCKED_FOLGE, BLOCKED_FOLGE.replace(`return b.grund ? { z: "blockiert", grund: b.grund } : { z: "rot", ohneBeleg: true };`, `const grund = b.grund || c.grund; return grund ? { z: "blockiert", grund } : { z: "rot", ohneBeleg: true };`)]], "verboten"],
      ["R19 : un sous-composant d'un autre fichier reçoit la porte", "GateSweepTafel.jsx",
        [[`import JosanWahl from "../../gemeinsam/JosanWahl.jsx";`, `import JosanWahl from "../../gemeinsam/JosanWahl.jsx";\nimport TorKopf from "./TorKopf.jsx";`]], "importe"],
      ["la Tafel lit offen.kanal dans un gestionnaire", "GateSweepTafel.jsx", [[DETAIL_SA, `${DETAIL_SA}\n          <span onClick={() => console.log(offen.kanal)} />`]], "verboten"],
      ["la Tafel lit offen.repository (détail d'une porte)", "GateSweepTafel.jsx", [[DETAIL_GS, `<span className="fns">{offen.datei}:{offen.zeile} {offen.repository}</span></div>`]], "verboten"],
      ["aktionenFuerDiagnose lit t.repository", "sammler.js", [[TYP, `${TYP} repo: t.repository,`]], "verboten"],
      ["une clé en gabarit", "GateSweepTafel.jsx", [[DETAIL_SA, `${DETAIL_SA}\n          {offen[\`kanal\`]}`]], "verboten"],
      ["une clé en chaîne nue, gardée dans une constante", "GateSweepTafel.jsx", [[`const MAX_ZEILEN = 120;`, `const MAX_ZEILEN = 120;\nconst FELD = "kanal";`]], "nackt"],
      ["une clé calculée d'une autre façon", "GateSweepTafel.jsx", [[DETAIL_SA, `${DETAIL_SA}\n          {offen[["ka", "nal"].join("")]}`]], "berechnet"],
      ["une énumération : Object.keys", "GateSweepTafel.jsx", [[DETAIL_SA, `${DETAIL_SA}\n          {Object.keys(offen).length}`]], "aufzaehlung"],
      ["une énumération : props étalées", "GateSweepTafel.jsx",
        [[`<SpaltenZaehler spalte="banc" z={zaehler.banc} quelle={quellen && quellen.banc} />\n      <SpaltenZaehler spalte="ecran" z={zaehler.ecran} quelle={quellen && quellen.ecran} />\n      <div className="kf-item-z"><span>`,
          `<SpaltenZaehler spalte="banc" z={zaehler.banc} quelle={quellen && quellen.banc} {...offen} />\n      <SpaltenZaehler spalte="ecran" z={zaehler.ecran} quelle={quellen && quellen.ecran} />\n      <div className="kf-item-z"><span>`]], "spreizung"],
      ["un homonyme dont la liaison change de niveau", "GateSweepTafel.jsx", [[`const s = abdeckung.summe;`, `const s = abdeckung.zeilen[0];`]], "verboten"],
      ["une provenance changée : KontrollZellen reçoit une cellule de suite", "GateSweepTafel.jsx", [[`c={t.kontrollen[kontrolle] || {}}`, `c={(t.kontrollen[kontrolle] || {}).banc || {}}`]], "herkunft"],
      ["une provenance changée : la liste filtrée devient la racine", "GateSweepTafel.jsx", [[`const gefiltert = useMemo(() => funktionenFiltern(zeilen,`, `const gefiltert = useMemo(() => [abdeckung].concat(zeilen) && funktionenFiltern(zeilen,`]], "herkunft"],
      ["une globale de plus (un journal)", "registerSpalten.js", [[`export function beideGruen(zeilen) {`, `export function beideGruen(zeilen) {\n  if (!zeilen) console.log(zeilen);`]], "erwaehnung"],
      ["une aide du module appelée par ⑥", "sammler.js", [[`const schreibend = tore.filter((t) => t && t.schreibend);`, `const schreibend = tore.filter((t) => t && t.schreibend && !SCHICHTEN_MERK.has(t));`]], "importe"],
      // E1 et sa classe : une énumération dans la branche BLOCKED de folgeZustand, qui lirait le `grund` que FOLGE_ZELLE_WEG retire.
      ["E1 (revue) : Object.values passé en rappel", "registerSpalten.js", blocked(`const motiv = [c].flatMap(Object.values)${SUCHE};`), "erwaehnung"],
      ["E1 (revue) : Object déstructuré, appelé sous un autre nom", "registerSpalten.js",
        [[SPALTEN, `const { values: werte } = Object;\n${SPALTEN}`], ...blocked(`const motiv = werte(c)${SUCHE};`)], "erwaehnung"],
      ["E1 : Object atteint par un accès calculé", "registerSpalten.js", blocked(`const motiv = Object["values"](c)${SUCHE};`), "erwaehnung"],
      ["E1 : Object atteint par le constructeur d'un objet", "registerSpalten.js", blocked(`const motiv = ({}).constructor.values(c)${SUCHE};`), "vokabular"],
      ["E1 : le constructeur atteint par des clés littérales", "registerSpalten.js", blocked(`const motiv = c["constructor"]["values"](c)${SUCHE};`), "vokabular"],
      ["E1 : Reflect", "registerSpalten.js", blocked(`const motiv = Reflect.ownKeys(c).map((k) => c[k])${SUCHE};`), "erwaehnung"],
      ["E1 : JSON", "registerSpalten.js", blocked(`const motiv = JSON.stringify(c).length > 99 ? "lang" : "";`), "erwaehnung"],
      ["E1 : globalThis", "registerSpalten.js", blocked(`const motiv = globalThis.Object.values(c)${SUCHE};`), "erwaehnung"],
      ["E1 : structuredClone", "registerSpalten.js", blocked(`const motiv = structuredClone(c) ? "" : "";`), "erwaehnung"],
      ["E1 : le reste d'un objet (RestElement)", "registerSpalten.js", blocked(`const { stand: s0, ...rest } = c; const motiv = s0 && rest.beweis ? "" : "";`), "spreizung"],
      ["E1 : un objet étalé (SpreadElement)", "registerSpalten.js", blocked(`const kopie = { ...c }; const motiv = kopie.beweis ? "" : "";`), "spreizung"],
      ["E1 : for…in", "registerSpalten.js", blocked(`let motiv = ""; for (const k in c) motiv = motiv || (k === "stand" ? "" : k);`), "aufzaehlung"],
      ["E1 : React reçoit une cellule de suite en style (une branche que les données ne jouent pas)", "GateSweepTafel.jsx",
        [[SUITE, SUITE.replace("data-stand={r.z}>", `data-stand={r.z} style={r.z === "blockiert" ? c : null}>`)]], "stil"],
      ["E1 : un composant importé reçoit une ligne du registre", "GateSweepTafel.jsx",
        [[`<JosanWahl className="inp sm" value={modul} onChange={neu(setModul)}>`, `<JosanWahl className="inp sm" value={modul} onChange={neu(setModul)} data-tor={offen}>`]], "anNichtLeser"],
      ["E1 : une option d'un composant importé reçoit une porte, dans une branche que les données ne jouent pas", "GateSweepTafel.jsx",
        [[`{module.map((m) => <option key={m} value={m}>{m}</option>)}`, `{module.map((m) => <option key={m} value={m === "" ? offen : m}>{m}</option>)}`]], "anNichtLeser"],
      ["E1 : une fonction d'un non-lecteur reçoit une porte", "GateSweepTafel.jsx", [[`<td>{t.modul}</td>`, `<td>{t.modul}{t.modul ? "" : tt(t)}</td>`]], "anNichtLeser"],
      ["E1 : une clé demandée par `in`, calculée", "registerSpalten.js", blocked(`const k = ["gr", "und"].join(""); const motiv = k in c ? "" : "";`), "berechnet"],
      ["témoin, légitime : Math.max dans un lecteur — rougit, et dit quoi épingler (ERWAEHNUNG)", "GateSweepTafel.jsx", [[`const MAX_ZEILEN = 120;`, `const MAX_ZEILEN = Math.max(120, 0);`]], "erwaehnung"],
      ["témoin, légitime : une lecture de plus d'un champ déjà lu — rien d'épinglé ne change", "GateSweepTafel.jsx", [[`<td>{t.modul}</td>`, `<td>{t.modul}{t.modul ? "" : "—"}</td>`]], null],
      // E2 et sa classe : un objet du registre qui sortirait de ⑥ vers lib/diagnose.js, branche jouée ou non.
      ["E2 (revue) : la porte sort de ⑥", "sammler.js", [[TYP, `${TYP}\n      tor: t,`]], "ausgabe"],
      ["E2b (revue) : la porte sort paresseusement (une fonction)", "sammler.js", [[TYP, `${TYP}\n      tor: () => t,`]], "ausgabe"],
      ["E2 : la porte sort par un accesseur", "sammler.js", [[TYP, `${TYP}\n      get tor() { return t; },`]], "ausgabe"],
      ["E2 : la porte sort étalée", "sammler.js", [[TYP, `${TYP}\n      ...t,`]], "ausgabe"],
      ["E2 : la porte sort dans une branche que les données ne jouent pas", "sammler.js", [[TYP, `${TYP}\n      tor: stand === "offen" ? t : null,`]], "ausgabe"],
      ["E2 : la sortie passe par un nom, complétée avant de sortir", "sammler.js",
        [[`    return {\n      id: clean(t.porte) || "?",`, `    const aktion = {\n      id: clean(t.porte) || "?",`],
          [`(clean(audit && audit.grund) || ""),\n    };\n  });`, `(clean(audit && audit.grund) || ""),\n    };\n    aktion.tor = t;\n    return aktion;\n  });`]], "ausgabe"],
      ["E2 : la source de ⑥ sort telle quelle", "sammler.js", [["return wann ? `${woher}, ${wann}` : woher;", "return wann ? `${woher}, ${wann}` : registre;"]], "ausgabe"],
      ["témoin, légitime : une sortie simple de plus de ⑥ (un booléen) — rien d'épinglé ne change", "sammler.js", [[TYP, `${TYP}\n      geprueft: stand !== null,`]], null],
      ["témoin, légitime : une sortie simple de plus de ⑥ (un morceau de chaîne) — rien d'épinglé ne change", "sammler.js", [[TYP, `${TYP}\n      kurz: clean(t.porte).slice(0, 3),`]], null],
    ];
    for (const [was, datei, aenderungen, wo] of faelle) {
      const r = mute(datei, aenderungen);
      if (wo) expect(wert(r, wo) !== wert(basis, wo), was).toBe(true);
      else expect(EPINGLE.filter((k) => wert(r, k) !== wert(basis, k)), was).toEqual([]);
    }
    // Et rien ne bouge sans mutation.
    expect(pruefe(echt)).toEqual(basis);

    // Les non-lecteurs, mutés en mémoire de même.
    const JW = "src/modules/gemeinsam/JosanWahl.jsx";
    const nl = (lesen) => Object.entries(nichtLeserHuelle(lesen)).flatMap(([d, code]) => releve(d, code).zugriffe.map((z) => `${z.wo} : ${z.wer}`));
    expect(nl(lies)).toEqual([]);
    expect(nl((d) => (d === JW ? `${lies(d)}\nexport const kanalVon = (x) => x.kanal;\n` : lies(d))), "un non-lecteur qui lirait un champ retiré").toEqual(["src/modules/gemeinsam/JosanWahl.jsx#kanalVon : x.kanal"]);
    // Un commentaire n'est jamais lu comme du code.
    expect(releve("x.js", "// offen.kanal\n/* tor.repository */ const x = 1;").zugriffe).toEqual([]);
  }, 120000);

  it("② les lecteurs sont ceux-là : leurs imports, chaque mention d'une globale, leur vocabulaire, leurs étalements, leurs style, ce qu'ils passent aux non-lecteurs ; les non-lecteurs ne nomment aucune clé retirée", () => {
    const r = pruefe(leserQuellen());
    expect(r.importe, "un import neuf dans un lecteur : ce qu'il reçoit du registre se lit alors ailleurs ; fais-en un lecteur (LESER) ou un non-lecteur nommé (NICHT_LESER_MODULE), puis épingle-le dans IMPORTE").toEqual(IMPORTE);
    // Chaque import d'un lecteur est un lecteur ou un non-lecteur nommé.
    expect([...new Set(Object.values(r.importe).flat().map((x) => (x.match(/("[^"]+")/) || [])[1]).filter(Boolean))]
      .filter((q) => !LESER_MODULE.has(q) && !NICHT_LESER_MODULE[q]), "un import d'un lecteur qui n'est ni un lecteur ni un non-lecteur nommé").toEqual([]);
    // Les listes blanches : une mention, un nom, un étalement, un style, un attribut de plus rougit et se lit dans le diff.
    expect(r.erwaehnung, "une mention de globale non épinglée (Object, Reflect, JSON… en rappel, déstructurés, par un accès calculé) : si elle ne touche aucun objet du registre, épingle-la dans ERWAEHNUNG avec sa raison")
      .toEqual(Object.fromEntries(ERWAEHNUNG.map(([e, n]) => [e, n]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))));
    for (const [e, , warum] of ERWAEHNUNG) expect(warum.length, e).toBeGreaterThan(20);
    const vok = Object.fromEntries(Object.entries(VOKABULAR).map(([d, w]) => [d, w.split(" ")]));
    expect(Object.fromEntries(Object.keys(LESER).map((d) => [d, {
      neu: r.vokabular[d].filter((k) => !vok[d].includes(k)), weg: vok[d].filter((k) => !r.vokabular[d].includes(k)),
    }])), "un nom de propriété neuf dans un lecteur (constructor, __proto__… ou un champ neuf) : vérifie WEG, puis ajoute-le à VOKABULAR")
      .toEqual(Object.fromEntries(Object.keys(LESER).map((d) => [d, { neu: [], weg: [] }])));
    expect(r.spreizung, "un étalement ou un reste : épingle-le dans SPREIZUNG s'il n'énumère aucun objet du registre").toEqual(SPREIZUNG.map(([s]) => s).sort());
    expect(r.stil, "React énumère l'objet d'un style").toEqual([...STIL].sort());
    expect(r.anNichtLeser, "ce qu'un lecteur passe à un non-lecteur (JosanWahl, tt, clean, berlinZeit) : si rien du registre n'y part, épingle-le dans AN_NICHT_LESER").toEqual([...AN_NICHT_LESER].sort());
    // Les non-lecteurs, et tout ce qu'ils importent : aucune clé retirée nommée, même s'ils recevaient un objet du registre.
    const huelle = nichtLeserHuelle();
    expect(Object.keys(huelle).sort(), "les non-lecteurs et ce qu'ils importent : un fichier de plus est vérifié ci-dessous ; ajoute-le ici").toEqual(["src/i18n.js", "src/lib/dates.js", "src/lib/format.js", "src/lib/hotfixUhrzeitLesen1215.js", "src/lib/schalterKarte.js", "src/modules/gemeinsam/JosanWahl.jsx", "src/modules/gemeinsam/josanWahlOptionen.js"]);
    expect(Object.entries(huelle).flatMap(([d, code]) => { const x = releve(d, code); return [...x.zugriffe.map((z) => `${z.wo} : ${z.wer}`), ...x.nackt]; }), "un non-lecteur, ou ce qu'il importe, nomme une clé retirée").toEqual([]);
    // clean, la feuille sûre de ⑥ : une chaîne, quoi qu'on lui donne.
    expect([{}, [], null, undefined, 7, "a  b", GATE.tore[0]].map((x) => typeof CLEAN(x))).toEqual(Array(7).fill("string"));
  }, 120000);

  it("② le recensement de src/, première moitié (par poids) : chaque fichier de code lu entier, sans préfiltre ; ce qui y charge autrement que par une source littérale (import() calculé, import.meta hors env, require, eval, Function, chemin écrit vers diagnose/ ou un .json) est épinglé avec sa raison ; les entrées du build n'ajoutent rien", () => {
    // Les entrées du build : index.html, un script de module (src/main.jsx, recensé) et un script classique de public/
    // (copié tel quel, jamais lié) ; vite.config.js ne nomme ni autre entrée ni alias.
    expect(eintritte(), "index.html : un script de plus (en ligne ou par src) échapperait au recensement ; s'il ne charge ni un registre ni un lecteur, ajoute-le ici avec sa raison").toEqual(["classique /boot-wache.js", "module /src/main.jsx"]);
    const konfig = lies("vite.config.js");
    // 14.11.2026 (LOT H, 11.11) — UN ALIAS EST ARRIVÉ, MAIS PAS DANS LE BUILD.
    //  Le pin testait le mot « alias » sur TOUT le fichier. Celui qui est
    //  apparu est `test.alias` : il remplace @electric-sql/pglite par la base
    //  modèle des BANCS (src/__tests__/_pglite-modell.js). Vitest le lit, le
    //  build de l'app jamais — il ne peut donc soustraire aucun module de l'app
    //  au recensement, qui suit les sources littérales depuis src/main.jsx.
    //  Ce que la clause doit garder, et garde : AUCUN alias du build, aucune
    //  entrée de plus. Un alias d'app porterait le compte à 2, ou vivrait hors
    //  du bloc `test:`, et ces trois lignes rougiraient.
    expect(/\binput\s*:/.test(konfig), "vite.config.js : une entrée de plus échapperait au recensement").toBe(false);
    expect((konfig.match(/\balias\b/g) || []).length, "un alias de plus dans vite.config.js : s'il est au build, il soustrait des modules au recensement").toBe(1);
    expect([konfig.includes("alias: [{ find: /^@electric-sql"), konfig.indexOf("alias:") > konfig.indexOf("test: {")],
      "le seul alias du fichier est celui des bancs (test.alias, base modèle PGlite), dans le bloc test:").toEqual([true, true]);
    const alle = srcQuellen();
    const [erste, zweite] = haelften(alle);
    expect([erste.length, zweite.length].every((n) => n > 200), "deux moitiés").toBe(true);
    const roh = erste.map((rel) => zensusDatei(rel, alle[rel]));
    const von = (k) => [...new Set(roh.flatMap((z) => z[k]))].sort();
    const hier = (pins) => Object.keys(pins).filter((x) => erste.includes(x.slice(0, x.indexOf(" : ")))).sort();
    expect(von("berechnet"), "un import() à source calculée : s'il ne peut charger ni un registre ni un lecteur, épingle-le dans IMPORT_BERECHNET avec sa raison").toEqual(hier(IMPORT_BERECHNET));
    expect(von("meta"), "import.meta hors import.meta.env (glob, url…) : épingle-le dans IMPORT_META avec sa raison").toEqual(hier(IMPORT_META));
    expect(von("require"), "require : épingle-le dans REQUIRE_NUTZUNG avec sa raison").toEqual(hier(REQUIRE_NUTZUNG));
    expect(von("laufzeit"), "eval ou Function : du code construit à l'exécution ; épingle-le dans LAUFZEIT avec sa raison").toEqual(hier(LAUFZEIT));
    expect(von("pfade"), "une chaîne ou un gabarit qui nomme diagnose/ ou un .json : épingle-le dans PFADE avec sa raison").toEqual(hier(PFADE));
  }, 120000);

  it("② le recensement de src/, seconde moitié et le tout : seuls registerLaden, la Tafel et DiagnoseView chargent un registre ou un lecteur ; tout le reste est épinglé ; aucune source nue inconnue, aucun import non résolu, aucun fichier atteint hors de src/ ; DiagnoseView ne fait que passer le Gate Sweep à ⑥ ; les mutants du recensement rougissent", () => {
    const alle = srcQuellen();
    expect(alle["src/main.jsx"]).toBeTruthy();
    expect(Object.keys(alle).filter(paieName), "PAIE : aucun fichier de paie dans srcQuellen").toEqual([]);
    const c = recensement(alle);
    expect(c.paie.filter((p) => !paieName(p)), "PAIE : c.paie ne liste que des noms de paie").toEqual([]);
    expect(c.dateien).toBeGreaterThan(1000);
    expect(c.bezug, "qui charge un registre ou un lecteur : seuls registerLaden, la Tafel et DiagnoseView").toEqual({
      "src/modules/diagnose/components/DiagnoseView.jsx": ["GateSweepTafel.jsx", "registerLaden.js"],
      "src/modules/diagnose/components/GateSweepTafel.jsx": ["registerLaden.js", "registerSpalten.js"],
      "src/modules/diagnose/registerLaden.js": ["gate-sweep.json", "seiten-abdeckung.json"],
    });
    // aktionenFuerDiagnose / aktionenQuelleFuerDiagnose : déclarées dans sammler.js, nommées par DiagnoseView seul.
    expect(c.aufrufer, "qui nomme les fonctions de ⑥").toEqual(["src/modules/diagnose/components/DiagnoseView.jsx", "src/modules/diagnose/sammler.js"]);
    expect(c.berechnet, "un import() à source calculée : s'il ne peut charger ni un registre ni un lecteur, épingle-le dans IMPORT_BERECHNET avec sa raison").toEqual(Object.keys(IMPORT_BERECHNET).sort());
    expect(c.meta, "import.meta hors import.meta.env (glob, url…) : épingle-le dans IMPORT_META avec sa raison").toEqual(Object.keys(IMPORT_META).sort());
    expect(c.require, "require : épingle-le dans REQUIRE_NUTZUNG avec sa raison").toEqual(Object.keys(REQUIRE_NUTZUNG).sort());
    expect(c.laufzeit, "eval ou Function : du code construit à l'exécution ; épingle-le dans LAUFZEIT avec sa raison").toEqual(Object.keys(LAUFZEIT).sort());
    expect(c.pfade, "une chaîne ou un gabarit qui nomme diagnose/ ou un .json : épingle-le dans PFADE avec sa raison").toEqual(Object.keys(PFADE).sort());
    expect(c.unbekannt, "une source nue qui n'est pas un paquet installé (un alias, un module virtuel) : le recensement ne sait pas où elle mène").toEqual([]);
    expect(c.unaufgeloest, "une source relative qui ne se résout pas").toEqual([]);
    expect(c.ausserhalb, "un fichier hors de src/ (ou d'un dossier de bancs) qu'un import de l'app atteint").toEqual([]);
    for (const [k, warum] of Object.entries({ ...IMPORT_BERECHNET, ...IMPORT_META, ...REQUIRE_NUTZUNG, ...LAUFZEIT, ...PFADE })) expect(warum.length, k).toBeGreaterThan(30);
    // DiagnoseView : la Tafel (export par défaut seul, sans prop), useRegister seul, `{ gate: GATE_SWEEP }` passé tel quel à ⑥.
    expect(c.view, "DiagnoseView ne fait que monter la Tafel et passer le Gate Sweep à ⑥").toEqual({
      importe: { "GateSweepTafel.jsx": ["default"], "registerLaden.js": ["useRegister"] },
      aufrufe: [["gate"]],
      nutzungen: ["ArrayExpression", "aktionenFuerDiagnose()", "aktionenQuelleFuerDiagnose()", "{ gate: GATE_SWEEP }"],
      tafeln: [0],
    });

    // Les mutants du recensement, en mémoire : chacun change ce qu'il doit changer ; les témoins légitimes, rien.
    const VIEW_TXT = alle[VIEW];
    const D = "src/modules/diagnose";
    const faelle = [
      ["E3 (revue) : un écran charge le Gate Sweep par un import() à gabarit, et DiagnoseView le monte", {
        [`${D}/components/RegisterBlick.jsx`]: "import { useEffect, useState } from \"react\";\nexport default function RegisterBlick({ datei }) {\n  const [r, setR] = useState(null);\n  useEffect(() => { import(`../../../diagnose/${datei}.json`).then((m) => setR(m.default)); }, [datei]);\n  if (!r) return null;\n  return <ul>{r.tore.slice(0, 5).map((t) => <li key={t.porte}>{t.porte} · {t.repository}</li>)}</ul>;\n}\n",
        [VIEW]: VIEW_TXT.replace(`import GateSweepTafel from "./GateSweepTafel.jsx";`, `import GateSweepTafel from "./GateSweepTafel.jsx";\nimport RegisterBlick from "./RegisterBlick.jsx";`).replace("<GateSweepTafel />", "<GateSweepTafel />\n      <RegisterBlick datei=\"gate-sweep\" />"),
      }, {}, ["berechnet", "pfade"]],
      ["un .tsx charge un registre par un gabarit", { [`${D}/components/Blick.tsx`]: "export const laden = (d: string) => import(`../../../diagnose/${d}.json`);\n" }, {}, ["berechnet", "pfade"]],
      ["import.meta.glob", { [`${D}/registerAlle.js`]: "export const alle = import.meta.glob(\"../../diagnose/*.json\");\n" }, {}, ["meta", "pfade"]],
      ["import.meta.glob par un alias, le motif en morceaux", { [`${D}/registerAlle.js`]: "const m = import.meta;\nexport const alle = m.glob(\"../../\" + \"diag\" + \"nose/*.js\" + \"on\");\n" }, {}, ["meta"]],
      ["new URL(…, import.meta.url), puis fetch", { [`${D}/registerUrl.js`]: "export const laden = () => fetch(new URL(\"../../diagnose/gate-sweep.json\", import.meta.url)).then((r) => r.json());\n" }, {}, ["meta", "pfade"]],
      ["require", { [`${D}/registerAlt.js`]: "export const gate = require(\"../../diagnose/gate-sweep.json\");\n" }, {}, ["require", "pfade"]],
      ["un import() construit à l'exécution (Function)", { [`${D}/laufzeit.js`]: "const lade = new Function(\"u\", \"return import(u)\");\nexport const g = (u) => lade(u).then((m) => m.default);\n" }, {}, ["laufzeit"]],
      ["un chemin calculé, écrit en morceaux", { [`${D}/pfad.js`]: "export const pfad = (n) => \"../../diagnose/\" + n + \".json\";\n" }, {}, ["pfade"]],
      ["une source littérale écrite avec des échappements", { [`${D}/esc.js`]: "export const laden = () => import(\"../../diagnose/gate\\u002dsweep.json\");\n" }, {}, ["bezug"]],
      ["un module réexporte registerLaden", { [`${D}/registerAuch.js`]: "export * from \"./registerLaden.js\";\n" }, {}, ["bezug"]],
      ["un sous-composant importe registerSpalten SANS extension", { [`${D}/components/TorKopf.jsx`]: "import { beweisLang } from \"../registerSpalten\";\nexport default function TorKopf({ tor }) { return beweisLang(tor); }\n" }, {}, ["bezug"]],
      ["un fichier d'un dossier de bancs, importé par l'app, charge un registre", { [`${D}/hilfeNutzer.js`]: "export { default as g } from \"./__tests__/hilfe.js\";\n" },
        { [`${D}/__tests__/hilfe.js`]: "export { default } from \"../../../diagnose/gate-sweep.json\";\n" }, ["ausserhalb", "bezug"]],
      ["une source nue qui n'est pas un paquet (un alias, un module virtuel)", { [`${D}/virt.js`]: "import g from \"virtual:josan-register\";\nexport default g;\n" }, {}, ["unbekannt"]],
      ["un import qui ne se résout pas", { [`${D}/kaputt.js`]: "export * from \"./gibtsNicht.js\";\n" }, {}, ["unaufgeloest"]],
      ["DiagnoseView passe le Gate Sweep à la Tafel", { [VIEW]: VIEW_TXT.replace("<GateSweepTafel />", "<GateSweepTafel gate={GATE_SWEEP} />") }, {}, ["view"]],
      ["un autre écran appelle aktionenFuerDiagnose", { [`${D}/components/Andere.jsx`]: "import { aktionenFuerDiagnose } from \"../sammler.js\";\nexport const x = (g) => aktionenFuerDiagnose(g);\n" }, {}, ["aufrufer"]],
      ["témoin, légitime : un import() calculé d'autre chose — rougit, et dit quoi épingler (IMPORT_BERECHNET)", { [`${D}/sprache.js`]: "export const sprache = (l) => import(`../../i18n/${l}.js`);\n" }, {}, ["berechnet"]],
      ["témoin, légitime : un écran neuf (imports et import() littéraux, import.meta.env) — rien d'épinglé ne change", {
        [`${D}/components/Neu.jsx`]: "import { tt } from \"../../../i18n.js\";\nexport const laden = () => import(\"../errorLog.js\");\nexport default function Neu() { return tt(import.meta.env.VITE_UMGEBUNG || \"x\"); }\n",
      }, {}, []],
    ];
    const KERN = ["bezug", "aufrufer", "berechnet", "meta", "require", "laufzeit", "pfade", "unbekannt", "unaufgeloest", "ausserhalb", "view"];
    for (const [was, neu, zusatz, soll] of faelle) {
      const m = recensement({ ...alle, ...neu }, zusatz);
      expect(KERN.filter((k) => JSON.stringify(m[k]) !== JSON.stringify(c[k])).sort(), was).toEqual([...soll].sort());
    }
    expect(JSON.stringify(recensement(alle)), "rien ne bouge sans mutation").toBe(JSON.stringify(c));
  }, 120000);

  // ------------------------------------------------------------
  //  CONNU-LIMITÉ. Les évasions nommées de « NON COUVERT, À DESSEIN »
  //  (l'en-tête), chacune avec son exemple et la raison pour laquelle ni ①
  //  ni ② ne la voient : celles des lecteurs appliquées EN MÉMOIRE à
  //  GateSweepTafel.jsx comme les mutants du garde ; celle du plugin (P01)
  //  appliquée à son texte, chargé d'un fichier temporaire, sa projection
  //  mesurée comme ② la mesure. Elles sont OUVERTES (06.11, tour 5 : les neuf
  //  exemples passent). 19.12. (PLANSPIEL-3, règle « skipped = rouge ») : le
  //  test ne saute plus, il VÉRIFIE cette raison — exactement les neuf restent
  //  ouvertes. Qui en ferme une voit ce test rougir : il la retire alors de
  //  CONNU_OFFEN, avec sa preuve.
  // ------------------------------------------------------------
  const RANGEE_SA = `<tr key={z.anker} onClick={() => setDetail(detail === z.anker ? null : z.anker)}>`;
  const FUNKTION_SA = `<td><b>{z.funktion}</b></td>`;
  const ORAKEL_SA = `<div className="kf-item-z"><span>{tt("Orakel")}</span><span className="fns">{offen.orakel || "—"}</span></div>`;
  const TAFEL_ENDE = `    <SeitenAbdeckung abdeckung={abdeckung} />\n  </>);\n});`;
  const REACT_SA = `import { memo, useMemo, useState } from "react";`;
  const ZEILEN_SA = `  const zeilen = abdeckung.zeilen;\n  const profile = useMemo(`;
  /** Un comparateur donné au memo de TafelGemerkt, qui fait `lesen` (E1 de la revue du tour 4). */
  const vergleicher = (lesen) => [[TAFEL_ENDE, `    <SeitenAbdeckung abdeckung={abdeckung} />\n  </>);\n}, () => !!registerJetzt().abdeckung && ${lesen});`]];
  /** Ce que ② demande d'épingler pour un useEffect neuf, épinglé comme il le demande (E2b de la revue du tour 4) :
   *  IMPORTE, et rien d'autre, change exactement ainsi. */
  const mitUseEffect = (r, basis) => wert(r, "importe") === JSON.stringify({
    ...basis.importe,
    "GateSweepTafel.jsx": basis.importe["GateSweepTafel.jsx"].map((x) => (x === "\"react\" : memo, useMemo, useState" ? "\"react\" : memo, useEffect, useMemo, useState" : x)),
  });
  const CONNU_LIMITE = [
    // [nom, l'évasion, pourquoi ni ① ni ② ne la voient, fichier, [[avant, après]…], épingles mises à jour comme ② le demande]
    ["H01", "une clé formée à l'exécution, passée à une aide qui indexe (funktionZustand(zeile, spalte) lit zeile[spalte]), dans l'onClick d'une rangée",
      "② épingle les accès calculés du lecteur et la liaison de leur clé, pas l'argument passé à l'aide ; ① ne joue aucun gestionnaire",
      "GateSweepTafel.jsx", [[RANGEE_SA, `<tr key={z.anker} onClick={() => setDetail(detail === z.anker || funktionZustand(z, ["profile", "Deklariert"].join("")).unbekannt ? null : z.anker)}>`]]],
    ["H02", "la même clé, dans la vue combinée (la rangée de la ligne dont le détail est ouvert)",
      "② : comme H01 ; ① rend les tableaux et les détails séparément, jamais la vue combinée",
      "GateSweepTafel.jsx", [[FUNKTION_SA, `<td><b>{z.funktion}</b>{offen === z && funktionZustand(z, ["profile", "Deklariert"].join("")).unbekannt ? tt("Stand unbekannt") : ""}</td>`]]],
    ["H04", "la même classe, dans une branche que les données d'aujourd'hui ne prennent pas (le détail d'une fonction)",
      "② : comme H01 ; ① ne lit que ce que les états joués lisent",
      "GateSweepTafel.jsx", [[ORAKEL_SA, `${ORAKEL_SA}\n          {offen.orakel === "\\u0000" ? zustandWort(funktionZustand(offen, ["ka", "nal"].join("")).z) : null}`]]],
    ["H06 · memo", "la même clé, dans un rappel que React n'appelle qu'au client et qui n'est pas un gestionnaire : un comparateur donné au memo de TafelGemerkt (il tournerait à chaque redessin de DiagnoseView, sans clic)",
      "renderToStaticMarkup n'appelle ni le comparateur d'un memo, ni un effet, ni une ref : ① ne les joue pas ; ② : comme H01",
      "GateSweepTafel.jsx", vergleicher(`funktionZustand(registerJetzt().abdeckung.zeilen[0], ["profile", "Deklariert"].join("")).unbekannt === true`)],
    ["H06 · useEffect", "la même, dans un useEffect de SeitenAbdeckungInhalt, l'import de useEffect épinglé dans IMPORTE comme ② le demande",
      "① ne joue aucun effet ; ② : comme H01, et l'import neuf, une fois épinglé, ne rougit plus (react est le non-lecteur nommé « les hooks et memo »)",
      "GateSweepTafel.jsx", [[REACT_SA, `import { memo, useEffect, useMemo, useState } from "react";`],
        [ZEILEN_SA, `  const zeilen = abdeckung.zeilen;\n  const [hinweis, setHinweis] = useState("");\n  useEffect(() => { setHinweis(zeilen.length && funktionZustand(zeilen[0], ["profile", "Deklariert"].join("")).unbekannt ? "x" : ""); }, [zeilen]);\n  const profile = useMemo(`]],
      { importe: mitUseEffect }],
    ["H03", "un homonyme réaffecté : z = abdeckung dans l'onClick d'une rangée, puis z.pdf (pdf est retiré de la racine)",
      "② suit les déclarations et les sites d'appel (HERKUNFT), jamais les réaffectations : z.pdf reste l'homonyme épinglé de zeilen[].pdf ; ① ne joue aucun gestionnaire",
      "GateSweepTafel.jsx", [[RANGEE_SA, `<tr key={z.anker} onClick={() => { const war = z.anker; z = abdeckung; setDetail(detail === war || !z.pdf ? null : war); }}>`]]],
    ["H07", "une écriture dans le registre, depuis un gestionnaire : l'onClick d'une rangée écrit abdeckung.zeilen[0] = abdeckung ; la rangée qui montre ensuite la racine lit z.pdf, l'homonyme épinglé de zeilen[].pdf, sur la racine (pdf y est retiré)",
      "② relève les accès et les liaisons, pas ce qu'une écriture fait pointer, et aucune liaison n'est réaffectée (H03 ne s'applique pas) ; ① ne joue aucun gestionnaire",
      "GateSweepTafel.jsx", [[RANGEE_SA, `<tr key={z.anker} onClick={() => { abdeckung.zeilen[0] = abdeckung; setDetail(detail === z.anker ? null : z.anker); }}>`]]],
    ["H05", "un JSXMemberExpression : <z.schirm /> lit zeilen[].schirm, retiré, dans la vue combinée",
      "② ne visite pas les JSXMemberExpression (ni accès relevé, ni mot au vocabulaire) ; ① ne rend pas la vue combinée",
      "GateSweepTafel.jsx", [[FUNKTION_SA, `<td><b>{z.funktion}</b>{offen === z && z.datei ? <z.schirm /> : null}</td>`]]],
  ];
  /** P01 (P1 de la revue du tour 4) : une règle du plugin qui dépend d'une valeur absente des deux entrées de la mesure. */
  const P01 = ["P01", "une règle du plugin qui dépend d'une valeur que ne portent ni les registres réels ni le squelette : une porte du module zz-neu perdrait sa porte",
    "la projection n'est mesurée que sur ces deux entrées (aucune porte de zz-neu) ; ① et le banc de projection ne lisent que les registres du jour",
    "scripts/lib/register-projektion.mjs", [["const tor = ohne(t, GATE_TOR_WEG);", "const tor = ohne(t, t && t.modul === \"zz-neu\" ? [...GATE_TOR_WEG, \"porte\"] : GATE_TOR_WEG);"]]];
  const CONNU_OFFEN = ["H01", "H02", "H04", "H06 · memo", "H06 · useEffect", "H03", "H07", "H05", "P01"];
  it("connu-limité (vérifié ouvert) : ce que ce banc ne voit pas — une clé formée à l'exécution passée à une aide qui indexe (H01, H02, H04, H06), un homonyme réaffecté (H03), une écriture dans le registre qui change un receveur de niveau (H07), un JSXMemberExpression (H05), une règle du plugin sur une valeur que ni les registres ni le squelette ne portent (P01) ; ① ne rend ni la vue combinée, ni les gestionnaires, ni les rappels que React n'appelle qu'au client (comparateur de memo, effets, refs), ni les branches que les données ne prennent pas", async () => {
    const echt = leserQuellen();
    const basis = pruefe(echt);
    for (const [name, was, warum] of [...CONNU_LIMITE, P01]) expect([was.length, warum.length].every((n) => n > 40), name).toBe(true);
    // Les contrôles : aux mêmes endroits (un onClick, le comparateur du memo), la même lecture écrite en clair
    // (.profileDeklariert) rougit.
    for (const aenderungen of [
      [[RANGEE_SA, `<tr key={z.anker} onClick={() => setDetail(detail === z.anker || z.profileDeklariert ? null : z.anker)}>`]],
      vergleicher("!!registerJetzt().abdeckung.zeilen[0].profileDeklariert"),
    ]) expect(wert(mutiert(echt, "GateSweepTafel.jsx", aenderungen), "verboten") !== wert(basis, "verboten"), "la même lecture, en clair, au même endroit").toBe(true);
    // Une évasion des lecteurs compte ici comme fermée quand son exemple change au moins une liste épinglée de ②, hors
    // celles que l'exemple épingle comme ② le demande (chacune doit alors changer exactement ainsi). Ce test ne joue
    // que ② : une fermeture par ① (la vue combinée rendue, les gestionnaires ou les effets joués) ne s'y lit pas ; on
    // retire alors l'exemple de CONNU_LIMITE, avec sa preuve sur le disque.
    const offen = CONNU_LIMITE.filter(([, , , datei, aenderungen, nachgezogen = {}]) => {
      const r = mutiert(echt, datei, aenderungen);
      return EPINGLE.every((k) => (nachgezogen[k] ? nachgezogen[k](r, basis) : wert(r, k) === wert(basis, k)));
    }).map(([name, was, warum]) => `${name} : ${was} — ${warum}`);
    // P01 : le texte du plugin, muté, chargé d'un fichier temporaire ; sa projection mesurée comme ② la mesure
    // (vergleiche, sur les registres réels et le squelette). Elle compte comme fermée quand cette mesure change ; une
    // fermeture d'une autre façon (une lecture du texte du plugin, p. ex.) ne s'y lit pas.
    let code = lies(P01[3]);
    for (const [alt, neu] of P01[4]) {
      expect(code.split(alt).length - 1, `${P01[3]} contient une fois le point de mutation ${alt}`).toBe(1);
      code = code.replace(alt, () => neu);
    }
    const tmp = join(tmpdir(), `connu-limite-p01-${process.pid}-${Date.now()}.mjs`);
    writeFileSync(tmp, code);
    try {
      const { registerProjektionPlugin: mutierterPlugin } = await import(/* @vite-ignore */ pathToFileURL(tmp).href);
      const serviMutiert = (o, rel) => JSON.parse(mutierterPlugin().transform(JSON.stringify(o), join(ROOT, rel)).code);
      const gemessen = new Map();
      for (const [voll, rel, reg] of [
        [GATE, "src/diagnose/gate-sweep.json", "gate"], [ABDECKUNG, "src/diagnose/seiten-abdeckung.json", "abd"],
        [G_SKELETT, "src/diagnose/gate-sweep.json", "gate"], [A_SKELETT, "src/diagnose/seiten-abdeckung.json", "abd"],
      ]) vergleiche(voll, serviMutiert(voll, rel), reg, gemessen, null);
      const alsText = (m) => JSON.stringify([...m].map(([n, ks]) => [n, [...ks].sort()]).sort(([a], [b]) => (a < b ? -1 : 1)));
      if (alsText(gemessen) === alsText(ENTFERNT)) offen.push(`${P01[0]} : ${P01[1]} — ${P01[2]}`);
    } finally {
      unlinkSync(tmp);
    }
    // la raison du « connu-limité », vérifiée : chacune des neuf évasions nommées passe encore (aucune n'a été fermée en silence)
    expect(offen.map((x) => x.split(" : ")[0]), "les évasions connues, toutes encore ouvertes").toEqual(CONNU_OFFEN);
  }, 120000);
});

describe("PAIE (COORD2 19.12, I174d) : le filtre précède toute lecture", () => {
  it("contre-épreuve : des noms de paie factices sont rejetés, lies() refuse sans lire ; un nom ordinaire passe", () => {
    for (const f of ["supabase/migrations/LohnX.sql", "LohnX.sql", "src/lib/WOCHE.JS", "src/modules/zeitbefund/MaLohnSicht.js", "src/modules/abwesenheit/components/abwesenheitenview.jsx", "src/modules/tagesbericht/VertretungQuelle.js", "src/modules/LOHN/a.js", "src/lib/lohnPruefung.js"]) expect(paieName(f), f).toBe(true);
    expect(() => lies("supabase/migrations/LohnX.sql")).toThrow(/PAIE/);
    expect(paieName("src/main.jsx")).toBe(false);
    expect(PAIE_NAME.flags).toContain("i");
  });
});
