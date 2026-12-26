// Z0 · 24.12.2026 — chaque bouton « Josan … » pose une phrase que Josan exécute vraiment, avec le droit de ce profil. Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:auftraege_katalog_1219": "an", "josan:buero_auftraege_1121": "an" };
vi.mock("../../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE);
const { auftragFuer, auftragFuerZeile, JE_REGEL, JE_ZEILE, FRAG } = await import("../auftrag.js");
const { PROFIL_FICHE } = await import("../fiche.js");
const { bueroBefehl, abteilungIm } = await import("../../../assistent/handelnBuero.js");
const { empfaengerBefehl } = await import("../../../assistent/handelnEmpfaenger.js");
const { auftragAusSatz } = await import("../../../../lib/assistent/auftragAusSatz.js");
const { STUFE } = await import("../../../../lib/assistent/auftraege.js");
beforeEach(() => schalterLeserSetzen(() => KARTE));

const JETZT = new Date("2026-12-24T08:00:00Z"), PROFILE = Object.keys(PROFIL_FICHE).filter((p) => p !== "mitarbeiter");
const MA = [{ id: "m1", name: "Max Muster" }];
const WELT = { wissen: { r_verwaltung: { dokumentTypen: [{ id: "t1", name: "Personalausweis" }] } }, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "KW52", monday: "2026-12-21", blocks: [{ titles: ["", "", "", "Hanau", "", "", ""], days: Array(7).fill({}), pers: [] }] }] } };
const tueren = { gehZu: () => {}, sende: () => {}, empfaengerFuer: () => "ma:m1" };
/** Le chemin de l'assistant : le geste du bureau, sinon l'ordre aux personnes. */
const lies = (satz, drole) => {
  const kontext = { drole, person: { name: "Eva Probe" } };
  return bueroBefehl(satz, { welt: WELT, kontext, jetzt: JETZT }) || empfaengerBefehl(auftragAusSatz(satz, { erkannt: false, tueren, woerter: { personen: MA.map((m) => m.name), baustellen: ["Hanau"] }, jetzt: JETZT.toISOString(), zusatz: ["buero"] }), satz, { welt: WELT, jetzt: JETZT });
};
const tut = (satz, drole, ort) => {
  const b = lies(satz, drole); expect(b, ort).toBeTruthy(); expect(b.auftrag, ort).toBeTruthy();
  if (b.buero) { expect(b.buero.fremd, `${ort} : pas le droit`).toBe(false); expect(b.buero.unklar, ort).toBeNull(); return; }
  if (b.gruppe) { expect(b.gruppe.text || b.gruppe.art !== "personen", `${ort} : sans texte`).toBeTruthy(); return; }
  expect(b.titel, `${ort} : seulement un écran`).toMatch(/^Im Plan (vorbereiten|ausführen)$/); expect(b.auftrag.stufe).toBe(STUFE.ZEIGEN);
};
const sache = (regel, mehr = {}) => ({ regel, anzahl: 1, person: "Max Muster", wo: "Hanau", tag: "2026-12-28", dokument: "Personalausweis", was: "TÜV XX-A 12", ...mehr });

