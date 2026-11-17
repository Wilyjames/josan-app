// ============================================================
//  05.09.2026 (21 h) · KONF2 · S07 — « LA CLOCHE ÉTAIT DERRIÈRE LES
//  INITIALES ». Confirmation d'écran REJUGÉE.
//
//  CE QUE LE MESUREUR A RENDU (S07.confirm.json, 19h45) — verdikt ROUGE,
//  `ecran_manquant:true` :
//    was      : « la cloche envoyée AU Mitarbeiter par
//               lohnRepository.nachweisErzeugt (an: ma:<id>) »
//    wo       : « Mitarbeiter-Ansicht (PLANUNG > Wochenplan) »
//    gelesen  : « liste complète des Mitarbeiter offerts (ordre
//               alphabétique, lecture NON tronquée) ne contient aucun
//               témoin P-KETTE — seuls les 66 Mitarbeiter réels y figurent »
//
//  LES DEUX MOITIÉS DE CE MOTIF SONT FAUSSES, et la preuve est dans la
//  mesure elle-même (docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE3.json,
//  `s07_k1_ma_ansicht_choisi`) :
//
//   (a) LE REPÈRE ÉTAIT LE MAUVAIS. La sonde cherchait le nom au DÉBUT du
//       texte du bouton (`innerText.startsWith("Marek Nowak")`). Or le
//       rapport a enregistré, mot pour mot, « AP\nAlain Pierre Nguemnang » :
//       les INITIALES de l'avatar précèdent le nom. Ce prédicat ne pouvait
//       matcher AUCUN salarié sans photo — ni témoin, ni l'un des 66 réels.
//       Le bouton n'a jamais été cliqué : la cloche n'a pas été « lue et
//       absente », elle n'a pas été ouverte.
//
//   (b) LA PREUVE D'ABSENCE ÉTAIT TRONQUÉE. La branche d'échec rendait
//       `.slice(0, 30)`. Les 30 entrées rapportées s'arrêtent à « Jojo
//       Marco Taguela Vougmo » — la lettre J. « Marek Nowak » commence par
//       M : il était DERRIÈRE la coupe. Une liste coupée à J ne prouve rien
//       d'un nom en M, et le rendu qui dit « lecture non tronquée » se
//       contredit avec le code qui l'a produite.
//
//   (c) LE SOL DIT L'INVERSE. Dans LA MÊME session, deux écrans plus tôt,
//       `s07_k1_selection_mitarbeiter = {"ok":true,"nom":"Marek Nowak"}` :
//       le select du Nachweis l'offrait. Or ce select et le groupe
//       Mitarbeiter-Ansicht lisent LE MÊME tableau — `sd.mitarbeiter`,
//       sans filtre ni côté. Ce que l'un offre, l'autre l'offre.
//
//  CE QUE LA MAISON, ELLE, AVAIT DE VRAI À CORRIGER — et c'est la porte,
//  pas la sonde : le MÊME bouton n'avait pas le MÊME nom selon qu'un
//  portrait avait été déposé ou non. Photo → `alt=""` (décoratif, invisible
//  à qui lit par le nom) ; pas de photo → deux lettres de TEXTE devant
//  chaque nom. Un lecteur d'écran annonçait « AP Alain Pierre Nguemnang »
//  pour 71 entrées. `aria-hidden` sur la pastille d'initiales remet les
//  deux branches au même rang (src/legacy/App.jsx, `Avatar`).
//
//  TROIS ÉTAGES :
//   PORTE  — les VRAIS modules : `nachweisErzeugt` adresse `ma:<id>` et
//            `passtZuWho` la remet à CE Mitarbeiter, à personne d'autre.
//   SOURCE — le dépôt n'a ni jsdom ni testing-library : le branchement des
//            trois écrans (groupe, select, cloche de la vue empruntée) se
//            prouve sur la source, comme n°297/301/302/303.
//   SONDE  — le prédicat fautif rejoué sur la chaîne EXACTE qu'il a lui-même
//            enregistrée, ancien contre neuf.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { passtZuWho, wirdGeliefert, zaehleUngelesen } from "../../notifications/logic.js";
import { lohnRepository, nachweisSchluessel, NACHWEIS_ERZEUGT_PRAEFIX } from "../repository.js";

