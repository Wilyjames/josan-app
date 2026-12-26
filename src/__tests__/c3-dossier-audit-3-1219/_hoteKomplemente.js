// ============================================================
//  C3 · K-DOSSIER-AUDIT-5 (fix:dossier_audit_3_1219, réserve R1 d'A9, ordre COORD3 19.12.2026) — LISTES FERMÉES [aujourd'hui, avant] des
//  5 fichiers hôtes. Le double rendu de dossier-audit-3-aus fabrique le « avant » par vi.doMock (identité de la lib) : un écart AUTOUR d'un
//  appel dans un hôte ne s'y voit pas. Ces listes, contrôlées contre `git diff` depuis le point de départ commun avec la RÉF (désignée par
//  son NOM, jamais un sha), le voient : chaque ligne + doit être un complément connu. Format et logique : outil K-R8 (_komplemente.js).
//  Aucune paie ouverte. KommTeam.jsx est lu comme TEXTE : l'import de sa ligne voisine n'est ni cité ni suivi.
//  RÉFS (calculées) : l'essai = origin/reprise/pose-1218-n-essai ; la prod = 1re ligne de docs/plan-1217/PROD-SHA lue sur
//  origin/reprise/plan-1217 (origin/main est un vieux commit du 02.11, 19 424 commits derrière : inutilisable comme base).
//  Le même fichier sert les deux branches : la base retenue est celle dont le point de départ commun est le plus proche de HEAD.
//  Réf absente ou illisible → null → le banc dit « NON PROUVÉ » (jamais un vert).
// ============================================================
import { execFileSync } from "node:child_process";
import { netzPaare } from "../ma-telefon-1223/_netzKomm1225.js"; import { diktatPaare } from "../stimme-geraet/_diktatChat.js";   // la dictée du Chat, 25.12., liste fermée
import { KOMM_1225, KOMM_BLOECKE_1225 } from "./_kommTeam1225.js";

export const ESSAI_REF = "origin/reprise/pose-1218-n-essai";
export const PROD_QUELLE = "origin/reprise/plan-1217";
const ohneNl = (s) => (s.endsWith("\n") ? s.slice(0, -1) : s);
const FIX = "   // fix:dossier_audit_3_1219";
const LIB = ' import { auditQuellen, leerText, dossierAudit3An, NICHT_GELESEN } from "../../../lib/dossierAudit3_1219.js";';
const LESEFEHLER = ' import { useLeseFehler } from "../../../lib/leseFehlerHook.js";';

