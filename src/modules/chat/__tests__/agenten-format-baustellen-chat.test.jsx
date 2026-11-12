// ============================================================
//  BANC DE FORMAT — « BAUSTELLEN-CHAT » (écran Dispo), 04.09.2026 18 h 50.
//
//  CE QUE LE PROPRIÉTAIRE A LU SUR L'ÉCRAN MASTER, EN PRODUCTION :
//    « BAUSTELLEN-CHAT — P-R01-A12-MITTERNACHT · archiviert · 31.08. ·
//      23:00-07:00 · Mo · P · P-R01-VOLLZEIT : c'est mal formaté ; quand on
//      clique sur le fil archivé, c'est très très moche. »
//
//  Le « P » orphelin venait d'une pastille d'INITIALES dessinée en `style={{}}`
//  (px et couleurs en dur), et la suite « · Mo · P · » d'une ligne méta où
//  quatre informations étaient CONCATÉNÉES dans une seule phrase. Le fil ouvert
//  n'avait pas d'en-tête de section, et le mot du fil archivé arrivait en bas,
//  après les bulles, à la place de la zone de saisie.
//
//  CE BANC MESURE LE FORMAT, ET RIEN QUE LUI : la structure des cartes, les
//  chips, le bandeau du fil archivé, l'absence de zone de saisie, et — dernier
//  garde-fou — que les portes et les droits n'ont pas bougé d'une lettre.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { wochenFaeden } from "../logic.js";

const QUELLE = readFileSync(
  fileURLToPath(new URL("../components/DispoChatFaeden.jsx", import.meta.url)), "utf8");

// ------------------------------------------------------------
//  Deux semaines bâties depuis aujourd'hui — le banc ne vieillit pas.
// ------------------------------------------------------------
const p2 = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
function baueWoche(montag, baustelle = "P-R01-A12-MITTERNACHT") {
  const tage = [0, 1, 2];
  const days = [];
  for (let d = 0; d < 7; d++) days.push(tage.includes(d) ? { uhrzeit: "23:00-07:00", kunde: "Kunde A" } : {});
  return {
    tag: wochenTag(montag), monday: montag,
    blocks: [{
      titles: [baustelle], addr: baustelle, days,
      pers: ["Dorian Hellmann", "Erika Bauer"].map((name) => ({
        perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: name, funktion: "Monteur" } : {})),
      })),
    }],
  };
}
const inTagen = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };

const WOCHE = baueWoche(inTagen(2));    // fil OUVERT
const ALT = baueWoche(inTagen(-30));    // fil ARCHIVÉ
const DATA = { weeks: [WOCHE, ALT],
  stammdaten: { mitarbeiter: [
    { id: "dorian-hellmann", name: "Dorian Hellmann" },
    { id: "erika-bauer", name: "Erika Bauer" },
  ] } };

// Deux messages sur DEUX journées différentes : le fil doit porter deux
// intertitres de jour, pas un mur de bulles.
const heuteNeun = (() => { const d = new Date(); d.setHours(9, 15, 0, 0); return d; })();
const gestern = (() => { const d = new Date(heuteNeun); d.setDate(d.getDate() - 1); return d; })();
const KONV = {
  list: [
    { id: "m1", ts: gestern.toISOString(), vonId: "erika-bauer", vonName: "Erika Bauer",
      text: "Die Zufahrt Ostseite ist gesperrt — wie machen wir das morgen früh?" },
    { id: "m2", ts: heuteNeun.toISOString(), vonId: "sabine", vonName: "Sabine Einsatz",
      text: "Über die Nordseite fahren, der Schlüssel liegt beim Polier." },
  ],
  laedt: false, fehler: null, refresh: () => {}, senden: async () => ({}),
  alsGelesen: async () => {}, bearbeiten: async () => ({}), zuruecknehmen: async () => ({}),
  alsUngelesen: async () => ({}),
};
const UNGELESEN = { wert: {} };

vi.mock("../hooks.js", async () => {
  const echt = await vi.importActual("../logic.js");
  return {
    useKonversation: () => KONV,
    useSchichtUnread: () => UNGELESEN.wert,
    useMaBaustellen: (data, name) => echt.maBaustellen(data, name),
    useMaSchichten: (data, name) => echt.maSchichten(data, name),
    chatBilanz: echt.chatBilanz,
  };
});