/** Lire un rapport, contrôler un document, décider un échange, une facture, l'accident du travail : ces gestes sont sur l'écran ouvert par le lien. */
const OHNE = [];   // S2 24.12, SMART-1 26.12 : chaque sorte a maintenant un geste ou une question
describe("les phrases", () => {
  it("chaque règle, chaque profil qui voit le bouton : Wily comprend, et le droit est là", () => {
    let n = 0;
    for (const p of PROFILE) for (const regel of Object.keys(JE_REGEL)) for (const e of [sache(regel), sache(regel, { person: null, anzahl: 3 }), sache(regel, { person: null, wo: null, tag: null, dokument: null })]) {
      const a = auftragFuer(p, e, { jetzt: JETZT }); if (!a) continue; n += 1; tut(a.satz, p, `${p} ${regel} « ${a.satz} »`);
    }
    expect(n).toBeGreaterThan(80);
  });
  it("les lignes de « Dein Tag » aussi", () => {
    const mit = {};
    for (const p of PROFILE) for (const z of [...PROFIL_FICHE[p].morgen, ...PROFIL_FICHE[p].abend]) { const a = auftragFuerZeile(p, { ...z, art: "offen" }, { jetzt: JETZT }); if (a) { tut(a.satz, p, `${p} ${z.id} « ${a.satz} »`); (mit[p] ||= new Set()).add(z.id); } }
    if (process.env.ZEIGEN) console.log(Object.fromEntries(PROFILE.map((p) => [p, [...(mit[p] || [])].join(" ")])));
    for (const id of Object.keys(JE_ZEILE)) expect(PROFILE.some((p) => mit[p] && mit[p].has(id)), id).toBe(true);
  });
  it("la chose d'un autre métier : la question part à lui, sans nom de document", () => {
    for (const [p, wort] of Object.entries(FRAG)) expect(abteilungIm(wort), wort).toBe(p);
    const a = auftragFuer("chefin", sache("dokument_auffaelligkeit", { meins: false }), { jetzt: JETZT });
    expect(a.wort).toBe("Nachfragen"); expect(a.satz).not.toContain("Personalausweis"); tut(a.satz, "chefin", a.satz);
    expect(auftragFuer("chefin", sache("dokument_auffaelligkeit", { meins: true }), { jetzt: JETZT }).wort).toBe("Verwaltung fragen");   // S5 24.12 : dans la file du Chef, la question part à qui sait
  });
  it("S5 24.12 : les choses qui n'avaient qu'un lien ont une touche chez leur porteur ; restent sans : celles que lui seul peut lire ou décider", async () => {
    const { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN } = await import("../../../../lib/entscheidungen.js");
    const ohne = [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN, ...C2_REGELN, ...N3_REGELN, ...Q2_REGELN].filter((r) => !auftragFuer(r.besitzer, sache(r.regel, { meins: true }), { jetzt: JETZT })).map((r) => r.regel).sort();
    expect(ohne).toEqual(OHNE);
  });
  it("SMART-1 26.12 : plusieurs personnes, ou personne de nommé : le porteur a quand même un geste", async () => {
    const { ENTSCHEIDUNG_REGELN } = await import("../../../../lib/entscheidungen.js");
    const ohne = (mehr) => ENTSCHEIDUNG_REGELN.filter((r) => r.besitzer !== "mitarbeiter" && !auftragFuer(r.besitzer, sache(r.regel, { meins: true, person: null, dokument: null, was: "Sache", ...mehr }), { jetzt: JETZT })).map((r) => r.regel);
    expect(ohne({ anzahl: 3 })).toEqual([]); expect(ohne({ wo: null, tag: null })).toEqual([]);
  });
  it("le nombre et le lieu sont ceux de la ligne ; « zuerst: … » ne nomme que le premier lieu, un objet n'est pas un lieu", () => {
    const f = (mehr) => auftragFuer("unterkunft", sache("unterkunft_fehlt", { meins: true, person: null, anzahl: 3, ...mehr }), { jetzt: JETZT }).satz;
    expect(f({ woArt: "baustelle" })).toBe("Frag die Einsatzleitung: Für 3 Schichten in Hanau am 28.12.2026 ist keine Unterkunft gebucht. Wer braucht ein Bett?");
    expect(f({ wo: "zuerst: Hanau, bis Mo", woArt: "objekt" })).toBe("Frag die Einsatzleitung: Für 3 Schichten, zuerst in Hanau, ist keine Unterkunft gebucht. Wer braucht ein Bett?");
    expect(f({ wo: "Haus Probe", woArt: "objekt", tag: null })).toBe("Frag die Einsatzleitung: Für 3 Schichten ist keine Unterkunft gebucht. Wer braucht ein Bett?");
  });
});
describe("les silences", () => {
  it("sans droit, passé, ou Mitarbeiter : pas de bouton", () => {
    expect(auftragFuer("fuhrpark", sache("ln_fehlt"), { jetzt: JETZT })).toBeNull();
    expect(auftragFuer("mitarbeiter", sache("ln_fehlt"), { jetzt: JETZT })).toBeNull();
    expect(auftragFuer("einsatzleiter", sache("ausfall", { tag: "2026-12-20" }), { jetzt: JETZT })).toBeNull();
    expect(auftragFuerZeile("einsatzleiter", { id: "posten", art: "gut" })).toBeNull();
  });
});

describe("une seule touche de Wily par chose (JosanTat.jsx, S5)", () => {
  it("la chose d'un autre métier : « Schick das an … » suffit ; la sienne garde l'ordre à Wily", async () => {
    const { mitGeste } = await import("../../../assistent/components/HeuteListe.jsx"), auf = () => {};
    const fremd = { id: "a", regel: "fahrzeug_tuev_laeuft_ab", was: "TÜV", bei: "fuhrpark", meins: false }, eigen = { id: "b", regel: "schicht_unbestaetigt", was: "Nicht bestätigt", bei: "einsatzleiter", meins: true };
    expect(mitGeste(fremd, "einsatzleiter", auf)).toBe(fremd); expect(mitGeste(eigen, "einsatzleiter", auf).tun).toBeTypeOf("function");
  });
});