// A5-MITTEILUNGEN (23.12, lots 4 et 5, SANS clé) : la cloche du bureau ouvre le fil ou le Brett qu'elle nomme ; prouvé par a5-mitteilungen-1223/team-glocke-oeffnet-baustelle. LISTE FERMÉE.
export const A5_KOMM = Object.freeze([
  // lot 14, clé komm:ohne_antwort_1223, éteinte : banc dispoteam/komm/__tests__/a5-ohne-antwort-1223
  Object.freeze([' import OhneAntwort from "./OhneAntwort.jsx"; import { useOhneAntwort } from "./ohneAntwortHook.js";', '']),
  Object.freeze(['const { wartet: wartetListe, von: wartetVon, sicht: zeilenSicht } = useOhneAntwort({ msgs, themen, weeks: data && data.weeks, jetzt, alle: zeilenAlle, zeilen, filter }); /* A5 (23.12, clé komm:ohne_antwort_1223) */ ', '']),
  Object.freeze([', ...(wartetVon(z.id) ? { height: "auto", paddingBlock: "var(--sp-2)" } : null) }}', ' }}']),
  Object.freeze(['{wartetVon(z.id) && <span className="km-wartet-z" data-anker="team.zeile.wartet">{tt(wartetVon(z.id).satz)}</span>}', '']),
  Object.freeze(['{!q && wartetListe && <OhneAntwort liste={wartetListe} an={filter === "wartet" || filter === "ungelesen"} onWahl={setFilter} />}', '']),   // 7dd073b661b (25.12.) : « Alle Chats zeigen » auch, wenn die Liste schon nur Ungelesene zeigt
  // c3bd1f5c608 (25.12., Chef 09.11.) : nach dem Einschalten kommt sofort eine Testnachricht
  Object.freeze([", pushProbeSenden } from", " } from"]),
  Object.freeze([" — eine Testnachricht kommt gleich.", ""]),
  Object.freeze([" pushProbeSenden({ titel: \"Wily\", text: tt(\"Benachrichtigungen sind aktiv ✓\") }).catch(() => {});", ""]),
  Object.freeze(["   // Chef, 09.11. : la preuve tout de suite ; perdue au passage de TeamPushHinweis à ce bandeau (08.11., remise le 25.12.)", ""]),
  Object.freeze(['{zeilenSicht.map((z, i) => [(i === 0 || zeilenSicht[i - 1].seite !== z.seite)', '{zeilen.map((z, i) => [(i === 0 || zeilen[i - 1].seite !== z.seite)']),
  Object.freeze(['{!zeilenSicht.length && <div className="empty-l">{tt(q', '{!zeilen.length && <div className="empty-l">{tt(q']),
  Object.freeze([' maNachrichtWeg(msgs.filter((m, i) => m && n[i] !== m)); /* A5 */', '']),
  Object.freeze([' import { maNachrichtWeg } from "../../notifications/maNachrichtGlocke.js";', '']),
  Object.freeze([' if (n !== msgs) maNachrichtWeg(msgs.filter((m, i) => m && n[i] !== m));', '']),
  Object.freeze(['const br = ziel === FIX.brett && !!brettProps, mf = !!maIdAus(ziel) && Array.isArray(msgs); if (pf || bf || br || mf || (', 'if (pf || bf || (']),
  Object.freeze(['if (br) { setPostFaden(null); setRechts(""); setCur(FIX.brett); setAnsicht("thread"); setPanel("chats"); } else if (mf) { setPostFaden(null); setRechts(""); setCur(ziel); setAnsicht("thread"); setPanel("chats"); } else if (pf) {', 'if (pf) {']),
  Object.freeze(['const fokusOffen = !!fokusKonvId && ((String(fokusKonvId) === FIX.brett && !!brettProps) || !!maIdAus(fokusKonvId) || (postFaeden || []).some((x) => x && x.konvId === String(fokusKonvId)) || bsFaeden.some((x) => x.id === String(fokusKonvId) || "bs:" + x.id === String(fokusKonvId))); /* A5 (23.12) : la cloche qui NOMME son fil vient de l\'ouvrir plus haut, dans le même rendu — la liste des non-lus ne le referme plus */ ', '']),
  Object.freeze(['if (fokusOffen) { /* le fil reste ouvert */ } else if (anfrAuf && msgs', 'if (anfrAuf && msgs']),
]);
// 25.12 (MAQUETTE, clé team:wily_buero_1225, éteinte : rien) : « Frag Wily » dans Team ; et Team au téléphone reste sur l'écran ouvert depuis un fil. Prouvé par wilyTeam1224/__tests__/wily-buero-1225. LISTE FERMÉE.
export const WILY_KOMM = Object.freeze([
  Object.freeze([" import { WILY_ID, WilyPlatz, WilyZeile, useWilyDa, useWilyHeim, wilyPasst } from \"../../wilyTeam1224/buero/WilyZeile.jsx\";   /* 25.12 : « Frag Wily » dans Team (clé team:wily_buero_1225 ; AUS : rien) */", ""]),
  Object.freeze([" const wilyDa = useWilyDa(), wilyAuf = wilyDa && cur === WILY_ID;", ""]),
  Object.freeze([" if (id === WILY_ID) { setRechts(\"\"); setPostFaden(null); setCur(WILY_ID); setAnsicht(\"thread\"); if (panel !== \"chats\") setPanel(\"chats\"); return; }", ""]),
  Object.freeze(["Date.now(), ort = window.location.pathname; try", "Date.now(); try"]),
  Object.freeze(["setTimeout(() => { if (window.history.state && window.history.state.teamFaden === marke && window.location.pathname === ort) window.history.back(); }, 0);", "if (window.history.state && window.history.state.teamFaden === marke) window.history.back();"]),
  Object.freeze(["   /* 25.12 : un autre écran s'est ouvert depuis le fil (la ville) : on y reste. Son adresse s'écrit juste après ce rangement, d'où le setTimeout */", ""]),
  Object.freeze(["useWilyHeim(wilyDa, oeffnen); ", ""]),   // 26.12 : Wily rouvre son fil après un détour (clé team:wily_alles_1226, éteinte : rien)
  Object.freeze(["const wilyZu = useCallback(() => { setCur(\"\"); setAnsicht(\"list\"); }, []); ", ""]),
  Object.freeze(["{wilyDa && filter === \"alle\" && wilyPasst(q) && <WilyZeile offen={wilyAuf && !mobil} onOeffnen={() => oeffnen(WILY_ID)} />}", ""]),
  Object.freeze(["{wilyAuf && panel !== \"anfr\" && !(panel === \"post\" && postFaden) ? <WilyPlatz onZurueck={wilyZu} /> : panel === \"anfr\"", "{panel === \"anfr\""]),
]);
// 26.12 (Schalter komm:baustellen_wochen_1226, aus : wie vorher) : die Chats der Baustellen auch aus dieser und der nächsten Woche ; prouvé par dispoteam/__tests__/bs-wochen-1226. LISTE FERMÉE.
export const BS_WOCHEN_KOMM = Object.freeze([
  Object.freeze(["vonNameAnzeige, CHAT_ABTEILUNGEN, dispoKanal } from \"../../chat/logic.js\"; import { bsFaedenVon, bsZeilen } from \"./bsWochen1226", "wochenFaeden, vonNameAnzeige, CHAT_ABTEILUNGEN, dispoKanal } from \"../../chat/logic"]),
  Object.freeze(["Wochen = data && data.weeks, bsFaeden = useMemo(() => bsFaedenVon({ week, weeks: bsWochen, offen: [fokusKonvId, cur] }), [week, bsWochen, fokusKonvId, cur]);   // 26.12 : aussi cette semaine et la suivante, clé komm:baustellen_wochen_1226 (bsWochen1226.js)", "Faeden = useMemo(() => wochenFaeden(week).filter((f) => f && !f.archiviert), [week]);"]),
  Object.freeze(["n : bsZeilen(bs", "n : bs"]),
  Object.freeze(["  }))), [bsKomm, b", "  })), [bsKomm, b"]),
  Object.freeze([".filter((b) => !b.faden.kw)", ""]),
]);
// Z5 (24.12, clé fix:team_chats_zahl_1224, éteinte : comme avant) : à côté de « Chats » le nombre des chats seulement, un point pour le reste ;
//  prouvé par dispoteam/__tests__/chats-zahl-1224.test.js. LISTE FERMÉE.
export const Z5_KOPFZAHL = Object.freeze([
  Object.freeze(['function KopfKnopf({ zu, onUmschalten, summe, rot, wo, andere = 0, andereRot = false }) {', 'function KopfKnopf({ zu, onUmschalten, summe, rot, wo }) {']),
  Object.freeze(['aria-label={(zu && summe ? l + " · " + summe : l) + (zu && andere > 0 ? " · " + tt("Mehr offen in den anderen Bereichen") : "")}', 'aria-label={zu && summe ? l + " · " + summe : l}']),
  Object.freeze(['{zu && andere > 0 && <span className={"km-kopfpunkt" + (andereRot ? " urg" : "")} title={tt("Mehr offen in den anderen Bereichen")} data-anker="team.kopf.punkt" />}', '']),
  Object.freeze([', nurChats: readFromKarte()["fix:team_chats_zahl_1224"] === "an" });', ' });']),
  Object.freeze([' andere={kopf.andere} andereRot={kopf.andereRot}', '']),
]);
// S5 (24.12, sans clé) : la cloche « … kann einspringen » ouvre sa carte dans Anforderungen ; prouvé par anforderungen/__tests__/glocke-einspringen-karte-1224. LISTE FERMÉE.
/** Le bloc « Ganzes Team » (photo ou texte) ligne par ligne : la file d'attente (netzPaare) a complété sa deuxième ligne, le diff ne la montre plus nue. */
const einzelnTeam = (p) => { const [l1, l2, reste] = p[0].split("\n"); return reste === "" && l2.startsWith("        else await dispoGruppeRepository.senden(") ? [[l1, ""], [l2, p[1].slice(0, -1)]] : [p]; };
export const S5_ANTWORT = Object.freeze([
  ['aria-label={tt("Wily öffnen")} title={tt("Wily öffnen")}', 'aria-label={tt("Josan öffnen")} title={tt("Josan öffnen")}'],   // WILY-1224 (ordre du Chef, 24.12.) : le nom de l'assistant
  Object.freeze(['dtZielAnfrage, dtAusstehendNehmen', 'dtAusstehendNehmen']),
  Object.freeze(['const [ziel0] = useState(() => dtAusstehendNehmen()); const [anfZiel, setAnfZiel] = useState(() => dtZielAnfrage(ziel0)); const ausstehend0 = dtZielAnfrage(ziel0) ? null : ziel0; ', '']),
  Object.freeze(['useState(anfZiel ? "outboxVerwalten" : panelStart', 'useState(panelStart']),
  Object.freeze(['   // 24.12 : la cloche d\'une réponse ouvre sa carte dans Anforderungen', '']),
  Object.freeze(['  const [cur, setCur] = useState(ausstehend0', '  const [ausstehend0] = useState(() => dtAusstehendNehmen()); const [cur, setCur] = useState(ausstehend0']),
  Object.freeze([' const anf = dtZielAnfrage(id); if (anf) { setRechts(""); setPostFaden(null); setAnfZiel(anf); setPanel("outboxVerwalten"); setAnsicht("list"); return; }', '']),
  Object.freeze([' else if (z.ziel && dtZielAnfrage(z.ziel.dispoTeam)) oeffnen(z.ziel.dispoTeam);', '']),
  Object.freeze(['onVerwalten={() => { setAnfZiel(""); setPanel("outboxVerwalten"); }}', 'onVerwalten={() => setPanel("outboxVerwalten")}']),
  Object.freeze(['<DispoAnforderungen key={anfZiel} startAuf={anfZiel} toast', '<DispoAnforderungen toast']),
]);
export const HOTE = Object.freeze({
  DispoPosteingang: Object.freeze({
    datei: "src/modules/chat/components/DispoPosteingang.jsx",
    liste: Object.freeze([
      [LIB, ""],
      [LESEFEHLER, ""],
      [` import { useQueryClient } from "@tanstack/react-query";${FIX}`, ""],   // le hook ajouté : l'import …
      [" const qcAudit = useQueryClient();", ""],                                  // … et son appel
      [` const postGefallen = useLeseFehler(auditQuellen(["state:chatindex", "chat:konv:a_*"])) || (dossierAudit3An() && ((qcAudit.getQueryState(["chat-abt-buero", drole || "?", michId || "?", marke]) || {}).status === "error"));${FIX} : une lecture tombée n'est pas « keine Nachricht »`, ""],
      ['tt(leerText(postGefallen, NICHT_GELESEN.nachrichten, "Von diesem Mitarbeiter liegt hier nichts Offenes."))', 'tt("Von diesem Mitarbeiter liegt hier nichts Offenes.")'],
      ['tt(leerText(postGefallen, NICHT_GELESEN.nachrichten, "Noch keine Nachricht von einem Mitarbeiter an deine Abteilung."))', 'tt("Noch keine Nachricht von einem Mitarbeiter an deine Abteilung.")'],
      // fix:datum_jjjj_1222 (C2-CSS-RESSOURCEN P4b, ordre COORD2 22.12 : la règle TT.MM.JJJJ passe avant le gel) — l'année du jour affiché
      [` import { jahrStelle } from "../../../lib/dates.js";   // fix:datum_jjjj_1222 (AUS : « 2-digit », hier)`, ""],
      ["year: jahrStelle() });", 'year: "2-digit" });'],
    ].map((p) => Object.freeze(p))),
  }),
  DatencenterDossiers: Object.freeze({
    datei: "src/modules/datencenter/components/DatencenterDossiers.jsx",
    liste: Object.freeze([
      [` import { leerText, NICHT_GELESEN } from "../../../lib/dossierAudit3_1219.js";${FIX}`, ""],
      ["{ dossiers, onFiche, nichtGelesen = false }", "{ dossiers, onFiche }"],
      [`import { quellenNamen } from "../quellenNamen.js"; `, ""],   // C2-ROLLEN16 (23.12) : les sources non lues par leur nom
      ['quellenNamen(d.fehlendeQuellen)', 'd.fehlendeQuellen.join(", ")'],
      // 24.12 (c4/h98) : ni « kein Dokument » ni « 0 » d'une source non lue
      [' import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js";', ""],
      ['leerSatz("Kein Dokument zeigt auf dieses Objekt.")', '"Kein Dokument zeigt auf dieses Objekt."'],
      ['zahlOderStrich(d.ohneZeiger.length)', 'd.ohneZeiger.length'],
      ['tt(leerText(nichtGelesen, NICHT_GELESEN.dokumente, "Noch keine Dokumente einem Objekt zugeordnet."))', 'tt("Noch keine Dokumente einem Objekt zugeordnet.")'],
    ].map((p) => Object.freeze(p))),
  }),
  DatencenterView: Object.freeze({
    datei: "src/modules/datencenter/components/DatencenterView.jsx",
    liste: Object.freeze([
      [" nichtGelesen={!dz.laedt && !!dz.quellenFehler}", ""],
      // fix:datum_jjjj_1222 (C2-CSS-RESSOURCEN P4b, ordre COORD2 22.12) — l'année des dates de document et de l'horodatage
      ["import { isoDay, heuteIso, jahrStelle } from", "import { isoDay, heuteIso } from"],
      ["year: jahrStelle(), ...(fixGros2An()", 'year: "2-digit", ...(fixGros2An()'],
      ["year: jahrStelle(), hour:", 'year: "2-digit", hour:'],
      // MA-3 (23.12) : « Dossiers 0 » n'est pas dit d'une source non lue
      [' import { zahlOderStrich } from "../../../lib/planUngelesen.js";', ""],
      ["{zahlOderStrich(zahl)}", "{zahl}"],
      ['<span className="sec-t">{tt("DATENCENTER")} ({zahlOderStrich(dz.meine.length)})', '<span className="sec-t">{tt("DATENCENTER")} ({dz.meine.length})'],
      ['zahl={zahlOderStrich(dossiers.gruppen.length)}', 'zahl={dossiers.gruppen.length}'],
      [' : zahlOderStrich(dz.bilanz.neu)}', ' : dz.bilanz.neu}'],
      [' : zahlOderStrich(dz.bilanz.in_bearbeitung)}', ' : dz.bilanz.in_bearbeitung}'],
      [' : zahlOderStrich(dz.bilanz.bearbeitet)}', ' : dz.bilanz.bearbeitet}'],
      [' : zahlOderStrich(dz.bilanz.archiviert)}', ' : dz.bilanz.archiviert}'],
      ['{tt("Alle")} ({zahlOderStrich(dz.meine.length)})', '{tt("Alle")} ({dz.meine.length})'],
    ].map((p) => Object.freeze(p))),
  }),
  KommTeam: Object.freeze({
    datei: "src/modules/dispoteam/komm/KommTeam.jsx",
    liste: Object.freeze([
      [`${LIB} import { useLeseFehler } from "../../../lib/leseFehlerHook.js";${FIX}`, ""],
      [` const [kontenGefallen, setKontenGefallen] = useState(false); const profileGefallen = useLeseFehler(auditQuellen(["state:dispoprofiles"]));${FIX}`, ""],
      [' if (lebt && dossierAudit3An()) setKontenGefallen(!!r && r.grund === "fehler");', ""],
      ["() => { if (lebt && dossierAudit3An()) setKontenGefallen(true); }", "() => {}"],
      ['tt(leerText(kontenGefallen || profileGefallen, NICHT_GELESEN.kontakte, "Keine Kontakte"))', 'tt("Keine Kontakte")'],
      ...netzPaare, ...KOMM_BLOECKE_1225.flatMap(einzelnTeam), ...KOMM_1225, ...diktatPaare("src/modules/dispoteam/komm/KommTeam.jsx"), ...BS_WOCHEN_KOMM, ...WILY_KOMM, ...A5_KOMM, ...Z5_KOPFZAHL, ...S5_ANTWORT,
    ].map((p) => Object.freeze(p))),
  }),
  LnDossier: Object.freeze({
    datei: "src/modules/ln/components/LnDossier.jsx",
    liste: Object.freeze([
      [`${LIB} import { useLeseFehler } from "../../../lib/leseFehlerHook.js";${FIX}`, ""],
      [` const lnGefallen = useLeseFehler(auditQuellen([LN_DOSSIER_KEY]));${FIX} : Nachweise nicht gelesen ≠ « keine »`, ""],
      ['className={leerText(lnGefallen, "lnd-offen", "lnd-ok")}', 'className="lnd-ok"'],
      ['tt(leerText(lnGefallen, NICHT_GELESEN.checkliste, "Nichts hält dieses Dossier auf."))', 'tt("Nichts hält dieses Dossier auf.")'],
      ['tt(leerText(lnGefallen, NICHT_GELESEN.fassungen, "Keine Fassung eingetragen."))', 'tt("Keine Fassung eingetragen.")'],
    ].map((p) => Object.freeze(p))),
  }),
});