const mod = await import("../components/DispoChatFaeden.jsx");
const DispoChatFaeden = mod.default;
const { DispoFaden } = mod;

const tt = (s) => s;
const ME = { id: "sabine", name: "Sabine Einsatz" };
const liste = (week, drole = "einsatzleiter", extra = {}) => renderToStaticMarkup(
  <DispoChatFaeden data={DATA} week={week} me={ME} tt={tt} drole={drole} {...extra} />);
const fil = (week, drole = "einsatzleiter", extra = {}) => renderToStaticMarkup(
  <DispoFaden faden={wochenFaeden(week)[0]} data={DATA} me={ME} tt={tt}
    drole={drole} nurLesen={false} onZurueck={() => {}} {...extra} />);

// ------------------------------------------------------------
//  ① LA LISTE DES FILS — une carte de la maison par Baustelle.
// ------------------------------------------------------------
describe("FORMAT · BAUSTELLEN-CHAT ① — la liste des fils", () => {
  // ------------------------------------------------------------
  //  Inhaber 04.11 (profil LN) : « ce n'est pas beau du tout cette fenêtre,
  //  ça doit être optimisé et hyper méga mieux designé ». Les épingles de ①
  //  tenaient la forme du 04.09 (.kf-item à liseré vert, chips d'état en
  //  capitales, emoji 📅⏰👥, jetons « wchip slate » en capitales). L'ordre du
  //  04.11 les change nommément : une carte `.bc-karte`, un point d'état, des
  //  icônes au trait, des prénoms en casse normale, les archivés repliés.
  //  Ce que le 04.09 voulait — chaque information dans SON élément, aucune
  //  initiale orpheline, aucun style en ligne — est tenu tel quel.
  // ------------------------------------------------------------
  it("chaque fil est une carte CLIQUABLE au clavier comme au doigt", () => {
    const html = liste(WOCHE);
    expect(html).toContain('class="bc-liste"');
    expect(html).toContain('class="bc-karte"');
    expect(html, "un rôle de bouton, pas une div muette").toContain('role="button"');
    expect(html, "atteignable au clavier").toContain('tabindex="0"');
    // 25.10 (D2) puis Inhaber 04.11 : plus de lucarne DANS la page — un seul
    // défilement ; la page reste courte parce que les archivés sont repliés.
    expect(html, "pas de lucarne bornée").not.toContain("kf-liste");
    expect(html, "plus de liseré vert épais").not.toContain("gruen");
  });

  it("l'en-tête porte le nom de la Baustelle et un point d'état discret", () => {
    const html = liste(WOCHE);
    expect(html).toContain('class="bc-kopf"');
    expect(html).toContain('class="bc-titel">P-R01-A12-MITTERNACHT<');
    expect(html).toContain('class="bc-status ist-aktiv"><span class="bc-punkt" aria-hidden="true"></span>aktiv<');
    expect(html).not.toContain("csk-bst");   // l'ancienne carte est retirée
  });

  it("UN FIL ARCHIVÉ le dit — et il est replié sous « Archiv (n) »", () => {
    const html = liste(ALT);
    expect(html).toContain('<span class="bc-punkt" aria-hidden="true"></span>archiviert<');
    expect(html).toContain('class="bc-karte ist-archiv"');
    expect(html, "les archivés dans un dépliant").toContain('class="bc-archiv"');
    expect(html).toContain('<span class="bc-zahl">1</span>');
    expect(html).not.toContain('ist-aktiv');
    // semaine passée : rien d'actif, le dépliant s'ouvre pour ne pas laisser un écran vide
    expect(html).toMatch(/<details class="bc-archiv" open="">/);
    // semaine vivante : aucun dépliant d'archive
    expect(liste(WOCHE)).not.toContain("bc-archiv");
  });

  it("les non-lus sont un compteur .bc-neu, pas un chiffre nu", () => {
    const [f] = wochenFaeden(WOCHE);
    UNGELESEN.wert = { [f.id]: 3 };
    const html = liste(WOCHE);
    UNGELESEN.wert = {};
    expect(html).toContain('class="bc-neu">3 neu<');
  });

  it("LA LIGNE MÉTA : chaque information dans SON élément — et plus d'emoji", () => {
    const html = liste(WOCHE);
    const [f] = wochenFaeden(WOCHE);
    const i = html.indexOf('<div class="bc-meta">');
    expect(i, "la ligne méta existe").toBeGreaterThan(-1);
    const bloc = html.slice(i, html.indexOf('<ul class="bc-team">', i));
    const teile = bloc.match(/class="bc-meta-teil"/g) || [];
    expect(teile.length, "date, horaire, jours, effectif : quatre éléments au moins")
      .toBeGreaterThanOrEqual(4);
    expect(bloc).toContain(">" + f.zeitraumLabel + "<");
    expect(bloc).toContain(">23:00-07:00<");
    expect(bloc).toContain(">2 Mitarbeiter<");
    expect(bloc, "les icônes au trait de la maison").toContain("linien-icon");
    for (const e of ["📅", "⏰", "👥", "🏗"]) expect(html, e).not.toContain(e);
    // LA FAUTE D'ORIGINE : la date et l'horaire collés dans une seule phrase.
    expect(html, "plus de concaténation « · » dans un même nœud de texte")
      .not.toContain(f.zeitraumLabel + " · ");
    expect(html).not.toContain("csk-meta");
  });

  it("l'équipe : des prénoms en casse normale, jetons légers — plus de lettre-avatar orpheline", () => {
    const html = liste(WOCHE);
    expect(html).toContain('class="bc-chip">Dorian<');
    expect(html).toContain('class="bc-chip">Erika<');
    expect(html, "plus de jetons en capitales serrées").not.toContain("wchip");
    expect(html, "aucune pastille d'initiales dessinée à la main")
      .not.toContain("border-radius:50%");
    expect(html, "aucun style en ligne dans la liste").not.toContain('style="');
  });

  it("Inhaber 04.11 : deux homonymes restent DEUX jetons, distingués par l'initiale ; « +n » au-delà de huit", () => {
    // l'équipe arrive triée par nom (logic.js) : les deux Yannick d'abord,
    // les deux derniers « Z… » passent dans le « +2 ».
    const namen = ["Yannick Koch", "Yannick Schmitt", "Zara Berg", "Zeno Cole", "Zita Dorn",
      "Zlatan Eck", "Zoe Fink", "Zora Graf", "Zuzana Hahn", "Zygmunt Igel"];
    const woche = baueWoche(inTagen(2), "Kitzingen");
    woche.blocks[0].pers = namen.map((name) => ({
      perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 3 ? { gemeldet: name, funktion: "Monteur" } : {})),
    }));
    const html = liste(woche);
    expect(html).toContain('class="bc-chip">Yannick K.<');
    expect(html).toContain('class="bc-chip">Yannick S.<');
    expect((html.match(/class="bc-chip"/g) || []).length, "huit prénoms visibles").toBe(8);
    expect(html).toMatch(/class="bc-chip bc-chip-mehr" title="[^"]+">\+2</);
  });

  it("« Nur Lesen » est une ligne discrète avec un cadenas, pas un bandeau", () => {
    const html = liste(WOCHE, "lohn");
    const i = html.indexOf('class="bc-nurlesen"');
    expect(i).toBeGreaterThan(-1);
    expect(html.slice(i, i + 600)).toContain("linien-icon");
    expect(html.slice(i, i + 900)).toContain("fehlt dir das Recht");
  });

  it("le droit et le mot du droit n'ont pas bougé", () => {
    const html = liste(WOCHE, "lohn");
    expect(html).toContain("fehlt dir das Recht");
    expect(html, "sans le droit, aucune zone de saisie").not.toContain("chat-ta");
    expect(liste(WOCHE, "einsatzleiter")).not.toContain("fehlt dir das Recht");
  });
});

