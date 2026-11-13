// REVUE 1111 · ma-profil — bancs de comportement des corrections de la revue (harnais de parcours-006). DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";

const spy = vi.hoisted(() => ({
  lohn: vi.fn(async () => []), uw: vi.fn(async () => ({ ok: true, zeilen: [] })), sGet: vi.fn(async () => null),
  push: vi.fn(async () => "inaktiv"), ns: vi.fn(async () => ({ moeglich: true, an: false })), from: vi.fn(), pw: vi.fn(async () => ({})),
  glocken: vi.fn(async () => []), liste: vi.fn(async () => []), sub: vi.fn(async () => ({ ok: true })), unsub: vi.fn(async () => ({})), nsSet: vi.fn(async () => ({ ok: true, an: true })),
  frage: vi.fn(async () => ({ ok: true, text: "Heizung kaputt" })),
  panne: vi.fn(async () => ({})), anfrage: vi.fn(async () => ({})), fp: null,
  ukListe: [], ukMelden: vi.fn(async () => ({})),
  fgListe: [], fgKomme: vi.fn(async () => ({})), fgAbsage: vi.fn(async () => ({})), fgZurueck: vi.fn(async () => ({})), fgProblem: vi.fn(async () => ({})),
  ref: { value: "" }, leseFehler: [], getFile: vi.fn(async () => null),
}));
// Émulateur minimal de crochets : l'état survit d'un rendu au suivant (indice d'appel).
const H = vi.hoisted(() => ({ vals: [], i: 0 }));
vi.mock("react", () => ({
  useState: (v) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = typeof v === "function" ? v() : v;
    return [H.vals[k], (x) => { H.vals[k] = typeof x === "function" ? x(H.vals[k]) : x; }]; },
  useRef: (init) => { const k = H.i++; if (!(k in H.vals)) H.vals[k] = { current: init === undefined || init === null ? spy.ref : init }; return H.vals[k]; },
  useEffect: (fn) => { fn(); },
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey }) => ({ isLoading: false, data: queryKey[0] === "fahrgemeinschaft" ? spy.fgListe : spy.ukListe }),
}));
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
vi.mock("../../supabase.js", () => ({ supabase: { from: spy.from, auth: { updateUser: spy.pw } } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: spy.sGet, sSet: vi.fn(), schreibFehlerText: (e) => String(e) }));
vi.mock("../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: (k) => (spy.leseFehler.includes(k) ? { key: k } : null) }));
vi.mock("../../lib/files.js", () => ({ compressImage: vi.fn(), prepFile: vi.fn(), saveFile: vi.fn(), getFile: spy.getFile, dateiEntfernen: vi.fn(), downloadDataUrl: vi.fn() }));
vi.mock("../../lib/frage.js", () => ({ frage: spy.frage }));
vi.mock("../../lib/eigene-unterweisungen.js", () => ({ eigeneUnterweisungen: spy.uw }));
vi.mock("../../modules/lohn/meineAbrechnungen.js", async (orig) => ({ ...(await orig()), meineLohnabrechnungen: spy.lohn }));
vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: spy.push, subscribeToPush: spy.sub, unsubscribeFromPush: spy.unsub }));
vi.mock("../../modules/notifications/nichtStoeren.js", () => ({ nichtStoerenLesen: spy.ns, nichtStoerenSetzen: spy.nsSet, nichtStoerenToast: () => "" }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: spy.glocken, list: spy.liste } }));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => spy.fp }));
vi.mock("../../modules/fuhrpark/logic.js", () => ({ meinFahrzeug: (fp) => (fp.meins ? { fahrzeug: fp.meins } : null), maTuevChip: () => null, maAdacText: () => "", meineFahrzeugProtokolle: () => [] }));
vi.mock("../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", () => ({ default: () => null }));
vi.mock("../../modules/unterkunft/repository.js", () => ({ unterkunftRepository: { liste: vi.fn() }, UNTERKUNFT_QK: ["unterkunft"], UNTERKUNFT_KEY: "state:unterkunft",
  unterkunftProblemMelden: spy.ukMelden, UNTERKUNFT_PROBLEM_EMPFAENGER: ["verwaltung"] }));