/** Le code d'avant = aujourd'hui moins la liste (chaque complément EXACTEMENT une fois). */
export function vorher(text, liste, name = "?") {
  let t = text;
  for (const [neu, alt] of liste) {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`${name} : complément trouvé ${n} fois (attendu 1) : ${neu.slice(0, 60)}`);
    t = t.replace(neu, () => alt);
  }
  return t;
}
function zeileVorher(zeile, liste) {
  let z = zeile;
  for (const [neu, alt] of liste) { const n = ohneNl(neu); if (z.includes(n)) z = z.replace(n, () => ohneNl(alt)); }
  return z;
}
/** Un complément fait de lignes entières (il finit par un retour à la ligne). */
export const istBlock = ([neu]) => neu.endsWith("\n");
/** Combien de lignes les blocs de la liste ajoutent. */
export const blockZeilen = (liste) => liste.filter(istBlock).reduce((n, [neu, alt]) => n + neu.split("\n").length - alt.split("\n").length, 0);
/** Chaque ligne + ou − du diff doit être un complément connu ; rend les lignes « fremd » (hors liste). */
export function diffFremd(diff, liste) {
  const plus = [], minus = [];
  for (const l of String(diff).split("\n")) {
    if (l.startsWith("+++") || l.startsWith("---")) continue;
    if (l.startsWith("+")) plus.push(l.slice(1));
    else if (l.startsWith("-")) minus.push(l.slice(1));
  }
  const fremd = [], erwartet = [];
  // un complément de plusieurs lignes entières (25.12) : ses lignes se suivent toutes dans le diff, sinon chacune reste « fremd »
  for (const [neu, alt] of liste.filter(istBlock)) {
    const N = ohneNl(neu).split("\n"), i = plus.findIndex((_, k) => N.every((z, j) => plus[k + j] === z));
    if (i < 0) continue;
    plus.splice(i, N.length); if (alt) erwartet.push(...ohneNl(alt).split("\n"));
  }
  const einzeln = liste.filter((p) => !istBlock(p));
  for (const L of plus) {
    if (!einzeln.some(([neu]) => ohneNl(neu) && L.includes(ohneNl(neu)))) { fremd.push(`+ ${L}`); continue; }
    const v = zeileVorher(L, einzeln);
    if (v !== "") erwartet.push(v);
  }
  for (const M of minus) { const i = erwartet.indexOf(M); if (i < 0) fremd.push(`- ${M}`); else erwartet.splice(i, 1); }
  for (const r of erwartet) fremd.push(`(ligne d'avant absente) ${r}`);
  return fremd;
}