globalThis.__glockenKonf2S07 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenKonf2S07.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const NACHWEIS_TAB = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");
const LOHN_BEREICH = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const SONDE = readFileSync(
  new URL("../../../../scripts/v10/schirm/proben/s07-08-09-konf2-voie3.schirm.mjs", import.meta.url), "utf8");

// La chaîne EXACTE rendue par la mesure de 19h41 (SCHIRM-KONF2-VOIE3.json,
// `s07_k1_ma_ansicht_choisi.offerts[0]`). Elle n'est pas inventée ici.
const GEMESSEN = "AP\nAlain Pierre Nguemnang";
const MAREK = "Marek Nowak";
const MONAT = "2026-09";
const MA_ID = "p-kette-tz80";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenKonf2S07.length = 0;
  setActiveLang("de");
});

describe("KONF2 · S07 — la porte : la cloche va bien à CE Mitarbeiter", () => {
  it("① le Stundenzettel remis adresse sa cloche à `ma:<id>`, avec l'id déterministe du fix", async () => {
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: MA_ID,
      name: MAREK, bereich: "baustelle",
      datei: "Nachweis_Marek_Nowak_2026-09.pdf", akteur: "Lohnbuchhaltung" });
    expect(globalThis.__glockenKonf2S07).toHaveLength(1);
    const n = globalThis.__glockenKonf2S07[0];
    expect(n.an).toBe("ma:" + MA_ID);
    expect(n.id).toBe(NACHWEIS_ERZEUGT_PRAEFIX + nachweisSchluessel(MONAT, MA_ID, "baustelle"));
    // Le clic de la cloche ouvre la partie concernée (Wortlaut 17.07).
    expect(n.ziel).toEqual({ tab: "stunden" });
  });

  it("② cette cloche est REMISE au Mitarbeiter visé — et à lui seul", async () => {
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: MA_ID, name: MAREK });
    const n = globalThis.__glockenKonf2S07[0];
    const lui = { art: "ma", id: MA_ID };
    expect(passtZuWho(n, lui)).toBe(true);
    expect(wirdGeliefert(n, lui)).toBe(true);
    // Pas au voisin, pas à une boîte de service.
    expect(passtZuWho(n, { art: "ma", id: "p-kette-gering36" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "master" })).toBe(false);
  });

  it("③ non lue, elle compte au badge — c'est ce chiffre que la mesure devait voir", async () => {
    await lohnRepository.nachweisErzeugt({ monat: MONAT, mitarbeiterId: MA_ID, name: MAREK });
    const liste = globalThis.__glockenKonf2S07
      .filter((n) => passtZuWho(n, { art: "ma", id: MA_ID }))
      .map((n) => ({ ...n, gelesen_am: null }));
    expect(zaehleUngelesen(liste)).toBe(1);
  });
});

