// ============================================================
//  S2 · SECOND ÉTAGE (CHAÎNE) — DE LA PIÈCE QUI EXPIRE JUSQU'AUX DEUX ÉCRANS.
//
//  LA RECETTE, MOT POUR MOT (concept concret version 1, §2 ; Wortlaut 274) :
//  « Une pièce obligatoire expire le 11 octobre … Cinq vacations SA en KW 42
//  sont concernées … Dans le Wochenplan, ces mêmes vacations portent le même
//  dossier de décision. Le Teamleiter et la Geschäftsführung voient sa
//  progression, sans recevoir trois tâches différentes. »
//
//  CE QUE CE BANC JOUE, ET CE QU'IL NE SIMULE PAS. La lecture est la vraie
//  (`lib/vorschauAblauf.js`), la file est la vraie (`lib/entscheidungen.js`,
//  ses vingt-deux règles), le monde de la file passe par la VRAIE fabrique
//  (`weltFuerKoordination`), la matrice des droits est la vraie (`roles.js`),
//  les écrans sont les vrais (rendus par `react-dom/server`), et la tâche naît
//  par la vraie porte de brouillon (`uebernahmeAufgabe`). Seul le MONDE est
//  inventé — c'est le seul faux de ce banc, et il est dit.
//
//  IL N'Y A PAS DE JSDOM DANS CETTE MAISON : on ne clique pas, on mesure ce que
//  le balisage MONTRE et ce que la porte REND.
//
//  LE MONDE EST INVENTÉ ET DIT TEL : « A. Muster », « G. Muster »,
//  « Musterstadt ». Aucune donnée personnelle, aucun chantier réel, aucun
//  client — et c'est une règle renforcée ici, parce que le sujet touche les
//  pièces de personnes.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Entscheidungsfeld from "../components/Entscheidungsfeld.jsx";
import AssistentPanel from "../../einsatzsteuerung/components/AssistentPanel.jsx";
import { weltFuerKoordination, BEKANNTE_QUELLEN } from "../sichten.js";
import {
  entscheidungen, entscheidungenFuer, entscheidungId, regelVon, zielFuer,
  uebernahmeAufgabe, NICHT_GEMESSEN, ENTSCHEIDUNG_REF_TABELLE,
} from "../../../lib/entscheidungen.js";
import { ablaufVorschau, vorschauQuelle, VORSCHAU_AKTION } from "../../../lib/vorschauAblauf.js";
import { bedarfsprognose } from "../../../lib/bedarfsprognose.js";
import { ansichtenVon } from "../../../lib/roles.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../..");
const VERWALTUNG_SCHIRM = fs.readFileSync(
  path.join(WURZEL, "src/modules/verwaltung/components/VerwaltungBereich.jsx"), "utf8");
const GF_COCKPIT = fs.readFileSync(
  path.join(WURZEL, "src/modules/koordination/components/GfCockpit.jsx"), "utf8");