const opt = (wurzel) => ({ cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 });
const git = (wurzel, args) => execFileSync("git", args, opt(wurzel)).trim();
/** La base de la prod : 1re ligne de PROD-SHA lue sur la branche du bus (pas un sha du banc). null si illisible. */
export function prodSha(wurzel, quelle = PROD_QUELLE) {
  try {
    const e = git(wurzel, ["show", `${quelle}:docs/plan-1217/PROD-SHA`]).split("\n")[0].trim();
    if (!/^[0-9a-f]{40}$/.test(e)) return null;
    git(wurzel, ["cat-file", "-e", `${e}^{commit}`]);
    return e;
  } catch { return null; }
}
/** Le point de départ commun retenu : { mb, art:"essai"|"prod" } ; null si UNE des deux réfs est absente (NON PROUVÉ). */
export function basis(wurzel, essaiRef = ESSAI_REF, quelle = PROD_QUELLE) {
  try {
    git(wurzel, ["rev-parse", "--verify", "-q", `${essaiRef}^{commit}`]);
    const p = prodSha(wurzel, quelle);
    if (!p) return null;
    const kand = [["essai", git(wurzel, ["merge-base", "HEAD", essaiRef])], ["prod", git(wurzel, ["merge-base", "HEAD", p])]]
      .map(([art, mb]) => ({ art, mb, n: Number(git(wurzel, ["rev-list", "--count", `${mb}..HEAD`])) }));
    kand.sort((a, b) => a.n - b.n);
    const lot = lotCommit(wurzel);   // K-PREEX-5 (20.12) : la prod contient le lot (30f6256a3f, PROD-SHA 81f759f832 du 20.12) → base = le parent du lot
    if (lot && kand[0].mb !== lot && git(wurzel, ["merge-base", kand[0].mb, lot]) === lot) return { mb: git(wurzel, ["rev-parse", `${lot}^`]), art: "lot" };
    return { mb: kand[0].mb, art: kand[0].art };
  } catch { return null; }
}
/** Le commit qui pose le lot (le plus ancien, depuis HEAD, qui ajoute « fix:dossier_audit_3_1219 » à un hôte) — calculé, jamais un sha du banc. */
export function lotCommit(wurzel) {
  try {
    const c = git(wurzel, ["log", "--reverse", "--format=%H", "-S", FIX.trim().replace(/^\/\/\s*/, ""), "HEAD", "--", ...Object.values(HOTE).map((h) => h.datei)]).split("\n")[0];
    return /^[0-9a-f]{40}$/.test(c) ? c : null;
  } catch { return null; }
}
/** Le diff -U0 du fichier depuis cette base (arbre de travail compris) ; null si la base est introuvable. */
export function hoteDiff(wurzel, datei, b = basis(wurzel)) {
  if (!b) return null;
  return execFileSync("git", ["diff", "--no-color", "-U0", b.mb, "--", datei], opt(wurzel));
}