vi.mock("../../modules/fahrgemeinschaft/repository.js", () => ({
  fahrgemeinschaftenRepository: { liste: vi.fn(), empfangBestaetigen: spy.fgKomme, mitfahrtAbsagen: spy.fgAbsage, empfangZurueckziehen: spy.fgZurueck },
  fgProblemRepository: { melden: spy.fgProblem }, FG_PROBLEM_EMPFAENGER: ["einsatzleiter"], FAHRG_KEY: "state:fahrgemeinschaft" }));
vi.mock("../../components/DateiVorschau.jsx", () => ({ default: () => null }));

const { default: ProfilFn } = await import("../../modules/ma-profil/ProfilMaquette.jsx");
const Profil = (p) => { H.i = 0; return ProfilFn(p); };
const ruhe = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };
const { UNTERWEISUNG_QUELLE } = await import("../../lib/unterweisung-zeilen.js");

const ME = { id: "m-1", name: "Anna Muster", start: "Weg 1", tel: "+491", geburtstag: "1990-01-01" };
const props = (extra) => ({ me: ME, name: ME.name, data: { stammdaten: { mitarbeiter: [ME], social: { facebook: "fb.com/x" } } }, lohn: [], qualis: [],
  verf: {}, ui: {}, toast: vi.fn(), setStammdaten: vi.fn(() => Promise.resolve()), setQualis: vi.fn(() => Promise.resolve()), setVerf: vi.fn(), setUi: vi.fn(), fotos: {}, ...extra });
const alle = (el, f, out = []) => {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((x) => alle(x, f, out)); return out; }
  if (typeof el.type === "function" && el.type.name === "Kopf") { const r = el.type(el.props); if (f(r)) out.push(r); alle(r, f, out); return out; }
  if (el.props) { if (f(el)) out.push(el); alle(el.props.children, f, out); }
  return out;
};
const text = (e) => [].concat(e.props.children).flat(9).filter((x) => typeof x === "string").join("");
const knopf = (tree, re) => alle(tree, (e) => e.type === "button" && re.test(text(e)));
const fpLeer = () => ({ laedt: false, fehler: null, fahrzeuge: [], panneMelden: spy.panne, fahrzeugAnfrageStellen: spy.anfrage });

beforeEach(() => {
  for (const s of Object.values(spy)) if (s && typeof s.mockClear === "function") s.mockClear();
  spy.fp = fpLeer(); spy.ukListe = []; spy.fgListe = []; spy.ref.value = ""; spy.leseFehler = []; H.vals = []; H.i = 0;
  spy.glocken.mockResolvedValue([]); spy.liste.mockResolvedValue([]); spy.sGet.mockImplementation(async (k, fb) => fb); spy.frage.mockResolvedValue({ ok: true, text: "Heizung kaputt" });
});


const tief = (e) => { if (e == null || typeof e === "boolean") return ""; if (typeof e === "string" || typeof e === "number") return String(e);
  if (Array.isArray(e)) return e.map(tief).join(""); if (typeof e.type === "function" && e.type.name === "Kopf") return tief(e.type(e.props));
  return e.props ? tief(e.props.children) : ""; };
const nachweisKarte = (tree) => alle(tree, (e) => e.type === "section" && e.props.id === "pf-nachw")[0];


const sektionText = (tree, id) => tief(alle(tree, (e) => e.type === "section" && e.props.id === id)[0]);