// ------------------------------------------------------------
//  LE MONDE INVENTÉ — celui du §2, en noms « Muster » et « Beispiel ».
// ------------------------------------------------------------
const JETZT = "2026-09-30T08:00:00.000Z";
const MONTAG = "2026-10-12T00:00:00.000Z";
const TAG = (d) => ["2026-10-12", "2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16"][d];
const ABLAUF = "2026-10-11";

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "",
  status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => (
  { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function woche() {
  const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"),
    days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (let d = 0; d < 5; d++) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  const p = leerPers();
  for (let d = 0; d < 5; d++) p.perDay[d] = { funktion: "150 SA", gemeldet: "A. Muster", abgerechnet: "", auto: "x" };
  b.pers.push(p);
  return { tag: "12.10-18.10.26", monday: MONTAG, blocks: [b] };
}

const SD = { mitarbeiter: [{ id: "m-a", name: "A. Muster", start: "Musterstadt" }] };
const QUALIS = [{ id: "q-a", maId: "m-a", name: "Sakra-Schein", ablauf: ABLAUF }];

const vorschau = (zusatz = {}) => ablaufVorschau({
  weeks: [woche()], sd: SD, maDokumente: [], dokumentTypen: [], qualis: QUALIS,
  jetzt: JETZT, ...zusatz,
});

/** LE MONDE DE LA FILE — par la vraie fabrique. Toutes les autres sources sont
 *  répondues par une liste vide : « tout mesuré » est la seule situation où
 *  « rien d'autre n'attend » a le droit de s'écrire. */
function fileWelt(v) {
  const gemessen = { jetzt: JETZT, akten: [] };
  for (const q of BEKANNTE_QUELLEN) gemessen[q] = [];
  gemessen.nachweisLaeuftAb = vorschauQuelle(v);
  return weltFuerKoordination(gemessen);
}

const rendernFile = (props) => renderToStaticMarkup(
  <Entscheidungsfeld
    profil="verwaltung"
    akteur="verwaltung"
    istErreichbar={() => true}
    onAufgabe={() => {}}
    onEntscheidungSchliessen={() => {}}
    {...props}
  />);

// ============================================================
//  ① LA FILE REÇOIT UN DOSSIER, ET IL EST ACTIONNABLE
// ============================================================
describe("① la pièce qui expire produit UNE entrée dans la file unique", () => {
  const v = vorschau();
  const welt = fileWelt(v);
  const dossier = v.dossiers[0];

  it("une seule entrée mesurée, et c'est celle de la Vorschau", () => {
    const f = entscheidungen(welt).filter((e) => !e.nichtGemessen);
    expect(f).toHaveLength(1);
    expect(f[0].regel).toBe("nachweis_laeuft_ab");
    expect(f[0].id).toBe(entscheidungId("nachweis_laeuft_ab", dossier.id));
  });

  it("l'entrée porte la pièce, la personne, le chantier, le jour et la date limite", () => {
    const e = entscheidungen(welt).find((x) => x.regel === "nachweis_laeuft_ab");
    expect(e.objekte).toEqual(["Sakra-Schein"]);
    expect(e.person).toBe("A. Muster");
    expect(e.baustelle).toBe("Musterstadt");
    expect(e.tag).toBe(TAG(0));
    // La date limite est l'ÉCHÉANCE de la pièce : agir après elle ne sert plus.
    expect(e.frist).toBe(ABLAUF);
    expect(e.besitzer).toBe("verwaltung");
    expect(e.schwere, "la Vorschau prévient, elle ne bloque pas").toBe("orange");
    expect(e.impakt).toBe("sicherheit");
    expect(e.anzahl).toBe(1);
  });

  it("les cinq vacations VOYAGENT avec le fait, nommées", () => {
    const e = entscheidungen(welt).find((x) => x.regel === "nachweis_laeuft_ab");
    expect(e.betroffen).toHaveLength(5);
    expect(e.betroffen.map((b) => b.tag)).toEqual([TAG(0), TAG(1), TAG(2), TAG(3), TAG(4)]);
    for (const b of e.betroffen) {
      expect(b.baustelle).toBe("Musterstadt");
      expect(b.funktion).toBe("SA");
      expect(b.name).toBe("A. Muster");
    }
  });

  it("les vingt et une règles d'avant ne portent AUCUN `betroffen` — le champ est inerte", () => {
    const welt2 = { ...fileWelt(v), einweisungFehlt: [{ sid: "s-erfunden", baustelle: "Musterstadt" }] };
    const e = entscheidungen(welt2).find((x) => x.regel === "einweisung_fehlt");
    expect(e.betroffen).toBe(null);
    expect(e.stand).toBe(null);
  });

  it("une prise en charge donne UNE tâche, portée par l'identifiant du fait", () => {
    const e = entscheidungen(welt).find((x) => x.regel === "nachweis_laeuft_ab");
    const brouillon = uebernahmeAufgabe(e, "Verwaltung (erfunden)");
    expect(brouillon.refTabelle).toBe(ENTSCHEIDUNG_REF_TABELLE);
    expect(brouillon.refId).toBe(e.id);
    expect(brouillon.clientRequestId).toBe(e.id);
    expect(brouillon.besitzerRolle).toBe("verwaltung");
    expect(brouillon.deadline).toBe(ABLAUF);
  });
});

// ============================================================
//  ② UN SEUL DOSSIER, DEUX ÉCRANS — JAMAIS TROIS TÂCHES
// ============================================================
describe("② Verwaltung voit l'échéance, le plan voit les vacations, et c'est LE MÊME fait", () => {
  const welt = fileWelt(vorschau());
  const idAttendu = entscheidungId("nachweis_laeuft_ab", vorschau().dossiers[0].id);

  it("cinq profils, cinq fois le même identifiant, deux écrans", () => {
    const ziele = {};
    for (const p of ["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter"]) {
      const e = entscheidungenFuer(p, welt).find((x) => x.regel === "nachweis_laeuft_ab");
      expect(e, `le dossier a disparu de la file de ${p}`).toBeTruthy();
      expect(e.id, `l'identifiant du fait a bougé pour ${p}`).toBe(idAttendu);
      ziele[p] = e.ziel;
      // La vue est ATTEIGNABLE pour ce profil — sinon l'entrée aurait été
      // filtrée, et le concept nomme pourtant ces cinq regards.
      expect(ansichtenVon(p)).toContain(e.ziel);
    }
    expect(ziele.verwaltung).toBe("dokumente");
    expect(ziele.chefin).toBe("dokumente");
    expect(ziele.master).toBe("dokumente");
    expect(ziele.teamleiter).toBe("plan");
    expect(ziele.einsatzleiter).toBe("plan");
    // `zielFuer` est la seule table : l'écran ne la recopie pas.
    expect(zielFuer("nachweis_laeuft_ab", "einsatzleiter")).toBe("plan");
  });

  it("un profil qui n'a ni l'un ni l'autre ne reçoit rien — on ne lui parle pas d'un écran fermé", () => {
    const e = entscheidungenFuer("material", welt).find((x) => x.regel === "nachweis_laeuft_ab");
    expect(e).toBe(undefined);
    expect(ansichtenVon("material")).not.toContain("dokumente");
  });
});

// ============================================================
//  ③ CE QUE L'ÉCRAN DE LA FILE MONTRE
// ============================================================
describe("③ l'écran nomme les vacations, il ne se contente pas de les compter", () => {
  const html = rendernFile({ welt: fileWelt(vorschau()), todos: [] });

  it("la phrase du fait, sa cause, le responsable et la date limite", () => {
    expect(html).toContain("Nachweis läuft vor einer geplanten Schicht ab");
    expect(html).toContain("Die Gültigkeit des Nachweises endet vor geplanten Schichten");
    expect(html).toContain("Sakra-Schein");
    expect(html).toContain("Musterstadt");
  });

  it("les cinq vacations sont ÉCRITES, avec leur jour et leur fonction", () => {
    expect(html).toContain("Betroffene Schichten");
    expect(html).toContain("vorschau.betroffen.nachweis_laeuft_ab");
    // Les cinq jours, en clair : un compte muet aurait montré « 5 » et rien.
    for (const d of [12, 13, 14, 15, 16]) expect(html).toContain(`${d}.10.26`);
    expect(html).toContain(">SA<");
  });

  it("une validité INCONNUE ne s'annonce pas comme une échéance constatée", () => {
    // Le dossier personnel n'a pas été lu : la pièce existe peut-être, on n'en
    // sait rien, et l'écran écrit l'inconnu.
    const v = ablaufVorschau({ weeks: [woche()], sd: SD, qualis: QUALIS, jetzt: JETZT });
    const h = rendernFile({ welt: fileWelt(v), todos: [] });
    expect(h).toContain("Gültigkeit eines Nachweises ist unbekannt");
    expect(h).toContain("die Quelle, die Person oder das Ablaufdatum wurde nicht gelesen");
  });

  it("rien de lu : la file écrit « nicht gemessen », et l'écran n'offre aucun geste", () => {
    const v = ablaufVorschau({ sd: SD, jetzt: JETZT });     // ni plan, ni pièces
    expect(vorschauQuelle(v)).toBe(undefined);
    const welt = fileWelt(v);
    const e = entscheidungen(welt).find((x) => x.regel === "nachweis_laeuft_ab");
    expect(e.nichtGemessen).toBe(true);
    expect(e.anzahl).toBe(null);
    expect(e.text).toContain(NICHT_GEMESSEN);
    const h = rendernFile({ welt, todos: [] });
    // L'écran ne dit PAS « rien n'attend » tout court : il dit que toutes les
    // sources n'ont pas répondu, et il n'offre aucun geste sur un inconnu.
    expect(h).toContain("aber nicht jede Quelle hat geantwortet");
    expect(h).not.toContain("Übernehmen");
  });
});

// ============================================================
//  ④ LA BEDARFSPROGNOSE DANS L'ÉCRAN DE PLANIFICATION EXISTANT
// ============================================================
describe("④ le tableau du §2 entre dans l'assistant, et nulle part ailleurs", () => {
  const prognose = bedarfsprognose({
    weeks: [woche()], sd: SD, verf: {}, antraege: [], schulungen: [],
    // 23.12.2026 (ohne Sperre kein Blockieren) : le titre échu ne crée un déficit que par une Sperre activée.
    maDokumente: [{ id: "d-a", mitarbeiterId: "m-a", typId: "t-sa", ablaufAm: ABLAUF, pruefung: { status: "geprueft" } }],
    dokumentTypen: [{ id: "t-sa", name: "Sakra-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["150"] }], qualis: QUALIS, projekte: [], jetzt: JETZT,
  });
  const rendern = (props) => renderToStaticMarkup(
    <AssistentPanel tag={0} baustelle="Musterstadt" kandidaten={[]} vorschlaege={[]} {...props} />);

  it("sans prévision, AUCUN onglet neuf — un onglet qui n'ouvre rien est interdit (S38)", () => {
    const h = rendern({});
    expect(h).not.toContain("w4-sektion-bedarf");
    expect(h).toContain("w4-sektion-kandidaten");          // l'écran d'avant est intact
  });

  it("avec la prévision, le tableau porte les trois colonnes et le déficit", () => {
    const h = rendern({ bedarf: prognose, sektionStart: "bedarf" });
    expect(h).toContain("w4-sektion-bedarf");
    expect(h).toContain("table-scroll");
    expect(h).toContain("Bestätigter Bedarf");
    expect(h).toContain("Mobilisierbare Kapazität");
    expect(h).toContain("Defizit");
    expect(h).toContain("vorschau.bedarf.zeile.42-150");
    // Cinq vacations SA demandées, aucune mobilisable — le seul porteur du
    // titre l'a perdu le 11.10, et personne d'autre ne le porte. Le déficit
    // vaut donc cinq, et il s'écrit à l'écran.
    const z = prognose.zeilen.find((x) => x.funktion === "150");
    expect(z).toMatchObject({ bedarf: 5, kapazitaet: 0, defizit: 5 });
    expect(h).toContain(">5<");
  });

  it("les sources non lues se disent à l'écran — jamais un tableau vide rassurant", () => {
    const h = rendern({ bedarf: bedarfsprognose({ sd: SD, jetzt: JETZT }), sektionStart: "bedarf" });
    expect(h).toContain("vorschau.bedarf.ungelesen");
    expect(h).toContain("Nicht gelesen");
  });
});

// ============================================================
//  ⑤ L'ÉCRAN DE VERWALTUNG — MESURÉ SUR SA SOURCE
// ============================================================
//  Cet écran monte ses propres hooks de magasin : son rendu appartient à la
//  preuve au navigateur, pas à un banc de nœud. Ce que le banc PEUT tenir, et
//  qui est exactement ce qui se casse en silence, c'est la discipline de la
//  section : elle est conditionnée, elle passe par `tt()`, et ses boutons
//  n'existent pas sans leur geste.
describe("⑤ la section de Verwaltung est conditionnée, traduite, et sans bouton muet", () => {
  it("la section n'existe que si l'hôte a passé le plan", () => {
    expect(VERWALTUNG_SCHIRM).toContain("weeks = null, qualis = null, onVorschauAktion = null }) {");
    // Il appelle la MÊME lecture pure que le cockpit, et il ne juge aucune
    // validité lui-même.
    expect(VERWALTUNG_SCHIRM).toContain("ablaufVorschau({");
    expect(VERWALTUNG_SCHIRM).toContain("Array.isArray(weeks)");
    expect(VERWALTUNG_SCHIRM, "il rejuge une validité").not.toContain("qualifikationFuer(");
    expect(VERWALTUNG_SCHIRM).toContain("{vorschau ? (");
    expect(VERWALTUNG_SCHIRM).toContain("data-anker=\"vorschau.verwaltung\"");
    expect(VERWALTUNG_SCHIRM).toContain("vorschau.verwaltung.ungelesen");
    expect(VERWALTUNG_SCHIRM).toContain("vorschau.verwaltung.leer");
  });

  it("aucun bouton sans son geste (S38), et les trois actions viennent du dossier", () => {
    expect(VERWALTUNG_SCHIRM).toContain("typeof onVorschauAktion === \"function\" ? (");
    expect(VERWALTUNG_SCHIRM).toContain("{tt(aktionLabel(a))}");
    // Les trois codes ne sont pas recopiés dans l'écran : ils viennent du
    // dossier, donc de la lecture pure.
    for (const code of Object.values(VORSCHAU_AKTION)) {
      expect(VERWALTUNG_SCHIRM, `${code} est recopié dans l'écran`).not.toContain(`"${code}"`);
    }
  });

  it("les vacations y sont nommées, et le reste est COMPTÉ, pas caché", () => {
    expect(VERWALTUNG_SCHIRM).toContain("vorschau.verwaltung.schichten.");
    expect(VERWALTUNG_SCHIRM).toContain("VORSCHAU_SCHICHT_FENSTER");
    expect(VERWALTUNG_SCHIRM).toContain("weitere betroffen");
  });

  it("le cockpit de la GF ALIMENTE la file, et seulement sur une lecture complète", () => {
    // Ce cockpit lit déjà le plan, l'effectif, le réglage et le dossier
    // personnel : il appelle donc la lecture pure plutôt que d'attendre une
    // prop que personne n'a posée.
    expect(GF_COCKPIT).toContain("ablaufVorschau({");
    expect(GF_COCKPIT).toContain("nachweisLaeuftAb: Array.isArray(qualis) && dossierGelesen(vw) ? mitNachweisErinnerungen(vorschauQuelle(vorschau), {");
    // `null` par défaut : tant que l'hôte ne passe pas les titres, la source
    // reste ABSENTE et la file écrit « nicht gemessen ». Un `[]` par défaut
    // ferait dire « aucune pièce n'arrive à échéance » à qui n'a rien lu.
    expect(GF_COCKPIT).toContain("qualis = null }) {");
    expect(GF_COCKPIT, "il ne juge pas la validité lui-même")
      .not.toContain("qualifikationFuer(");
  });

  it("la règle de la file est bien celle qui porte ces deux écrans", () => {
    const r = regelVon("nachweis_laeuft_ab");
    expect(r.zielJeProfil.verwaltung).toBe("dokumente");
    expect(r.zielJeProfil.einsatzleiter).toBe("plan");
    // Aucune ancre fabriquée : le registre de campagne ne porte pas encore les
    // écrans de la Vorschau, la règle vaut donc `null` et l'écran retombe sur
    // la vue, qui est réelle.
    const e = entscheidungen(fileWelt(vorschau())).find((x) => x.regel === "nachweis_laeuft_ab");
    expect(e.anker).toBe(null);
  });
});