describe("KONF2 · S07 — l'écran : le groupe mène bien à la cloche de cet homme", () => {
  it("④ « Mitarbeiter-Ansicht » reçoit `stammdaten.mitarbeiter` ENTIER — aucun filtre, aucun plafond", () => {
    expect(APP).toMatch(/<MaViewSwitch\s+list=\{data\.stammdaten\.mitarbeiter\}/);
    // Rien entre la liste et le rendu : pas de `.filter(`, pas de `.slice(`.
    const mvs = APP.slice(APP.indexOf("function MaViewSwitch"), APP.indexOf("function MaViewSwitch") + 700);
    expect(mvs).toMatch(/list\.map\(/);
    expect(mvs).not.toMatch(/list\.(filter|slice)\(/);
  });

  it("⑤ chaque entrée porte son nom dans un <span> — c'est CE repère que la sonde doit lire", () => {
    expect(APP).toMatch(/<Avatar id=\{m\.id\} name=\{m\.name\} size=\{22\}\/><span>\{m\.name\}<\/span>/);
  });

  it("⑥ LA RÉPARATION — les deux branches de l'avatar sont décoratives À ÉGALITÉ", () => {
    const av = APP.slice(APP.indexOf("function Avatar({id,name,size=44})"),
      APP.indexOf("function LogoChip"));
    // La photo l'était déjà…
    expect(av).toMatch(/<img className="av-img"[^>]*alt=""/);
    // …les initiales le sont enfin : le nom du bouton est le NOM, avec ou
    // sans portrait (défaut mesuré : « AP Alain Pierre Nguemnang »).
    expect(av).toMatch(/<div className="av" aria-hidden="true"/);
  });

  it("⑦ le select du Nachweis et le groupe lisent LE MÊME tableau — ce que l'un offre, l'autre l'offre", () => {
    // Le select : `sd.mitarbeiter`, filtré par la SEULE recherche globale.
    expect(NACHWEIS_TAB).toMatch(/\{\(sd\.mitarbeiter \|\| \[\]\)/);
    expect(NACHWEIS_TAB).toMatch(/\.filter\(\(m\) => !suche \|\|/);
    // Et ce `sd` est le MÊME objet : l'écran Lohn le tire du `data` que
    // l'hôte lui passe — celui-là même dont le groupe lit la liste (④).
    expect(LOHN_BEREICH).toMatch(/export default function LohnBereich\(\{ data,/);
    expect(LOHN_BEREICH).toMatch(/const sd = data\.stammdaten;/);
    expect(APP).toMatch(/<LohnBereich data=\{data\}/);
    expect(APP).toMatch(/<MaViewSwitch\s+list=\{data\.stammdaten\.mitarbeiter\}/);
  });

  it("⑧ la vue empruntée monte la cloche PERSONNELLE du salarié regardé", async () => {
    // 06.11.2026 · recalé, diff NOMMÉ et VOULU : aac5a0346 (LAUF 4 · ma-erreichbarkeit,
    // D3 tour 2) a réécrit `const me=maByName(data.stammdaten,name)` en `meineFiche(…)` :
    // le maId de la SESSION d'abord, le nom en repli. La garde de ⑧ (la vue empruntée
    // prend la fiche du salarié REGARDÉ, jamais celle de la session) tient parce que le
    // maId n'est passé QUE hors vue empruntée (`!viewAs&&`) — renforcée ici : le texte
    // exige ce verrou, et le comportement prouve qu'un maId faux retombe sur maByName.
    // 16.11.2026 · T44 · 41 P44 (M3.ma-b) — RE-ANCRAGE, et la garde de ⑧ en SORT RENFORCÉE.
    //  T-08 (audit transverse) greffe une troisième voie DEVANT, sous sa propre clé
    //  `auth:ma_sitzung_id` (livrée ÉTEINTE) : allumée, la fiche se trouve par l'id de la
    //  SESSION. C'est exactement ce que ⑧ interdit sous vue empruntée — la ligne du dépôt
    //  `travail/M4/lignes/T41/P44.txt` ne portait PAS le verrou. Il est posé : la voie T-08
    //  commence par le même `!viewAs&&` que la voie mae:client. Sous vue empruntée, les
    //  deux clés allumées ou non, `me` reste la fiche du salarié REGARDÉ.
    //  0 assertion retirée : la voie mae:client est recopiée mot pour mot ci-dessous.
    expect(APP).toMatch(/const me=\(!viewAs&&authSchalterAn\("auth:ma_sitzung_id"\)&&maId&&\(\(data\.stammdaten&&data\.stammdaten\.mitarbeiter\)\|\|\[\]\)\.find\(x=>x\.id===maId\)\)\|\|\(maeClientAn\(\)\?meineFiche\(data\.stammdaten,name,!viewAs&&konto&&konto\.mitarbeiter_id\):maByName\(data\.stammdaten,name\)\);/);   // D5 (39) sous mae:client, précédé de T-08 (41 P44) sous auth:ma_sitzung_id
    expect(APP).toContain("maeClientAn()?meineFiche(data.stammdaten,name,!viewAs&&konto&&konto.mitarbeiter_id):maByName(data.stammdaten,name)");   // la ligne du 39, intacte
    //  le verrou de ⑧, exigé sur les DEUX voies : aucune ne lit la session sous vue empruntée.
    expect(APP.match(/const me=\(!viewAs&&[^\n]*/)[0].split("!viewAs&&").length - 1).toBe(2);
    const { meineFiche } = await import("../../einsatzsteuerung/meineSchicht.js");
    const { maByName } = await import("../../../lib/lohn.js");
    const sd = { mitarbeiter: [{ id: "ma-1", name: "Jon Doe" }, { id: "ma-2", name: "Max Muster" }] };
    // vue empruntée : `!viewAs&&…` vaut false → la fiche est celle du NOM regardé
    expect(meineFiche(sd, "Max Muster", false)).toBe(maByName(sd, "Max Muster"));
    expect(meineFiche(sd, "Max Muster", false).id).toBe("ma-2");
    // hors vue empruntée, la session (ma-1) gagne : c'est ce que le verrou écarte en vue empruntée
    expect(meineFiche(sd, "Max Muster", "ma-1").id).toBe("ma-1");
    // 14.10.2026 (n°487 suite) : kontoId s'ajoute pour les avis konto:<uuid> ;
    // la cloche lit toujours me.id, et la vue empruntée ne passe aucun kontoId.
    expect(APP).toMatch(/\{me&&<NotificationBell who=\{\{art:"ma",id:me\.id,kontoId\}\}/);
    // n°302 : on regarde, on n'accuse pas réception à sa place.
    expect(APP).toMatch(/quittiert=\{maAnsichtLesequittung\(viewAs\)\.quittiert\}/);
  });
});

describe("KONF2 · S07 — la sonde : le prédicat fautif, rejoué sur sa propre mesure", () => {
  // Répliques littérales des deux prédicats (l'ancien tel que le rapport
  // l'a exécuté, le neuf tel qu'il est désormais dans la sonde). Le banc ne
  // monte pas Chrome : il rejoue la DÉCISION sur la chaîne enregistrée.
  const ancien = (texte, nom) => texte.replace(/\s+/g, " ").trim().startsWith(nom);
  const neuf = (texteDuSpan, nom) => texteDuSpan.replace(/\s+/g, " ").trim() === nom;

  it("⑨ l'ancien repère ratait TOUT LE MONDE, témoins ET réels", () => {
    expect(ancien(GEMESSEN, "Alain Pierre Nguemnang")).toBe(false);
    expect(ancien("MN\n" + MAREK, MAREK)).toBe(false);
    // Il n'aurait réussi que sur un salarié AYANT une photo (alt="" : pas
    // d'initiales) — l'asymétrie corrigée en ⑥.
    expect(ancien(MAREK, MAREK)).toBe(true);
  });

  it("⑩ le repère neuf lit le <span> et trouve, avec ou sans portrait", () => {
    expect(neuf("Alain Pierre Nguemnang", "Alain Pierre Nguemnang")).toBe(true);
    expect(neuf(MAREK, MAREK)).toBe(true);
  });

  it("⑪ la preuve d'absence ne se coupe plus à 30 (la liste s'arrêtait à la lettre J)", () => {
    const bloc = SONDE.slice(SONDE.indexOf("maAnsichtChoisi = await page.evaluate"),
      SONDE.indexOf("o.mesure(\"s07_k1_ma_ansicht_choisi\""));
    expect(bloc).not.toMatch(/slice\(0, ?30\)/);
    expect(bloc).not.toMatch(/innerText \|\| ""\)\.replace\(\/\\s\+\/g, " "\)\.trim\(\)\.startsWith/);
    expect(bloc).toMatch(/querySelector\("span"\)/);
    expect(bloc).toMatch(/anzahl: items\.length/);
    expect(bloc).toMatch(/offerts: items\.map\(nomDe\)/);
  });

  it("⑫ et la sonde DIT son faux rouge en tête de fichier — le prochain lecteur ne le rejoue pas", () => {
    expect(SONDE).toMatch(/ROUGE DE CETTE SONDE, pas un defaut de la maison/);
    expect(SONDE).toMatch(/A REJOUER : le verdikt S07 doit etre repris/);
  });
});
