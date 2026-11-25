// ============================================================
//  TAGESBERICHT · B · DIALOG — les écrans (B2 personne, B3 GF), rendus au serveur (renderToStaticMarkup), données
//  inventées. Les hooks sont des doubles (forme réelle de hooks.js section B).
//   ① AUS = identique : clé absente ou « aus » → « Mein Tagesbericht » et « Tagesberichte · Team » rendent le même
//     balisage qu'avant (aucun tb-dialog, TagEditor seul, pas d'« Offene Punkte ») ; TagEditor et ThemaKarte sans
//     les props neuves = Stufe A au bit près
//   ② la personne : fil du jour et sous la tâche, « Braucht GF », « Weitergeben … », tâche reçue acceptée
//     (bloc tb-funktion--weitergabe), offre à décider (Annehmen / Ablehnen)
//   ③ la GF : « Rückmeldung schreiben », la marque « Braucht GF » d'un point ouvert, « Erledigt ohne Antwort »,
//     aucun « Braucht GF » à poser ni « Weitergeben » ; l'Admin : « Nur lesen », aucun bouton d'écriture
//   ④ non-fuite : un remplaçant (jour en vertretung) ne voit jamais « Krank » ; aucun bouton « weiterleiten »
//   ⑤ Offene Punkte : Dringend d'abord, « Öffnen », « Erledigt » seulement si darf_schliessen
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const D = vi.hoisted(() => ({ dialog: null, offen: null, bericht: null, bandAn: false }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn, modulBandMelden: () => {}, useModulBand: () => null }));
vi.mock("../hooks.js", () => ({
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => ({}), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
  useTeam: () => ({ team: { personen: [] }, laedt: false, fehler: null }),
  useStamm: () => ({ stamm: null, laedt: false, fehler: null }),
  useStand: () => ({ stand: null, laedt: false, fehler: null }),
  useErinnern: () => ({ erinnern: async () => ({}), laeuft: false, fehler: null }),
  useDialog: (profil, von, bis, { an } = {}) => ({ dialog: an ? D.dialog : null, laedt: false, fehler: null, neuLaden: () => {} }),
  usePunkteOffen: () => ({ offen: D.offen, laedt: false, fehler: null, neuLaden: () => {} }),
  useDialogAktion: () => ({ ausfuehren: async () => ({}), laeuft: false }),
}));
vi.mock("../components/TeamCockpit.jsx", () => ({ default: () => "COCKPIT" }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TagEditor from "../components/TagEditor.jsx";
import ThemaKarte from "../components/ThemaKarte.jsx";
import DialogTagRahmen from "../components/DialogTagRahmen.jsx";
import OffenePunkte from "../components/OffenePunkte.jsx";

const HEUTE = "2026-11-25";
const ICH = "00000000-0000-4000-8000-0000000000aa";
const T = { a: "00000000-0000-4000-8000-000000000001", b: "00000000-0000-4000-8000-000000000002", r: "00000000-0000-4000-8000-000000000009" };
const bericht = (extra = {}) => ({
  profil_id: ICH, standard: { von: "09:00", bis: "17:30" }, person: null,
  funktionen: [{ id: "tank", name: "Tank", position: 1 }, { id: "ln", name: "LN", position: 2 }],
  zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
    { funktion_id: "ln", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null }],
  themen: [{ id: T.a, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    { id: T.b, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null }],
  tage: [], vertretung_aktiv: [{ funktion_id: "ln", datum: HEUTE }], ...extra,
});
const nachricht = (id, thema, art, text, extra = {}) => ({ id, datum: HEUTE, thema_id: thema, art, von_name: art === "rueckmeldung" ? "Geschäftsführung" : "Bea",
  eigen: false, text, zitat_feld: null, erstellt_am: `${HEUTE}T08:00:00.000Z`, korrigiert: false, zurueckgezogen: false, korrigierbar_bis: `${HEUTE}T08:15:00.000Z`, ...extra });
const dialog = (rolle, extra = {}) => ({
  profil_id: ICH, rolle, darf_schreiben: rolle !== "admin", heute: HEUTE,
  nachrichten: [nachricht("n1", null, "rueckmeldung", "Danke für den Tag"), nachricht("n2", T.a, "rueckmeldung", "Bitte Beleg nachreichen"),
    nachricht("n3", T.a, "antwort", "alter Text", { zurueckgezogen: true, text: null })],
  gelesen: {}, gegenseite_gelesen: {},
  punkte: [{ id: "p1", datum: HEUTE, thema_id: T.a, dringend: true, gesetzt_am: `${HEUTE}T07:00:00.000Z`, status: "offen" }],
  weitergaben: { gegeben: [], erhalten: [
    { id: "w1", thema_id: T.r, titel: "Post und Ablage", position: 1, funktion_id: "verwaltung", funktion_name: "Verwaltung", datum: HEUTE, von_name: "Carla", notiz: null, status: "angenommen", verfallen: false },
    { id: "w2", thema_id: "00000000-0000-4000-8000-000000000008", titel: "Bewerbungen sichten", position: 2, funktion_id: "verwaltung", funktion_name: "Verwaltung", datum: HEUTE, von_name: "Carla", notiz: "Zwei Mappen", status: "angeboten", verfallen: false },
  ] },
  ...extra,
});
const schalter = (werte) => schalterLeserSetzen(() => werte);
const MODUL = { "tagesbericht:modul": "an" };
const AN = { "tagesbericht:modul": "an", "tagesbericht:dialog": "an" };
const html = (el) => renderToStaticMarkup(el);

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(`${HEUTE}T09:00:00Z`)); D.bericht = bericht(); D.dialog = dialog("selbst"); D.offen = null; });
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });

describe("① AUS = identique", () => {
  it("clé absente, « aus » ou autre valeur : Mein Tagesbericht rend le même balisage, sans aucun tb-dialog", () => {
    schalter(MODUL);
    const ohne = html(<MeinTagesbericht heute={HEUTE} ansicht="tag" datum={HEUTE} />);
    expect(ohne).not.toMatch(/tb-dialog|Braucht GF|Weitergeben|Rückmeldung/);
    for (const w of ["aus", "AN", "ein"]) {
      schalter({ ...MODUL, "tagesbericht:dialog": w });
      expect(html(<MeinTagesbericht heute={HEUTE} ansicht="tag" datum={HEUTE} />), w).toBe(ohne);
    }
    schalter(AN);
    expect(html(<MeinTagesbericht heute={HEUTE} ansicht="tag" datum={HEUTE} />)).toMatch(/tb-dialog/);
  });
  it("Tagesberichte · Team : pas d'« Offene Punkte » sans la clé", () => {
    D.offen = { heute: HEUTE, darf_schliessen: true, punkte: [] };
    schalter(MODUL);
    const ohne = html(<TagesberichteTeam heute={HEUTE} />);
    expect(ohne).not.toMatch(/Offene Punkte|Braucht GF/);
    schalter({ ...MODUL, "tagesbericht:dialog": "aus" });
    expect(html(<TagesberichteTeam heute={HEUTE} />)).toBe(ohne);
    schalter(AN);
    expect(html(<TagesberichteTeam heute={HEUTE} />)).toMatch(/Offene Punkte/);
  });
  it("TagEditor et ThemaKarte sans les props neuves (ou à null) = la Stufe A", () => {
    const a = html(<TagEditor bericht={D.bericht} datum={HEUTE} />).replace(/tb-tag-[^"-]*-/g, "ID-");
    const b = html(<TagEditor bericht={D.bericht} datum={HEUTE} zusatzBloecke={null} themaZusatz={null} />).replace(/tb-tag-[^"-]*-/g, "ID-");
    expect(b).toBe(a);
    const t = { id: T.a, titel: "Tankbelege prüfen" };
    expect(html(<ThemaKarte thema={t} nr={1} idPraefix="x" nurLesen />)).toBe(html(<ThemaKarte thema={t} nr={1} idPraefix="x" nurLesen zusatz={undefined} />));
  });
});

describe("② la personne (rolle selbst)", () => {
  it("le fil du jour, le fil sous la tâche, un message retiré, « Braucht GF » (point ouvert), « Weitergeben … »", () => {
    const h = html(<DialogTagRahmen bericht={D.bericht} datum={HEUTE} heute={HEUTE} />);
    expect(h).toContain("Danke für den Tag");
    expect(h).toContain("Bitte Beleg nachreichen");
    expect(h).toContain("zurückgenommen");
    expect(h).not.toContain("alter Text");
    expect(h).toContain("Braucht GF · offen · dringend");
    expect(h).toContain("Weitergeben …");
    expect(h).toContain("Antworten");
  });
  it("la tâche reçue et acceptée : un bloc tb-funktion--weitergabe « Übernommen · von Carla », écrivable ; l'offre ouverte : Annehmen / Ablehnen", () => {
    const h = html(<DialogTagRahmen bericht={D.bericht} datum={HEUTE} heute={HEUTE} />);
    expect(h).toMatch(/tb-funktion tb-funktion--weitergabe/);
    expect(h).toContain("Übernommen · von Carla");
    expect(h).toContain("Post und Ablage");
    expect(h).toMatch(/<textarea[^>]*id="[^"]*00000000-0000-4000-8000-000000000009-erledigt"/);
    expect(h).toContain("Annehmen");
    expect(h).toContain("Ablehnen");
    expect(h).toContain("Zwei Mappen");
  });
  it("une tâche reçue ne se repasse pas : pas de « Weitergeben … » sous elle", () => {
    D.dialog = dialog("selbst", { nachrichten: [], punkte: [] });
    const h = html(<DialogTagRahmen bericht={bericht({ themen: [], zuordnungen: [] })} datum={HEUTE} heute={HEUTE} />);
    expect(h).toContain("Post und Ablage");
    expect(h).not.toContain("Weitergeben …");
  });
});

describe("k97p n° 9 · « Braucht GF » sous une tâche : borné à −30 … +14 jours, comme le jour et le serveur", () => {
  it("jour à −55 : le fil de la tâche s'ouvre, mais aucun « Braucht GF » ; jour d'aujourd'hui : présent", () => {
    schalter(AN);
    const F = "2026-10-01";
    D.dialog = dialog("selbst", { nachrichten: [nachricht("n9", T.a, "antwort", "Notiz für später", { datum: F })], punkte: [] });
    const h = html(<DialogTagRahmen bericht={D.bericht} datum={F} heute={HEUTE} />);
    expect(h).toContain("Notiz für später");
    expect(h).not.toContain("Braucht GF");
    D.dialog = dialog("selbst", { nachrichten: [nachricht("n9", T.a, "antwort", "Notiz heute")], punkte: [] });
    expect(html(<DialogTagRahmen bericht={D.bericht} datum={HEUTE} heute={HEUTE} />)).toContain("Braucht GF");
  });
});

describe("③ la GF et l'Admin", () => {
  it("la GF : « Rückmeldung schreiben », la marque d'un point ouvert, « Erledigt ohne Antwort » ; ni Braucht GF à poser, ni Weitergeben, ni Annehmen", () => {
    D.dialog = dialog("leitung");
    const h = html(<DialogTagRahmen profil={ICH} bericht={D.bericht} datum={HEUTE} heute={HEUTE} nurLesen />);
    expect(h).toContain("Rückmeldung schreiben");
    expect(h).toContain("Erledigt ohne Antwort");
    expect(h).toMatch(/tb-dialog-marke--dringend/);
    expect(h).not.toContain("Weitergeben …");
    expect(h).not.toContain("Annehmen");
    expect(h).not.toMatch(/>Braucht GF<\/button>/);
  });
  it("l'Admin : « Nur lesen », aucun bouton d'écriture", () => {
    D.dialog = dialog("admin");
    const h = html(<DialogTagRahmen profil={ICH} bericht={D.bericht} datum={HEUTE} heute={HEUTE} nurLesen />);
    expect(h).toContain("Nur lesen");
    expect(h).toContain("Danke für den Tag");
    expect(h).not.toMatch(/Rückmeldung schreiben|Antworten|Erledigt ohne Antwort|Zurücknehmen|Korrigieren|Weitergeben|Annehmen/);
  });
  it("la GF ne pose pas de Rückmeldung sur un jour futur (le serveur refuse) : pas de bouton", () => {
    D.dialog = dialog("leitung", { nachrichten: [], punkte: [] });
    const h = html(<DialogTagRahmen profil={ICH} bericht={D.bericht} datum="2026-11-27" heute={HEUTE} nurLesen />);
    expect(h).not.toContain("Rückmeldung schreiben");
  });
});

describe("④ non-fuite", () => {
  it("un remplaçant (jour en vertretung) ne lit jamais « Krank » ; aucun bouton weiterleiten / Team", () => {
    const h = html(<DialogTagRahmen bericht={D.bericht} datum={HEUTE} heute={HEUTE} />);
    expect(h).toContain("Vertretung");
    expect(h).not.toMatch(/krank/i);
    expect(h).not.toMatch(/weiterleiten|Team senden|Direktnachricht/i);
  });
});

describe("⑤ Offene Punkte (GF)", () => {
  const offen = (darf) => ({ heute: HEUTE, darf_schliessen: darf, punkte: [
    { id: "a", profil_id: "p1", name: "Bea", datum: "2026-11-24", thema_id: T.a, titel: "Tankbelege prüfen", dringend: false, gesetzt_am: "2026-11-24T07:00:00Z", anliegen: "Wer entscheidet?" },
    { id: "b", profil_id: "p2", name: "Carl", datum: HEUTE, thema_id: null, titel: null, dringend: true, gesetzt_am: "2026-11-25T07:00:00Z", anliegen: null },
  ] });
  it("Dringend d'abord, la tuile compte, « Öffnen » ; « Erledigt » pour la GF seulement", () => {
    D.offen = offen(true);
    const h = html(<OffenePunkte namen={{ p1: "Bea Berg" }} onTagOeffnen={() => {}} />);
    expect(h.indexOf('data-punkt="b"')).toBeLessThan(h.indexOf('data-punkt="a"'));
    expect(h).toMatch(/tb-kachel-wert">2</);
    expect(h).toContain("1 dringend");
    expect(h).toContain("Bea Berg");
    expect(h).toContain("ganzer Tag");
    expect(h).toContain("Wer entscheidet?");
    expect((h.match(/>Erledigt</g) || []).length).toBe(2);
    expect((h.match(/>Öffnen</g) || []).length).toBe(2);
    D.offen = offen(false);
    expect(html(<OffenePunkte namen={{}} onTagOeffnen={() => {}} />)).not.toMatch(/>Erledigt</);
  });
});