// ------------------------------------------------------------
//  ② LE FIL OUVERT — « très très moche » : l'en-tête, le bandeau, les bulles.
// ------------------------------------------------------------
describe("FORMAT · BAUSTELLEN-CHAT ② — le fil ouvert", () => {
  it("un vrai en-tête .sec-h : retour, icône, nom, chip d'état", () => {
    const html = fil(WOCHE);
    expect(html).toContain('class="sec-h"');
    expect(html).toContain('class="btn-ghost sm"');
    expect(html).toContain("Zurück");
    expect(html).toContain('class="sec-t">P-R01-A12-MITTERNACHT<');
    expect(html).toContain('class="kf-chip gruen">aktiv<');
    expect(html, "l'en-tête bricolé est retiré").not.toContain("chat-fil-head");
    expect(html).not.toContain("cfh-titel");
  });

  it("la ligne méta du fil est la MÊME que celle de la carte", () => {
    // Inhaber 04.11 : la ligne méta commune porte des icônes au trait, plus d'emoji.
    const html = fil(WOCHE);
    const [f] = wochenFaeden(WOCHE);
    expect(html).toContain('class="bc-meta"');
    expect(html).toContain(">" + f.zeitraumLabel + "<");
    expect(html).toContain(">2 Mitarbeiter<");
    expect(html).not.toContain("📅");
  });

  it("LE FIL ARCHIVÉ : un bandeau .hint EN HAUT, jamais un texte nu en bas", () => {
    const html = fil(ALT, "master");
    const bandeau = /<div class="hint">\s*Diese Baustelle ist abgeschlossen[^<]*<\/div>/.exec(html);
    expect(bandeau, "le mot du fil clos est un bandeau .hint").toBeTruthy();
    // …et il précède les bulles, il ne les suit pas.
    expect(html.indexOf("Diese Baustelle ist abgeschlossen"))
      .toBeLessThan(html.indexOf('class="bubbles"'));
    expect(html).toContain('class="kf-chip grau">archiviert<');
  });

  it("LE FIL ARCHIVÉ n'a pas de zone de saisie — et pas de trou à sa place", () => {
    const html = fil(ALT, "master");
    expect(html, "aucun champ de saisie sur un fil clos").not.toContain("chat-ta");
    expect(html).not.toContain("chat-input");
    expect(html).not.toContain("sendbtn");
    // Le mot n'est plus servi en `.chat-note` nu à la place du champ.
    expect(html).not.toContain('class="chat-note"');
  });

  it("LE FIL VIVANT garde sa zone de saisie de la maison", () => {
    const html = fil(WOCHE);
    expect(html).toContain('class="inp chat-ta"');
    expect(html).toContain("btn-prim sendbtn");
    expect(html).not.toContain("Diese Baustelle ist abgeschlossen");
  });

  it("les messages sont des bulles de la maison, séparées par JOURNÉE", () => {
    const html = fil(WOCHE);
    const tage = html.match(/class="dayname"/g) || [];
    expect(tage.length, "deux journées de messages → deux intertitres").toBe(2);
    expect(html).toContain('class="bub"');          // la voix du chantier
    expect(html).toContain('class="bub me"');       // la mienne
    expect(html).toContain('class="bub-n">Erika Bauer<');
    // L'heure est tabulaire (`.mono`) — elle ne danse pas d'une bulle à l'autre.
    expect(html).toMatch(/<div class="bub-m"><span class="mono">/);
    expect(html).toContain("Die Zufahrt Ostseite ist gesperrt");
    expect(html, "aucune initiale en ligne dans une bulle").not.toContain('style="');
  });

  it("UN FIL VIDE le dit en .hint, il ne laisse pas un cadre blanc", () => {
    const alt = KONV.list;
    KONV.list = [];
    const html = fil(WOCHE);
    KONV.list = alt;
    expect(html).toContain("Noch keine Nachrichten in diesem Baustellen-Team");
    expect(html).not.toContain("dayname");
  });
});