describe("REVUE 1111 · ma-profil — ce que la revue a corrigé en plus", () => {
  it("D1 · enregistrement refusé : la saisie RESTE dans le champ et le refus se dit", async () => {
    const p = props({ setStammdaten: vi.fn(() => Promise.resolve(false)) });
    spy.ref.value = "Neue Straße 5, 12345 Ort";
    const tree = Profil(p);
    knopf(tree, /^Speichern$/)[0].props.onClick();
    await ruhe();
    expect(spy.ref.value, "la frappe n'est pas remplacée par l'ancienne valeur").toBe("Neue Straße 5, 12345 Ort");
    expect(p.toast).toHaveBeenCalledWith(expect.stringMatching(/Nicht gespeichert/), "warn");
  });

  it("D1 · l'écriture qui LÈVE se dit aussi (plus de silence)", async () => {
    const p = props({ setStammdaten: vi.fn(() => Promise.reject(new Error("Netz weg"))) });
    spy.ref.value = "Weg 2";
    knopf(Profil(p), /^Speichern$/)[0].props.onClick();
    await ruhe();
    expect(p.toast).toHaveBeenCalledWith("Netz weg", "err");
  });

  it("D3 · lecture de l'Unterkunft tombée, miroir vide : « konnte nicht geladen werden », pas « keine »", () => {
    spy.leseFehler = ["state:unterkunft", "state:fahrgemeinschaft"];
    const tree = Profil(props());
    expect(sektionText(tree, "pf-unterk")).toContain("konnte nicht geladen werden");
    expect(sektionText(tree, "pf-unterk")).not.toContain("keine Unterkunft zugeordnet");
    expect(sektionText(tree, "pf-fg")).toContain("konnten nicht geladen werden");
    expect(sektionText(tree, "pf-fg")).not.toContain("in keiner bestätigten");
  });

  it("D3 · lecture passée et rien : « keine » reste juste", () => {
    const tree = Profil(props());
    expect(sektionText(tree, "pf-unterk")).toContain("Aktuell ist dir keine Unterkunft zugeordnet.");
    expect(sektionText(tree, "pf-fg")).toContain("Aktuell bist du in keiner bestätigten Fahrgemeinschaft.");
  });

  it("F2 · retrait d'un Nachweis : confirmation demandée ; « non » → rien n'est écrit", async () => {
    spy.frage.mockResolvedValue(false);
    const p = props({ qualis: [{ id: "q-1", maId: "m-1", name: "Sehtest G25", ablauf: "" }] });
    const weg = alle(nachweisKarte(Profil(p)), (e) => e.type === "button" && /entfernen/.test(String(e.props["aria-label"] || "")));
    await weg[0].props.onClick(); await ruhe();
    expect(spy.frage).toHaveBeenCalledTimes(1);
    expect(p.setQualis).not.toHaveBeenCalled();
  });

  it("F2 · sous la vue empruntée (nurLesen) : pas de « × », « ansehen » reste", () => {
    const p = props({ nurLesen: true, qualis: [{ id: "q-1", maId: "m-1", name: "Sehtest", ablauf: "", fileId: "f-1" }] });
    const karte = nachweisKarte(Profil(p));
    expect(alle(karte, (e) => e.type === "button" && /entfernen/.test(String(e.props["aria-label"] || ""))).length).toBe(0);
    expect(alle(karte, (e) => e.type === "button" && /ansehen/.test(tief(e))).length).toBe(1);
  });

  it("F3 · un type MÉDICAL réclamé ne se nomme pas au bandeau (texte seul)", async () => {
    spy.glocken.mockResolvedValue([{ id: "dokument-angefordert:m-1:t-ba", an: "ma:m-1", typ: "dokument_angefordert", text: "Bitte hochladen." }]);
    spy.sGet.mockImplementation(async (k, fb) => (k === UNTERWEISUNG_QUELLE ? { dokumentTypen: [{ id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" }] } : fb));
    const p = props(); Profil(p); await ruhe(); await ruhe();
    const b = alle(Profil(p), (e) => e.props && e.props["data-anker"] === "ma-profil-dokument-angefordert");
    expect(b.length).toBe(1);
    expect(tief(b[0])).not.toContain("Bahnarzt");
    expect(tief(b[0])).toContain("Bitte hochladen.");
  });

  it("F4 · la lecture de SA cloche tombe : le bandeau reste (rien n'est caché faute de savoir)", async () => {
    spy.glocken.mockResolvedValue([{ id: "dokument-angefordert:m-1:t-x", an: "ma:m-1", typ: "dokument_angefordert", text: "Bitte." }]);
    spy.liste.mockRejectedValue(new Error("offline"));
    const p = props(); Profil(p); await ruhe(); await ruhe();
    expect(alle(Profil(p), (e) => e.props && e.props["data-anker"] === "ma-profil-dokument-angefordert").length).toBe(1);
  });

  it("une pièce illisible (getFile LÈVE) : « Datei nicht gefunden », pas de promesse rejetée", async () => {
    spy.getFile.mockRejectedValue(new Error("IDB kaputt"));
    const p = props({ qualis: [{ id: "q-1", maId: "m-1", name: "Sehtest", ablauf: "", fileId: "f-1" }] });
    const a = alle(nachweisKarte(Profil(p)), (e) => e.type === "button" && /ansehen/.test(tief(e)))[0];
    await a.props.onClick();
    await ruhe();
    expect(p.toast).toHaveBeenCalledWith("Datei nicht gefunden", "err");
  });

  it("double tap sur « ✓ Ich komme » : UN envoi", async () => {
    spy.fgListe = [{ id: "f1", status: "Bestätigt", datum: "2999-01-01", baustelle: "BS-1", fahrer: { maId: "m-9", name: "Bert" }, mitfahrer: [{ maId: "m-1", name: "Anna Muster" }] }];
    const los = []; spy.fgKomme.mockImplementation(() => new Promise((r) => { los.push(r); }));
    const k = knopf(Profil(props()), /Ich komme/)[0];
    const a = k.props.onClick(), b = k.props.onClick();
    los.forEach((r) => r({})); await Promise.all([a, b]);
    expect(spy.fgKomme).toHaveBeenCalledTimes(1);
  });

  it("« Nicht stören » : le serveur LÈVE → « Speichern fehlgeschlagen », l'état ne bascule pas", async () => {
    spy.nsSet.mockRejectedValue(new Error("offline"));
    const p = props(); Profil(p); await ruhe(); await ruhe();
    const sw = alle(Profil(p), (e) => e.type === "button" && e.props.role === "switch" && /Nicht stören/.test(tief(e)))[0];
    await sw.props.onClick();
    expect(p.toast).toHaveBeenCalledWith("Speichern fehlgeschlagen", "warn");
  });
});

describe("REVUE 1111 · Lohnabrechnung dont la pièce a été libérée", () => {
  it("fileId vide (Datei freigegeben) : ni « ansehen » ni « Herunterladen » morts, un mot à la place ; avec fichier : les deux", () => {
    const p = props({ lohn: [{ id: "l1", maId: "m-1", monat: "2026-09", fileId: null, freigegeben: true }, { id: "l2", maId: "m-1", monat: "2026-10", fileId: "f-2" }] });
    const lohn = alle(Profil(p), (e) => e.type === "section" && e.props.id === "pf-lohn")[0];
    const zeilen = alle(lohn, (e) => e.props && e.props.className === "mx-mat");
    expect(zeilen.length).toBe(2);
    const knoepfe = (z) => alle(z, (e) => e.type === "button").map(tief);
    const z09 = zeilen.find((z) => /September/.test(tief(z))), z10 = zeilen.find((z) => /Oktober/.test(tief(z)));
    expect(knoepfe(z09)).toEqual([]);
    expect(tief(z09)).toContain("Datei nicht mehr vorhanden");
    expect(knoepfe(z10)).toEqual(["ansehen", "Herunterladen"]);
  });
});

describe("REVUE 1111 · 046-cloche-profil — chaque pièce réclamée a sa ligne, nommée (jamais un type médical)", () => {
  it("deux demandes de types différents → deux lignes nommées ; une demande médicale → ligne sans nom de type", async () => {
    const txt = "Die Verwaltung erwartet ein Dokument — bitte in deiner Personalakte hochladen.";
    spy.glocken.mockResolvedValue([
      { id: "dokument-angefordert:m-1:t-fs", an: "ma:m-1", typ: "dokument_angefordert", text: txt },
      { id: "dokument-angefordert:m-1:t-at", an: "ma:m-1", typ: "dokument_angefordert", text: txt },
      { id: "dokument-angefordert:m-1:t-ba", an: "ma:m-1", typ: "dokument_angefordert", text: txt },
      { id: "dokument-angefordert:m-2:t-fs", an: "ma:m-2", typ: "dokument_angefordert", text: txt },
    ]);
    spy.sGet.mockImplementation(async (k, fb) => (k === UNTERWEISUNG_QUELLE ? { dokumentTypen: [
      { id: "t-fs", name: "Führerschein Klasse B", kategorie: "qualifikation" },
      { id: "t-at", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit" },
      { id: "t-ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" }] } : fb));
    const p = props(); Profil(p); await ruhe(); await ruhe();
    const zeilen = alle(Profil(p), (e) => e.props && e.props["data-anker"] === "ma-profil-dokument-angefordert").map(tief);
    expect(zeilen.length, "les trois demandes de l'homme, pas celle d'un autre").toBe(3);
    expect(zeilen[0]).toContain("Führerschein Klasse B");
    expect(zeilen[1]).toContain("Aufenthaltstitel und Arbeitserlaubnis");
    expect(zeilen[0]).not.toEqual(zeilen[1]);
    expect(zeilen[2]).not.toMatch(/Bahnarzt|Führerschein|Aufenthalt/);
    expect(zeilen[2]).toContain(txt);
  });
});

describe("REVUE 1111 · D2 — Stammdaten : sa ligne rejouée sur la vérité fraîche quand App passe mutiereStammdaten", () => {
  it("la mutation ne touche que SA ligne et garde ce qu'un autre a écrit entre-temps ; setStammdaten (carte entière) n'est pas appelé", async () => {
    const mut = vi.fn(() => Promise.resolve({}));
    const p = props({ mutiereStammdaten: mut });
    spy.ref.value = "Neuer Weg 9";
    knopf(Profil(p), /^Speichern$/)[0].props.onClick();
    await ruhe();
    expect(p.setStammdaten).not.toHaveBeenCalled();
    expect(mut).toHaveBeenCalledTimes(1);
    const frisch = { social: { x: 1 }, mitarbeiter: [{ id: "m-1", name: "Anna Muster", start: "alt", tel: "+491" }, { id: "m-2", name: "Kollege", start: "von der Dispo eben geändert" }] };
    const neu = mut.mock.calls[0][0](frisch);
    expect(neu.mitarbeiter.find((m) => m.id === "m-1").start).toBe("Neuer Weg 9");
    expect(neu.mitarbeiter.find((m) => m.id === "m-2").start).toBe("von der Dispo eben geändert");
    expect(neu.social).toEqual({ x: 1 });
  });
  it("refus de la file (rejet) : le refus se dit, la saisie reste", async () => {
    const p = props({ mutiereStammdaten: vi.fn(() => Promise.reject(new Error("Stammdaten nicht gespeichert — der Server hat die Änderung abgelehnt."))) });
    spy.ref.value = "Weg 3";
    knopf(Profil(p), /^Speichern$/)[0].props.onClick(); await ruhe();
    expect(p.toast).toHaveBeenCalledWith(expect.stringMatching(/abgelehnt/), "err");
    expect(spy.ref.value).toBe("Weg 3");
  });
  it("sans mutiereStammdaten (App d'aujourd'hui) : l'ancien chemin, inchangé", async () => {
    const p = props(); spy.ref.value = "Weg 4";
    knopf(Profil(p), /^Speichern$/)[0].props.onClick(); await ruhe();
    expect(p.setStammdaten).toHaveBeenCalledTimes(1);
  });
});