// ------------------------------------------------------------
//  ③ LA LOI DE LA MAISON — aucune taille, aucune couleur, aucun style en dur.
// ------------------------------------------------------------
describe("FORMAT · BAUSTELLEN-CHAT ③ — la source respecte l'échelle", () => {
  it("aucun style={{…}} dans le JSX", () => {
    expect(QUELLE).not.toContain("style={{");
    expect(QUELLE).not.toContain("fontSize");
  });

  it("aucune taille en px, aucune couleur en dur", () => {
    expect(QUELLE, "les tailles viennent de var(--fs-*)").not.toMatch(/\b\d+(\.\d+)?px\b/);
    expect(QUELLE, "les couleurs viennent du thème").not.toMatch(/#[0-9A-Fa-f]{3}\b|#[0-9A-Fa-f]{6}\b/);
    expect(QUELLE, "le composant d'initiales en dur est retiré").not.toContain("borderRadius");
  });

  it("les classes employées sont celles de la maison", () => {
    // Inhaber 04.11 : la liste des fils a sa feuille (styles/baustellenChat.js) ;
    // `.kf-chip` reste dans l'en-tête du fil ouvert.
    for (const k of ["bc-liste", "bc-karte", "bc-kopf", "bc-titel", "bc-status", "bc-punkt",
      "bc-meta", "bc-meta-teil", "bc-team", "bc-chip", "bc-archiv", "bc-nurlesen",
      "kf-chip", "sec-h", "sec-t", "sec-b", "sec-sub",
      "hint", "fns", "mono", "btn-ghost sm", "bub", "bub-n", "bub-m", "dayname",
      "inp chat-ta", "btn-prim sendbtn", "grow"])
      expect(QUELLE, k).toContain(k);
  });
});

// ------------------------------------------------------------
//  ④ RIEN D'AUTRE N'A BOUGÉ — portes, droits, textes.
//     (Le format ne se paie pas avec une règle métier.)
// ------------------------------------------------------------
describe("FORMAT · BAUSTELLEN-CHAT ④ — la logique est intacte", () => {
  it("les mêmes hooks, la même clé de fil", () => {
    expect(QUELLE).toContain("wochenFaeden(week, heute)");
    // AUD-D05-G2-006 (04.11.2026) : même hook, même clé — avec l'interrupteur `aktiv` (lu à l'ouverture des Nachrichten).
    expect(QUELLE).toMatch(/useSchichtUnread\(konvIds, michId(, \{ aktiv: [^}]+\})?\)/);
    expect(QUELLE).toContain("useKonversation(faden.id, michId, { michName })");
  });

  it("la même porte d'écriture, tenue par les mêmes trois conditions", () => {
    // La liste des fils de chantier : le droit du plan, et `nurLesen`.
    expect(QUELLE).toContain("darfDispoChatSchreiben(drole, schreibRechte) && !nurLesen");
    // BUGS-947 S099-2 — LE FIL OUVERT A DEUX FORMES, DONC DEUX DROITS, ET CE
    // BANC MESURE LES TROIS CONDITIONS SANS FIGER L'EXPRESSION QUI LES PORTE.
    // Ce composant sert le fil d'un CHANTIER (la matrice du plan tranche) et,
    // depuis le 12.09, celui d'une ABTEILUNG — ou c'est le lien direct avec
    // les hommes qui tranche (`darfAbteilungChat`, la porte le lit deja). Le
    // banc exigeait la ligne mot pour mot et interdisait donc la seconde
    // lecture ; il exige maintenant ce qu'il voulait dire : chaque forme lit
    // SON droit, et `nurLesen` comme `archiviert` gardent le dernier mot.
    expect(QUELLE).toContain("darfDispoChatSchreiben(drole, schreibRechte)");
    expect(QUELLE, "le fil d'Abteilung lit le droit que la porte lit")
      .toContain("darfAbteilungChat(drole, faden.abteilungId)");
    expect(QUELLE).toContain("const darf = darfSchreibenHier && !nurLesen && !faden.archiviert;");
    expect(QUELLE).toContain("chatRepository.dispoSenden(faden.id");
    expect(QUELLE).toContain("neuerSendeSchluessel(faden.id, michId)");
    expect(QUELLE).toContain("sendeGelungen(r)");
    expect(QUELLE, "la cloche part à l'équipe, jamais à l'auteur")
      .toContain("m.name !== michName");
  });

  it("les mots allemands sont EXACTEMENT ceux d'avant — aucune clé neuve inventée", () => {
    for (const w of [
      "BAUSTELLEN-CHAT",
      "Ein Faden pro Baustelle dieser Woche — derselbe Faden, den das Team auf dem Handy liest.",
      "Nur Lesen — für das Schreiben im Baustellen-Chat fehlt dir das Recht.",
      "Diese Woche ist niemand eingeplant — es gibt noch keinen Faden.",
      "Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).",
      "Noch keine Nachrichten in diesem Baustellen-Team — schreib die erste! 👋",
      "Nachricht an das Baustellen-Team …",
      "Sichtbar für alle, die auf dieser Baustelle geplant sind — dein Name steht an der Nachricht.",
      "Die Nachricht konnte nicht gesendet werden.",
      "Niemand auf dieser Baustelle eingeplant.",
    ]) expect(QUELLE, w).toContain(w);
  });

  it("tout texte visible passe par tt() — aucune phrase allemande nue dans le JSX", () => {
    const nu = QUELLE.match(/>\s*[A-ZÄÖÜ][a-zäöüß]+ [a-zäöüß]/g) || [];
    expect(nu, "aucune phrase rendue hors de tt()").toEqual([]);
  });
});
