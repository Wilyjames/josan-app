// TAGESBERICHT · A4 — TagEditor, ThemaKarte, ZeitWahl (24.11.2026, SUIVI 1065n). MONDE INVENTÉ (fonctions et
// tâches de démo, aucune personne, aucune donnée du classeur).
//  ① rendu RÉEL (react-dom/server) : en-tête, blocs, tâches, labels liés, vertretung seulement si présente.
//  ② COMPORTEMENT (moteur miniHooks du dépôt, sans navigateur) : proposition d'heure, débounce 1,5 s et forme
//     de p_tag, 40001 (jamais d'écrasement), 22023 (message sous le champ), nurLesen sans champ éditable.
//  ⑥ A+2 (fiche TB.2 FICHE 2) : onSchwaerzen absent = DOM identique (empreinte du rendu d'hier) ; présent (leitung,
//     nurLesen) → « Schwärzen » sous un champ non vide seulement, confirmation, appel avec la version lue ; refus ·
//     jamais en écriture ; plus de repli « ich » : sans profil_id, aucun brouillon (localStorage identique).
//  logic.js (A2) et hooks.js (A3) sont remplacés par des doubles qui suivent le contrat (§5).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { TEXT_MAX } from "../konstanten.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const D = vi.hoisted(() => ({ schreib: null, neuLaden: null, zuruecksetzen: null, auth: [], frage: null }));
// A+2 : la boîte de confirmation de la maison (lib/frage.js) — un double qui répond oui/non
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));
// le client Supabase : un double (aucun réseau) ; la garde des brouillons s'y inscrit (onAuthStateChange)
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: (f) => { D.auth.push(f); return { data: { subscription: { unsubscribe() {} } } }; } } } }));

vi.mock("../logic.js", () => {
  const gilt = (x, tag) => x.gueltig_ab <= tag && (!x.gueltig_bis || tag <= x.gueltig_bis);
  // Un double fidèle à la règle du contrat (§2) : haupt du jour, vertretung les jours de vertretung_aktiv, triés.
  const themenAmTag = (b, tag) => {
    const raus = [];
    const fn = [...b.funktionen].sort((x, y) => x.position - y.position);
    for (const f of fn) {
      const z = b.zuordnungen.filter((x) => x.funktion_id === f.id && gilt(x, tag));
      const haupt = z.some((x) => x.art === "haupt");
      const vertr = !haupt && z.some((x) => x.art === "vertretung") && (b.vertretung_aktiv || []).some((v) => v.funktion_id === f.id && v.datum === tag);
      if (!haupt && !vertr) continue;
      const themen = b.themen.filter((t) => t.funktion_id === f.id && gilt(t, tag)).sort((x, y) => x.position - y.position);
      raus.push({ funktion: f, themen, vertretung: vertr });
    }
    return raus;
  };
  const min = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  return {
    themenAmTag,
    tagStunden: (t) => (t && t.von && t.bis ? (min(t.bis) - min(t.von)) / 60 : null),
    zeitVorschlag: (b) => (b.person && b.person.std_von ? { von: b.person.std_von, bis: b.person.std_bis } : b.standard || { von: "09:00", bis: "17:30" }),
    kwLabel: () => "KW 48",
    stundenText: (n) => String(n).replace(".", ",") + " Std.",
    zeitRaster: () => { const r = []; for (let m = 300; m <= 1380; m += 15) r.push(String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")); return r; },
  };
});
vi.mock("../hooks.js", () => ({
  // le contrat RÉEL d'A3 : { speichern, laeuft, fehler, zuruecksetzen } ; speichern rend le Tag ou { fehler, code }, ne lève jamais
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: (...a) => D.zuruecksetzen(...a) }),
  tagesberichtNeuLaden: (...a) => D.neuLaden(...a),
}));

const T1 = "00000000-0000-4000-8000-000000000001", T2 = "00000000-0000-4000-8000-000000000002";
const T3 = "00000000-0000-4000-8000-000000000003", T4 = "00000000-0000-4000-8000-000000000004";
const MO = "2026-11-23", DI = "2026-11-24";
function demoBericht(tage) {
  return {
    profil_id: "00000000-0000-4000-8000-0000000000aa",
    standard: { von: "09:00", bis: "17:30" },
    person: { std_von: "08:00", std_bis: "16:30", farbe: "saphir" },
    funktionen: [{ id: "verwaltung", name: "Verwaltung", position: 3 }, { id: "tank", name: "Tank", position: 1 }, { id: "ln", name: "LN", position: 2 }],
    zuordnungen: [
      { funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
      { funktion_id: "ln", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
      { funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    themen: [
      { id: T2, funktion_id: "tank", titel: "Belege abgleichen", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T3, funktion_id: "ln", titel: "LN-Postfach", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T4, funktion_id: "verwaltung", titel: "Post verteilen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    tage: tage === undefined ? [{ datum: MO, status: "buero", von: null, bis: null, version: 3, nachgetragen: false, geaendert_am: "2026-11-23T16:00:00Z",
      eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }] }] : tage,
    vertretung_aktiv: [{ funktion_id: "verwaltung", datum: MO }],
  };
}
const HEUTE = new Date("2026-11-24T10:00:00Z");   // mardi 24.11.2026, jour de Berlin
const MI = "2026-11-25";                          // demain : un jour futur (≤ J+90)
const GRENZE = "2027-02-22";                      // J+90 : encore une absence à l'avance
const WEIT = "2027-02-23";                        // J+91 : au-delà, lecture seule
const VORAUS = "Abwesenheit im Voraus eintragen — Aufgaben erst am Tag selbst";
const gespeichert = (datum, version, extra = {}) => ({ datum, status: null, von: null, bis: null, version, nachgetragen: false, geaendert_am: "2026-11-24T10:00:00Z", eintraege: [], ...extra });

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel (react-dom/server)", async () => {
  // importés À LA COLLECTE, avant que ② ne remplace « react » par le moteur miniHooks
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const html = (b, datum, nurLesen = false) => renderToStaticMarkup(<TagEditor bericht={b} datum={datum} nurLesen={nurLesen} onGespeichert={() => {}} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); });
  afterEach(() => { vi.useRealTimers(); });

  it("jour futur ≤ J+90 : seul le statut s'ouvre (absence à l'avance), sans heures ni tâches, avec son hinweis", () => {
    for (const tag of [MI, GRENZE]) {
      const h = html(demoBericht(), tag);
      expect(h, tag).toContain(VORAUS);
      expect(h, tag).toContain("tb-hinweis tb-hinweis--zukunft");
      expect(h, tag).not.toMatch(/<(textarea|input|select)\b/);
      expect(h, tag).toMatch(/<button[^>]*id="[^"]+-status"[^>]*aria-haspopup="listbox"/);
      expect(h, tag).not.toContain("Tankkarten prüfen");
      expect(h, tag).not.toContain("tb-tag-stunden");
      expect(h, tag).not.toContain("tb-funktion");
      expect(h, tag).not.toContain("Zukünftiger Tag");
    }
  });

  it("jour futur > J+90 : lecture forcée (aucun champ, aucun bouton) et le hinweis « Zukünftiger Tag »", () => {
    const h = html(demoBericht(), WEIT);
    expect(h).toContain("Zukünftiger Tag — Planung bitte unter „Geplant“ am heutigen Tag");
    expect(h).not.toMatch(/<(textarea|input|select|button)\b/);
    expect(h).not.toContain(VORAUS);
    expect(html(demoBericht(), DI)).not.toContain("Zukünftiger Tag");   // aujourd'hui reste éditable
    expect(html(demoBericht(), DI)).not.toContain(VORAUS);
    expect(html(demoBericht(), DI)).toContain("<textarea");
  });

  it("en-tête : date longue allemande, KW, statut (10 + vide), Von/Bis, heures, aria-live", () => {
    const h = html(demoBericht(), MO);
    expect(h).toContain("Montag, 23. November 2026");
    expect(h).toContain("KW 48");
    expect(h).not.toContain("<select");                                  // Wortlaut 459 : JosanWahl, jamais le natif
    const sid = /<label class="tb-feld-label" for="([^"]+-status)"/.exec(h)[1];
    expect(h).toMatch(new RegExp(`<button[^>]*id="${sid}"[^>]*aria-haspopup="listbox"`));   // le label nomme le bouton de la liste
    expect(h).toMatch(/class="jw-wert"[^>]*>Büro</);
    expect(h).toContain('aria-live="polite"');
    expect(h).toMatch(/class="tb-tag-stunden">—</);
    expect(h).not.toContain("tb-nachgetragen");
  });

  it("les blocs suivent themenAmTag, triés ; la tâche porte numéro, titre, 3 champs aux labels LIÉS, compteur", () => {
    const h = html(demoBericht(), MO);
    expect((h.match(/class="tb-funktion[ "]/g) || []).length).toBe(3);
    expect(h.indexOf(">Tank<")).toBeLessThan(h.indexOf(">LN<"));
    expect(h.indexOf("Tankkarten prüfen")).toBeLessThan(h.indexOf("Belege abgleichen"));
    expect((h.match(/<textarea/g) || []).length).toBe(12);
    for (const m of h.matchAll(/<label class="tb-feld-label" for="([^"]+)"/g)) expect(h).toContain(`id="${m[1]}"`);
    expect((h.match(/<label class="tb-feld-label" for=/g) || []).length).toBe(12 + 1 + 2);   // 12 champs + statut + von/bis
    expect(h).toContain("Erledigt — was genau? Ergebnis?");
    expect(h).toContain("Pro Thema konkret, mit Bezug und Ergebnis");
    expect(h).toContain(`14 / ${TEXT_MAX}`);
    expect(h).toContain(`maxLength="${TEXT_MAX}"`);
  });

  it("vertretung : le bloc de remplacement porte tb-funktion--vertretung et « Vertretung » — seulement le jour listé", () => {
    const mo = html(demoBericht(), MO);
    expect(mo).toContain("tb-funktion tb-funktion--vertretung");
    expect(mo).toContain(">Vertretung<");
    expect(mo).toContain("Post verteilen");
    const di = html(demoBericht(), DI);
    expect(di).not.toContain("tb-funktion--vertretung");
    expect(di).not.toContain("Vertretung<");
    expect((di.match(/class="tb-funktion"/g) || []).length).toBe(2);
  });

  it("proposition d'heure : jour avec texte et sans Von/Bis → proposée (celle de la personne) ; jour vide → rien", () => {
    expect(html(demoBericht(), MO)).toMatch(/Vorschlag: 08:00–16:30/);
    expect(html(demoBericht(), DI)).not.toContain("Vorschlag");
  });

  it("badge Nachgetragen si tag.nachgetragen", () => {
    const b = demoBericht([{ ...demoBericht().tage[0], nachgetragen: true }]);
    expect(html(b, MO)).toContain('class="tb-nachgetragen"');
  });

  it("nurLesen : aucun champ éditable, aucun bouton, le texte se lit", () => {
    const b = demoBericht([{ ...demoBericht().tage[0], von: "08:00", bis: "16:30" }]);
    const h = html(b, MO, true);
    expect(h).not.toMatch(/<(textarea|input|select|button)\b/);
    expect(h).toContain("Karten geprüft");
    expect(h).toContain("tb-status-buero");
    expect(h).toContain("8,5 Std.");
    expect(h).not.toContain("Vorschlag");
  });

  // A+2 · l'empreinte du rendu d'hier (34f37f969b), lecture GF du lundi : mêmes octets sans onSchwaerzen
  const EMPREINTE_LESEN = "5b683a79a80fa4af9306fb23b52fc83b371bd45659b71c03c178deab0deb638b";
  const sha = (x) => createHash("sha256").update(x).digest("hex");
  const mitSchwaerzen = (b, datum, nurLesen) => renderToStaticMarkup(<TagEditor bericht={b} datum={datum} nurLesen={nurLesen} onGespeichert={() => {}} onSchwaerzen={() => {}} />);
  const lesenBericht = () => demoBericht([{ ...demoBericht().tage[0], von: "08:00", bis: "16:30" }]);

  it("A+2 · onSchwaerzen absent = DOM identique (empreinte du rendu d'hier, lecture GF)", () => {
    expect(sha(html(lesenBericht(), MO, true))).toBe(EMPREINTE_LESEN);
    expect(html(lesenBericht(), MO, true)).not.toContain("Schwärzen");
  });

  it("A+2 · présent en lecture (leitung) : « Schwärzen » sous chaque champ NON VIDE seulement, nommé par son champ", () => {
    const b = demoBericht([{ ...demoBericht().tage[0], eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: "Ziel X" }, { thema_id: T2, erledigt: "", geplant: null, zielbezug: null }] }]);
    const h = mitSchwaerzen(b, MO, true);
    const knoepfe = [...h.matchAll(/<button type="button" class="tb-schwaerzen" data-anker="tagesbericht\.schwaerzen\.([a-z]+)" aria-label="([^"]+)">Schwärzen<\/button>/g)];
    expect(knoepfe.map((m) => m[1])).toEqual(["erledigt", "zielbezug"]);
    expect(knoepfe[0][2]).toBe("Schwärzen: Erledigt — was genau? Ergebnis?");
    expect(h).not.toMatch(/<(textarea|input|select)\b/);
    expect(h).not.toContain("geschwärzt");
  });

  it("refus · A+2 : jamais en écriture — sur son propre éditeur (aujourd'hui, absence à l'avance) onSchwaerzen ne change rien", () => {
    for (const tag of [MO, DI, MI]) expect(mitSchwaerzen(demoBericht(), tag, false), tag).toBe(html(demoBericht(), tag));
    // un jour futur au-delà de J+90 est en lecture FORCÉE, pas en lecture voulue : aucun bouton non plus
    expect(mitSchwaerzen(demoBericht([{ ...demoBericht().tage[0], datum: WEIT }]), WEIT, false)).not.toContain("tb-schwaerzen");
  });

  it("F1 · cas 1 · clé tagesbericht:schnell AUS (module seul, clé « aus », clé sans module) : mêmes octets ; AN : jamais en lecture", () => {
    const tage = [MO, DI, MI, GRENZE, WEIT];
    const ohne = tage.map((t) => html(demoBericht(), t));
    const lesen = html(lesenBericht(), MO, true);
    try {
      for (const k of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:schnell": "aus" }, { "tagesbericht:schnell": "an" }]) {
        schalterLeserSetzen(() => k);
        expect(tage.map((t) => html(demoBericht(), t)), JSON.stringify(k)).toEqual(ohne);
        expect(html(lesenBericht(), MO, true)).toBe(lesen);
      }
      schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:schnell": "an" }));
      expect(sha(html(lesenBericht(), MO, true))).toBe(EMPREINTE_LESEN);             // la GF lit le rendu d'hier
      expect(html(demoBericht(), WEIT)).toBe(ohne[4]);                                  // au-delà de J+90 : rien de F1
      const an = html(demoBericht(), MO);
      expect(an).toContain('class="tb-status-puecke" role="radiogroup"');
      expect(an).toContain("tb-schnell-leiste");
      expect(an).not.toContain("<select");
    } finally { schalterLeserSetzen(null); }
  });

  it("source : aucune couleur en dur, aucun style en ligne, aucun import de paie, textes par tt()", () => {
    for (const f of ["TagEditor.jsx", "ThemaKarte.jsx", "ZeitWahl.jsx"]) {
      const q = readFileSync(fileURLToPath(new URL("../components/" + f, import.meta.url)), "utf8");
      expect(q, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
      expect(q, f).not.toMatch(/style=\{/);
      expect(q, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel)/i);
      for (const k of q.matchAll(/className=["{]"?([^"}]+)/g)) for (const c of k[1].split(/\s+/).filter((c) => /^[a-z]/.test(c))) expect(c, f).toMatch(/^tb-/);
      expect(q, f).toContain("tt(");
    }
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  // le moteur ne démonte jamais : chaque nettoyage d'effet est gardé ici, `demontieren()` les joue (= quitter la vue)
  const AUFRAEUMEN = new Set();
  vi.doMock("react", async () => {
    const m = miniReact(await vi.importActual("react"));
    const useEffect = (fn, deps) => m.useEffect(() => {
      const c = fn();
      if (typeof c !== "function") return c;
      const w = () => { AUFRAEUMEN.delete(w); c(); };
      AUFRAEUMEN.add(w);
      return w;
    }, deps);
    return { ...m, useEffect, default: { ...m.default, useEffect } };
  });
  const demontieren = () => { for (const w of [...AUFRAEUMEN]) w(); };
  const R = await import("react");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: ZeitWahl } = await import("../components/ZeitWahl.jsx");

  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const feld = (b, themaId, key) => { const f = alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + themaId + "-" + key)); expect(f.length, themaId + key).toBe(1); return f[0]; };
  const knopf = (b, wort) => { const k = alle(b, (n) => n.type === "button" && text(n).includes(wort)); expect(k.length, wort).toBeGreaterThan(0); return k[0]; };
  const zeit = (b, welche) => alle(b, (n) => n.type === "input" && String(n.props.id).endsWith("-" + welche))[0];
  const stand = (b) => finden(b, "className", "tb-gespeichert")[0];
  const tippen = (n, v) => n.props.onChange({ target: { value: v } });

  let onGespeichert, onNeuLaden;
  beforeEach(() => {
    zuruecksetzen(); AUFRAEUMEN.clear(); vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    onGespeichert = vi.fn(); onNeuLaden = vi.fn(); D.neuLaden = vi.fn(); D.zuruecksetzen = vi.fn();
    D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, (version || 0) + 1));
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const el = (b, datum, nurLesen = false) => <TagEditor bericht={b} datum={datum} nurLesen={nurLesen} onGespeichert={onGespeichert} onNeuLaden={onNeuLaden} />;

  it("débounce : rien pendant la frappe, UN envoi 1,5 s après la dernière touche, avec la version LUE et p_tag complet", async () => {
    const e = el(demoBericht(), MO);
    let b = await rendern(e, R);
    expect(stand(b).props["aria-live"]).toBe("polite");
    expect(text(stand(b))).toBe("Gespeichert");
    tippen(feld(b, T2, "erledigt"), "Bel"); b = await rendern(e, R, 1);
    vi.advanceTimersByTime(1000);
    tippen(feld(b, T2, "erledigt"), "Belege 1–12 abgeglichen"); b = await rendern(e, R, 1);
    expect(text(stand(b))).toBe("Nicht gespeichert");
    vi.advanceTimersByTime(1499); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib).toHaveBeenCalledWith({
      datum: MO, version: 3,
      tag: {
        status: "buero", von: null, bis: null,
        eintraege: [
          { thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null },
          { thema_id: T2, erledigt: "Belege 1–12 abgeglichen", geplant: null, zielbezug: null },
          // T3, T4 : vides et jamais écrites → ne partent pas (B1)
        ],
      },
    });
    b = await rendern(e, R, 1);
    expect(text(stand(b))).toBe("Gespeichert");
    expect(onGespeichert).toHaveBeenCalledWith(expect.objectContaining({ datum: MO, version: 4 }));
    // l'envoi suivant porte la version RENDUE par le serveur
    tippen(feld(b, T1, "geplant"), "Morgen Rest"); await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(2);
    expect(D.schreib.mock.calls[1][0].version).toBe(4);
  });

  it("SRV1 · d'aujourd'hui vers un jour futur pendant la frappe : la saisie d'aujourd'hui part ENTIÈRE (heures et textes)", async () => {
    const tage = [{ datum: DI, status: "buero", von: "08:00", bis: "16:30", version: 2, nachgetragen: false, geaendert_am: "2026-11-24T08:00:00Z", eintraege: [] }];
    let b = await rendern(el(demoBericht(tage), DI), R);
    tippen(feld(b, T1, "erledigt"), "Karten geprüft"); await rendern(el(demoBericht(tage), DI), R, 1);
    await rendern(el(demoBericht(tage), MI), R, 1); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0]).toEqual({ datum: DI, version: 2, tag: { status: "buero", von: "08:00", bis: "16:30",
      eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }] } });
  });

  it("SRV1 · « Speichern » avec Von sans Bis : rien ne part (hier : 400), l'écran le dit", async () => {
    const tage = [{ datum: DI, status: "buero", von: "08:00", bis: null, version: 2, nachgetragen: false, geaendert_am: "2026-11-24T08:00:00Z", eintraege: [] }];
    let b = await rendern(el(demoBericht(tage), DI), R);
    knopf(b, "Speichern").props.onClick(); await ruhe(); b = await rendern(el(demoBericht(tage), DI), R, 1);
    expect(D.schreib).not.toHaveBeenCalled();
    expect(text(b)).toContain("Von und Bis gehören zusammen");
    expect(text(stand(b))).toBe("Nicht gespeichert");
  });

  it("SRV1 · jour futur sans statut : jamais enregistré → rien ne part ; Urlaub déjà posé puis retiré → le retrait part", async () => {
    let b = await rendern(el(demoBericht([]), MI), R);
    knopf(b, "Speichern").props.onClick(); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    zuruecksetzen();
    const tage = [{ datum: MI, status: "urlaub", von: null, bis: null, version: 1, nachgetragen: false, geaendert_am: "2026-11-24T08:00:00Z", eintraege: [] }];
    vi.stubGlobal("document", { addEventListener() {}, removeEventListener() {} });
    b = await rendern(el(demoBericht(tage), MI), R);
    alle(b, (n) => n.type === "button" && String(n.props.id).endsWith("-status"))[0].props.onClick();
    b = await rendern(el(demoBericht(tage), MI), R, 1);
    alle(b, (n) => n.props && n.props.role === "option" && n.props["data-wert"] === "")[0].props.onClick();
    await rendern(el(demoBericht(tage), MI), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledWith({ datum: MI, version: 1, tag: { status: null, von: null, bis: null, eintraege: [] } });
  });

  it("texte vidé ou de blancs → null dans p_tag ; statut vide → null ; jour neuf → version null", async () => {
    const e = el(demoBericht(), MO);
    let b = await rendern(e, R);
    tippen(feld(b, T1, "erledigt"), ""); tippen(feld(b, T3, "zielbezug"), "   ");
    // JosanWahl ouverte écoute le « clic à côté » sur document (pas de DOM ici : un document minimal, sans body)
    vi.stubGlobal("document", { addEventListener() {}, removeEventListener() {} });
    // le statut passe par JosanWahl : ouvrir la liste (11 lignes : vide + les 10 STATUS), choisir la ligne vide
    alle(b, (n) => n.type === "button" && String(n.props.id).endsWith("-status"))[0].props.onClick();
    b = await rendern(e, R, 1);
    const zeilen = alle(b, (n) => n.props && n.props.role === "option");
    expect(zeilen.map((z) => z.props["data-wert"])).toEqual(["", "buero", "einsatz", "aussendienst", "bereitschaft", "schulung", "homeoffice", "urlaub", "krank", "frei", "feiertag"]);
    zeilen[0].props.onClick();
    b = await rendern(e, R, 1);
    knopf(b, "Speichern").props.onClick(); await ruhe();
    const { tag } = D.schreib.mock.calls[0][0];
    expect(tag.status).toBeNull();
    expect(tag.eintraege.find((x) => x.thema_id === T1).erledigt).toBeNull();
    expect(tag.eintraege.find((x) => x.thema_id === T3)).toBeUndefined();   // de blancs et jamais écrite : ne part pas (B1)

    zuruecksetzen();
    const e2 = el(demoBericht(), DI);
    b = await rendern(e2, R);
    tippen(feld(b, T3, "erledigt"), "Postfach leer"); await rendern(e2, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib.mock.calls[1][0]).toMatchObject({ datum: DI, version: null });
  });

  it("un champ fait seulement de marques (« **** », « - », « [ ] ») part en null : le serveur ne le compte pas", async () => {
    const e = el(demoBericht(), MO);
    let b = await rendern(e, R);
    tippen(feld(b, T1, "erledigt"), "****"); tippen(feld(b, T1, "geplant"), "- \n[ ] "); tippen(feld(b, T3, "zielbezug"), "__wichtig__");
    b = await rendern(e, R, 1);
    knopf(b, "Speichern").props.onClick(); await ruhe();
    const { tag } = D.schreib.mock.calls[0][0];
    expect(tag.eintraege.find((x) => x.thema_id === T1).erledigt).toBeNull();
    expect(tag.eintraege.find((x) => x.thema_id === T1).geplant).toBeNull();
    expect(tag.eintraege.find((x) => x.thema_id === T3).zielbezug).toBe("__wichtig__");
  });

  it("proposition d'heure : apparaît dès le premier texte, se reprend d'un geste, part avec le jour", async () => {
    const e = el(demoBericht(), DI);
    let b = await rendern(e, R);
    expect(finden(b, "data-anker", "tagesbericht.zeitvorschlag")).toHaveLength(0);
    tippen(feld(b, T1, "erledigt"), "Karten geprüft"); b = await rendern(e, R, 1);
    const v = finden(b, "data-anker", "tagesbericht.zeitvorschlag");
    expect(v).toHaveLength(1);
    expect(text(v[0])).toContain("08:00–16:30");
    knopf(b, "Übernehmen").props.onClick(); b = await rendern(e, R, 2);
    expect(finden(b, "data-anker", "tagesbericht.zeitvorschlag")).toHaveLength(0);
    expect(zeit(b, "von").props.value).toBe("08:00");
    expect(zeit(b, "bis").props.value).toBe("16:30");
    expect(text(finden(b, "className", "tb-tag-stunden")[0])).toBe("8,5 Std.");
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib.mock.calls.at(-1)[0].tag).toMatchObject({ von: "08:00", bis: "16:30" });
  });

  it("design 7 · n° 9 : sous tagesbericht:design, la proposition d'heure dit « Wie immer: » (AUS : « Vorschlag: »)", async () => {
    for (const [k, soll, nicht] of [[{ "tagesbericht:modul": "an", "tagesbericht:design": "an" }, "Wie immer: 08:00–16:30", "Vorschlag"],
      [{ "tagesbericht:modul": "an" }, "Vorschlag: 08:00–16:30", "Wie immer"]]) {
      // le registre a été remis à zéro (vi.resetModules) : la carte de CE TagEditor est celle du module rechargé
      const { schalterLeserSetzen: setzen } = await import("../../../lib/schalterKarte.js");
      setzen(() => k);
      try {
        const e = el(demoBericht(), DI);
        let b = await rendern(e, R);
        tippen(feld(b, T1, "erledigt"), "Karten geprüft"); b = await rendern(e, R, 1);
        const v = finden(b, "data-anker", "tagesbericht.zeitvorschlag");
        expect(v).toHaveLength(1);
        expect(text(v[0])).toContain(soll);
        expect(text(v[0])).not.toContain(nicht);
      } finally { setzen(null); }
    }
  });

  it("une heure incomplète ne part pas seule (Von sans Bis) : le champ le dit", async () => {
    const e = el(demoBericht(), DI);
    let b = await rendern(e, R);
    zeit(b, "von").props.onBlur({ target: { value: "7:45" } }); b = await rendern(e, R, 2);
    expect(zeit(b, "von").props.value).toBe("07:45");
    expect(text(b)).toContain("Von und Bis gehören zusammen");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
    zeit(b, "bis").props.onBlur({ target: { value: "1615" } }); await rendern(e, R, 2);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0].tag).toMatchObject({ von: "07:45", bis: "16:15" });
  });

  it("40001 : « Ein anderes Gerät war schneller » + « Neu laden », plus AUCUN envoi, puis reprise sur la version relue", async () => {
    D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
    let bericht = demoBericht();
    let b = await rendern(el(bericht, MO), R);
    tippen(feld(b, T2, "erledigt"), "Meine Fassung"); await rendern(el(bericht, MO), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    b = await rendern(el(bericht, MO), R, 1);
    expect(text(b)).toContain("Ein anderes Gerät war schneller");
    expect(knopf(b, "Speichern").props.disabled).toBe(true);
    expect(onGespeichert).not.toHaveBeenCalled();
    // frappe et Ctrl+S après le conflit : rien ne part
    tippen(feld(b, T2, "erledigt"), "Meine Fassung, länger"); b = await rendern(el(bericht, MO), R, 1);
    alle(b, (n) => n.type === "section" && n.props.className === "tb-tag")[0].props.onKeyDown({ key: "s", ctrlKey: true, preventDefault() {} });
    vi.advanceTimersByTime(10000); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    knopf(b, "Neu laden").props.onClick();
    expect(onNeuLaden).toHaveBeenCalledWith(MO);
    // la relecture rend la version de l'autre appareil : le brouillon repart du serveur
    bericht = demoBericht([{ ...demoBericht().tage[0], version: 5, eintraege: [{ thema_id: T2, erledigt: "Fassung des anderen Geräts", geplant: null, zielbezug: null }] }]);
    b = await rendern(el(bericht, MO), R, 2);
    expect(text(b)).not.toContain("Ein anderes Gerät war schneller");
    expect(feld(b, T2, "erledigt").props.value).toBe("Fassung des anderen Geräts");
    D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1));
    tippen(feld(b, T2, "geplant"), "Weiter"); await rendern(el(bericht, MO), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0].version).toBe(5);
  });

  it("22023 : le message du serveur, tel quel, sous le champ touché (texte) ou sous l'heure", async () => {
    D.schreib = vi.fn(async () => ({ fehler: "erledigt: höchstens 4000 Zeichen", code: "22023" }));
    const e = el(demoBericht(), MO);
    let b = await rendern(e, R);
    tippen(feld(b, T2, "erledigt"), "x"); await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    b = await rendern(e, R, 1);
    const ta = feld(b, T2, "erledigt");
    expect(ta.props["aria-invalid"]).toBe("true");
    const fid = ta.props["aria-describedby"].split(" ").find((x) => x.endsWith("-fehler"));
    const meldung = finden(b, "id", fid)[0];
    expect(meldung.props.className).toBe("tb-fehler");
    expect(text(meldung)).toBe("erledigt: höchstens 4000 Zeichen");
    expect(text(stand(b))).toBe("Nicht gespeichert");

    D.schreib = vi.fn(async () => ({ fehler: "Bis muss nach Von liegen", code: "22023" }));
    knopf(b, "Speichern").props.onClick(); await ruhe();
    b = await rendern(e, R, 1);
    const bis = zeit(b, "bis");
    expect(bis.props["aria-invalid"]).toBe("true");
    expect(text(finden(b, "id", bis.props.id + "-fehler")[0])).toBe("Bis muss nach Von liegen");
    expect(feld(b, T2, "erledigt").props["aria-invalid"]).toBeUndefined();
  });

  it("« Neu laden » sans prop onNeuLaden : tagesberichtNeuLaden() (relecture du module), jamais de rechargement de page", async () => {
    D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
    const e = <TagEditor bericht={demoBericht()} datum={MO} onGespeichert={onGespeichert} />;
    let b = await rendern(e, R);
    tippen(feld(b, T1, "geplant"), "x"); await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    b = await rendern(e, R, 1);
    knopf(b, "Neu laden").props.onClick();
    expect(D.neuLaden).toHaveBeenCalledTimes(1);
    expect(D.zuruecksetzen).toHaveBeenCalledTimes(1);
    const q = readFileSync(fileURLToPath(new URL("../components/TagEditor.jsx", import.meta.url)), "utf8");
    expect(q).not.toMatch(/location\.reload/);
  });

  it("jour futur ≤ J+90 : statut limité à vide · Urlaub · Frei ; part SANS heures ni entrées, version null", async () => {
    vi.stubGlobal("document", { addEventListener() {}, removeEventListener() {} });
    const e = el(demoBericht(), MI);
    let b = await rendern(e, R);
    expect(alle(b, (n) => ["textarea", "input", "select"].includes(n.type))).toHaveLength(0);
    alle(b, (n) => n.type === "button" && String(n.props.id).endsWith("-status"))[0].props.onClick();
    b = await rendern(e, R, 1);
    const zeilen = alle(b, (n) => n.props && n.props.role === "option");
    expect(zeilen.map((z) => [z.props["data-wert"], text(z).replace("✓", "")])).toEqual([["", "— kein Status —"], ["urlaub", "Urlaub"], ["frei", "Frei"]]);
    zeilen[1].props.onClick();
    await rendern(e, R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib).toHaveBeenCalledWith({ datum: MI, version: null, tag: { status: "urlaub", von: null, bis: null, eintraege: [] } });
    b = await rendern(e, R, 1);
    expect(text(stand(b))).toBe("Gespeichert");
    expect(knopf(b, "Speichern").props.disabled).toBe(false);
  });

  it("jour futur > J+90 : même avec nurLesen=false, rien à saisir, Ctrl+S sans effet, aucun envoi", async () => {
    const e = el(demoBericht(), WEIT);
    const b = await rendern(e, R);
    expect(alle(b, (n) => ["textarea", "input", "select", "button"].includes(n.type))).toHaveLength(0);
    expect(finden(b, "data-anker", "tagesbericht.zukunft")).toHaveLength(1);
    expect(alle(b, (n) => n.type === "section" && n.props.className === "tb-tag")[0].props.onKeyDown).toBeUndefined();
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
  });

  it("Ctrl+S enregistre tout de suite, sans attendre la pause", async () => {
    const e = el(demoBericht(), MO);
    let b = await rendern(e, R);
    tippen(feld(b, T3, "geplant"), "Freitag"); b = await rendern(e, R, 1);
    let verhindert = false;
    alle(b, (n) => n.type === "section" && n.props.className === "tb-tag")[0].props.onKeyDown({ key: "s", ctrlKey: true, preventDefault() { verhindert = true; } });
    await ruhe();
    expect(verhindert).toBe(true);
    expect(D.schreib).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(3000); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);   // la minuterie de la frappe est annulée
  });

  it("nurLesen : aucun champ éditable, aucun envoi", async () => {
    const b = await rendern(el(demoBericht(), MO, true), R);
    expect(alle(b, (n) => ["textarea", "input", "select", "button"].includes(n.type))).toHaveLength(0);
    expect(text(b)).toContain("Karten geprüft");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib).not.toHaveBeenCalled();
  });

  it("ZeitWahl : liste du raster + saisie libre validée (930 → 09:30 ; 25:00 refusé, rien ne remonte)", async () => {
    const onChange = vi.fn();
    const e = <ZeitWahl id="z" label="Von" wert={null} onChange={onChange} />;
    let b = await rendern(e, R);
    const input = alle(b, (n) => n.type === "input")[0];
    expect(input.props.list).toBe("z-raster");
    const opts = alle(b, (n) => n.type === "option").map((n) => n.props.value);
    expect(opts[0]).toBe("05:00"); expect(opts.at(-1)).toBe("23:00"); expect(opts).toHaveLength(73);
    expect(alle(b, (n) => n.type === "label")[0].props.htmlFor).toBe("z");
    input.props.onBlur({ target: { value: "930" } });
    expect(onChange).toHaveBeenLastCalledWith("09:30");
    input.props.onBlur({ target: { value: "25:00" } }); b = await rendern(e, R, 1);
    expect(onChange).toHaveBeenCalledTimes(1);
    const i2 = alle(b, (n) => n.type === "input")[0];
    expect(i2.props["aria-invalid"]).toBe("true");
    expect(text(finden(b, "id", "z-fehler")[0])).toContain("HH:MM");
    i2.props.onChange({ target: { value: "16:45" } });
    expect(onChange).toHaveBeenLastCalledWith("16:45");
  });

  // ③ SÛRETÉ DE LA SAISIE (relecture TB.2) ------------------------------------------------------------
  // Un navigateur minimal : window et document sont des EventTarget de Node, localStorage une Map.
  const umgebung = ({ online = true, speicherKaputt = false } = {}) => {
    const daten = new Map();
    const ls = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k), daten,
      get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
    const w = new EventTarget();
    Object.defineProperty(w, "localStorage", { get() { if (speicherKaputt) throw new Error("SecurityError"); return ls; } });
    const d = new EventTarget(); d.visibilityState = "visible";
    const nav = { onLine: online };
    vi.stubGlobal("window", w); vi.stubGlobal("document", d); vi.stubGlobal("navigator", nav);
    return { w, d, ls, nav };
  };
  const SCHLUESSEL = "tagesbericht:entwurf:00000000-0000-4000-8000-0000000000aa:" + MO;
  const rest = (b, ziel) => finden(b, "data-anker", "tagesbericht.rest." + ziel);
  const restKnopf = (b, ziel, wort) => alle(rest(b, ziel)[0], (n) => n.type === "button" && text(n).includes(wort))[0];

  describe("③ sûreté 1 · rien de tapé ne se perd en quittant la vue", () => {
    it("démontage : une frappe faite < 1,5 s avant part TOUT DE SUITE, même appel, même version", async () => {
      umgebung();
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      tippen(feld(b, T2, "erledigt"), "Kurz vor dem Wechsel"); await rendern(e, R, 1);
      vi.advanceTimersByTime(400);
      expect(D.schreib).not.toHaveBeenCalled();
      demontieren(); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      expect(D.schreib.mock.calls[0][0]).toMatchObject({ datum: MO, version: 3 });
      expect(D.schreib.mock.calls[0][0].tag.eintraege.find((x) => x.thema_id === T2).erledigt).toBe("Kurz vor dem Wechsel");
      vi.advanceTimersByTime(3000); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);                       // la minuterie est annulée, pas de second envoi
    });

    it("visibilitychange → hidden : la frappe en attente part tout de suite (une seule fois)", async () => {
      const { d } = umgebung();
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      tippen(feld(b, T3, "geplant"), "Morgen weiter"); await rendern(e, R, 1);
      d.dispatchEvent(new Event("visibilitychange"));                    // encore visible : rien
      expect(D.schreib).not.toHaveBeenCalled();
      d.visibilityState = "hidden"; d.dispatchEvent(new Event("visibilitychange")); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      expect(D.schreib.mock.calls[0][0].version).toBe(3);
      vi.advanceTimersByTime(3000); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
    });

    it("pagehide : la frappe en attente part tout de suite ; sans frappe en attente, rien", async () => {
      const { w } = umgebung();
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      w.dispatchEvent(new Event("pagehide")); await ruhe();
      expect(D.schreib).not.toHaveBeenCalled();
      tippen(feld(b, T1, "zielbezug"), "Ziel A"); await rendern(e, R, 1);
      w.dispatchEvent(new Event("pagehide")); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
    });
  });

  describe("③ sûreté 2 · après un 40001, « Neu laden » ne jette rien", () => {
    it("la saisie reste proposée sous chaque champ touché (« Deine nicht gespeicherte Eingabe » + Übernehmen), jamais appliquée seule", async () => {
      umgebung();
      D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
      let bericht = demoBericht();
      let b = await rendern(el(bericht, MO), R);
      tippen(feld(b, T2, "erledigt"), "Meine Fassung");
      zeit(b, "von").props.onBlur({ target: { value: "07:30" } });
      zeit(b, "bis").props.onBlur({ target: { value: "15:00" } });
      await rendern(el(bericht, MO), R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      b = await rendern(el(bericht, MO), R, 1);
      knopf(b, "Neu laden").props.onClick();
      bericht = demoBericht([{ ...demoBericht().tage[0], version: 5, eintraege: [{ thema_id: T2, erledigt: "Fassung des anderen Geräts", geplant: null, zielbezug: null }] }]);
      b = await rendern(el(bericht, MO), R, 2);
      // le serveur fait foi dans les champs…
      expect(feld(b, T2, "erledigt").props.value).toBe("Fassung des anderen Geräts");
      expect(zeit(b, "von").props.value).toBe("");
      // …et ce qui avait été tapé est proposé sous son champ
      expect(rest(b, T2 + ":erledigt")).toHaveLength(1);
      expect(text(rest(b, T2 + ":erledigt")[0])).toContain("Deine nicht gespeicherte Eingabe");
      expect(text(rest(b, T2 + ":erledigt")[0])).toContain("Meine Fassung");
      expect(text(rest(b, "zeit")[0])).toContain("07:30–15:00");
      expect(rest(b, T1 + ":erledigt")).toHaveLength(0);                 // un champ non touché n'a rien à proposer
      vi.advanceTimersByTime(5000); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);                         // rien n'est parti de lui-même
      // reprendre d'un geste : le champ prend la saisie, l'envoi part sur la version relue
      D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1));
      restKnopf(b, T2 + ":erledigt", "Übernehmen").props.onClick();
      b = await rendern(el(bericht, MO), R, 1);
      expect(feld(b, T2, "erledigt").props.value).toBe("Meine Fassung");
      expect(rest(b, T2 + ":erledigt")).toHaveLength(0);
      restKnopf(b, "zeit", "Verwerfen").props.onClick();
      b = await rendern(el(bericht, MO), R, 1);
      expect(rest(b, "zeit")).toHaveLength(0);
      expect(zeit(b, "von").props.value).toBe("");
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      expect(D.schreib.mock.calls[0][0]).toMatchObject({ datum: MO, version: 5 });
      expect(D.schreib.mock.calls[0][0].tag.eintraege.find((x) => x.thema_id === T2).erledigt).toBe("Meine Fassung");
    });
  });

  describe("③ sûreté 3 · hors ligne : brouillon local, envoi au retour du réseau", () => {
    it("navigator hors ligne : rien ne part, « Offline — … », brouillon gardé ; online → envoi, brouillon effacé", async () => {
      const { w, ls, nav } = umgebung({ online: false });
      const e = el(demoBericht(), MO);
      let b = await rendern(e, R);
      tippen(feld(b, T2, "erledigt"), "Im Funkloch geschrieben"); await rendern(e, R, 1);
      const roh = JSON.parse(ls.getItem(SCHLUESSEL));
      expect(roh.version).toBe(3);
      expect(roh.entwurf.eintraege[T2].erledigt).toBe("Im Funkloch geschrieben");
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).not.toHaveBeenCalled();
      b = await rendern(e, R, 1);
      expect(text(stand(b))).toBe("Offline — wird gesendet, sobald Verbindung besteht");
      nav.onLine = true; w.dispatchEvent(new Event("online")); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      expect(D.schreib.mock.calls[0][0].version).toBe(3);
      expect(ls.getItem(SCHLUESSEL)).toBeNull();
      b = await rendern(e, R, 1);
      expect(text(stand(b))).toBe("Gespeichert");
    });

    it("chute du réseau à l'envoi ({ ohneNetz }) : même état Offline, renvoi à online", async () => {
      const { w } = umgebung();
      D.schreib = vi.fn(async () => ({ fehler: "Keine Verbindung", code: null, ohneNetz: true }));
      const e = el(demoBericht(), MO);
      let b = await rendern(e, R);
      tippen(feld(b, T1, "geplant"), "Später"); await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      b = await rendern(e, R, 1);
      expect(text(stand(b))).toBe("Offline — wird gesendet, sobald Verbindung besteht");
      D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1));
      w.dispatchEvent(new Event("online")); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
    });

    it("brouillon de la MÊME version (onglet fermé hors ligne) : repris au montage, puis envoyé", async () => {
      const { ls } = umgebung();
      const ent = { status: "buero", von: null, bis: null, eintraege: { [T1]: { erledigt: "Karten geprüft", geplant: "Offline notiert", zielbezug: "" } } };
      ls.setItem(SCHLUESSEL, JSON.stringify({ version: 3, entwurf: ent, beruehrt: [T1 + ":geplant"], am: HEUTE.getTime() }));
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      expect(feld(b, T1, "geplant").props.value).toBe("Offline notiert");
      expect(text(stand(b))).toBe("Nicht gespeichert");
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      expect(D.schreib.mock.calls[0][0].version).toBe(3);
      expect(ls.getItem(SCHLUESSEL)).toBeNull();
    });

    it("brouillon PLUS VIEUX que la version serveur : montré sous le champ, jamais appliqué ni envoyé seul", async () => {
      const { ls } = umgebung();
      const ent = { status: "buero", von: null, bis: null, eintraege: { [T1]: { erledigt: "Alte Fassung vom Handy", geplant: "", zielbezug: "" } } };
      ls.setItem(SCHLUESSEL, JSON.stringify({ version: 2, entwurf: ent, beruehrt: [T1 + ":erledigt"], am: HEUTE.getTime() }));
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      expect(feld(b, T1, "erledigt").props.value).toBe("Karten geprüft");
      expect(text(rest(b, T1 + ":erledigt")[0])).toContain("Alte Fassung vom Handy");
      expect(text(stand(b))).toBe("Gespeichert");
      vi.advanceTimersByTime(5000); await ruhe();
      expect(D.schreib).not.toHaveBeenCalled();
    });

    it("localStorage inaccessible (navigation privée) : la saisie et l'envoi marchent quand même", async () => {
      umgebung({ speicherKaputt: true });
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      tippen(feld(b, T2, "geplant"), "Trotzdem"); await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
    });

    it("nurLesen (la GF) : aucun brouillon lu ni écrit", async () => {
      const { ls } = umgebung();
      ls.setItem(SCHLUESSEL, JSON.stringify({ version: 2, entwurf: { status: "", von: null, bis: null, eintraege: { [T1]: { erledigt: "Fremder Entwurf", geplant: "", zielbezug: "" } } }, beruehrt: [T1 + ":erledigt"], am: HEUTE.getTime() }));
      const b = await rendern(el(demoBericht(), MO, true), R);
      expect(text(b)).not.toContain("Fremder Entwurf");
      expect(finden(b, "data-anker", (v) => String(v).startsWith("tagesbericht.rest"))).toHaveLength(0);
    });
  });

  // ④ BANC VISUEL TB.2 ------------------------------------------------------------------------------------
  describe("④ B1 · jamais une entrée vide jamais écrite (fonction archivée → 42501)", () => {
    // le double rend, comme le serveur, les entrées qui ont un contenu, plus celles qui existaient déjà
    const echo = (vorher) => vi.fn(async ({ datum, version, tag }) => {
      const da = new Set(vorher);
      const eintraege = tag.eintraege.filter((x) => da.has(x.thema_id) || x.erledigt || x.geplant || x.zielbezug);
      eintraege.forEach((x) => da.add(x.thema_id)); vorher.splice(0, vorher.length, ...da);
      return gespeichert(datum, (version || 0) + 1, { eintraege });
    });
    it("n'envoie que les entrées qui ont un contenu, ou qui en avaient un au serveur (pour pouvoir les vider)", async () => {
      D.schreib = echo([T1]);
      const e = el(demoBericht(), MO);
      let b = await rendern(e, R);
      tippen(feld(b, T2, "erledigt"), "Neu"); b = await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib.mock.calls[0][0].tag.eintraege.map((x) => x.thema_id)).toEqual([T1, T2]);   // T3, T4 vides : jamais envoyées
      // vider T1 (au serveur) et T2 (écrite au tour d'avant) : elles partent, en null, pour être vidées
      tippen(feld(b, T1, "erledigt"), ""); tippen(feld(b, T2, "erledigt"), "  "); await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib.mock.calls[1][0].tag.eintraege).toEqual([
        { thema_id: T1, erledigt: null, geplant: null, zielbezug: null },
        { thema_id: T2, erledigt: null, geplant: null, zielbezug: null },
      ]);
    });
    it("jour neuf : seule la tâche écrite part ; un champ tapé puis vidé avant l'envoi ne part pas", async () => {
      D.schreib = echo([]);
      const e = el(demoBericht(), DI);
      let b = await rendern(e, R);
      tippen(feld(b, T1, "erledigt"), "x"); tippen(feld(b, T1, "erledigt"), ""); tippen(feld(b, T3, "geplant"), "Postfach");
      await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib.mock.calls[0][0].tag.eintraege).toEqual([{ thema_id: T3, erledigt: null, geplant: "Postfach", zielbezug: null }]);
    });
  });

  describe("④ B2 · conflit et relecture automatique", () => {
    const anderes = (version, erledigt) => demoBericht([{ ...demoBericht().tage[0], version, eintraege: [{ thema_id: T2, erledigt, geplant: null, zielbezug: null }] }]);
    it("(a) après un 40001, la relecture AUTOMATIQUE de hooks.js n'efface jamais le texte tapé : il reste proposé", async () => {
      umgebung();
      D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
      let bericht = demoBericht();
      let b = await rendern(el(bericht, MO), R);
      tippen(feld(b, T2, "erledigt"), "Mein Text"); await rendern(el(bericht, MO), R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      b = await rendern(el(bericht, MO), R, 1);
      tippen(feld(b, T2, "erledigt"), "Mein Text, nach dem Konflikt weiter"); await rendern(el(bericht, MO), R, 1);
      bericht = anderes(5, "Fremder Text");                                // hooks.js relit seul (onError 40001), sans clic
      b = await rendern(el(bericht, MO), R, 2);
      const imFeld = feld(b, T2, "erledigt").props.value;
      const vorgeschlagen = rest(b, T2 + ":erledigt").map((n) => text(n)).join(" ");
      expect(imFeld === "Mein Text, nach dem Konflikt weiter" || vorgeschlagen.includes("Mein Text, nach dem Konflikt weiter")).toBe(true);
      expect(text(b)).not.toContain("Ein anderes Gerät war schneller");
      expect(knopf(b, "Speichern").props.disabled).toBe(false);
    });

    it("(b) l'autre version relue PENDANT la frappe : après le 40001, l'éditeur ne reste pas coincé en conflit", async () => {
      umgebung();
      let bericht = demoBericht();
      let b = await rendern(el(bericht, MO), R);
      tippen(feld(b, T2, "erledigt"), "Mein Text"); await rendern(el(bericht, MO), R, 1);
      bericht = anderes(5, "Fremder Text");                                // relu pendant la frappe (focus, autre écran…)
      b = await rendern(el(bericht, MO), R, 2);
      expect(feld(b, T2, "erledigt").props.value).toBe("Mein Text");       // la frappe reste
      D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib.mock.calls[0][0].version).toBe(3);
      // la relecture de hooks.js rend la MÊME version 5, déjà connue : rien ne change dans les props
      b = await rendern(el(bericht, MO), R, 2);
      expect(text(b)).not.toContain("Ein anderes Gerät war schneller");
      expect(feld(b, T2, "erledigt").props.value).toBe("Fremder Text");
      expect(text(rest(b, T2 + ":erledigt")[0])).toContain("Mein Text");
      D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1));
      restKnopf(b, T2 + ":erledigt", "Übernehmen").props.onClick(); await rendern(el(bericht, MO), R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib.mock.calls[0][0].version).toBe(5);
    });

    it("(b) « Neu laden » relit (tagesberichtNeuLaden) et sort du conflit, même si la relecture ne change pas la version", async () => {
      umgebung();
      D.neuLaden = vi.fn(async () => {});
      D.schreib = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
      const bericht = demoBericht();
      const e = <TagEditor bericht={bericht} datum={MO} onGespeichert={onGespeichert} />;
      let b = await rendern(e, R);
      tippen(feld(b, T2, "erledigt"), "Mein Text"); await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      b = await rendern(e, R, 1);
      knopf(b, "Neu laden").props.onClick();
      expect(D.neuLaden).toHaveBeenCalledTimes(1);
      await ruhe(); vi.advanceTimersByTime(10); await ruhe();
      b = await rendern(e, R, 2);
      expect(text(b)).not.toContain("Ein anderes Gerät war schneller");
      expect(knopf(b, "Speichern").props.disabled).toBe(false);
      const imFeld = feld(b, T2, "erledigt").props.value;
      expect(imFeld === "Mein Text" || text(rest(b, T2 + ":erledigt")[0] || "").includes("Mein Text")).toBe(true);
    });
  });

  // ⑤ N2 de TB.2 (DSGVO) : les brouillons ne traînent pas sur un poste partagé ----------------------------
  describe("⑤ N2 · brouillons locaux : gardés à l'expiration, autre profil, 14 jours", () => {
    const ANDERE = "tagesbericht:entwurf:00000000-0000-4000-8000-0000000000bb:" + MO;
    const ent = (text) => ({ status: "buero", von: null, bis: null, eintraege: { [T1]: { erledigt: text, geplant: "", zielbezug: "" } } });

    it("N2 ① une session expirée (SIGNED_OUT subi) GARDE le brouillon tapé hors ligne ; la même personne le retrouve", async () => {
      const { ls } = umgebung({ online: false });
      ls.setItem("josan:andere-einstellung", "bleibt");
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      tippen(feld(b, T2, "erledigt"), "Vertraulich, offline"); await rendern(e, R, 1);
      await ruhe();
      expect(ls.getItem(SCHLUESSEL)).not.toBeNull();
      expect(D.auth.length).toBeGreaterThan(0);
      D.auth.at(-1)("SIGNED_OUT", null);
      expect(JSON.parse(ls.getItem(SCHLUESSEL)).entwurf.eintraege[T2].erledigt).toBe("Vertraulich, offline");
      D.auth.at(-1)("SIGNED_IN", { user: { id: "00000000-0000-4000-8000-0000000000aa" } });
      expect(JSON.parse(ls.getItem(SCHLUESSEL)).entwurf.eintraege[T2].erledigt).toBe("Vertraulich, offline");
      expect(ls.getItem("josan:andere-einstellung")).toBe("bleibt");
    });

    it("N2 ① bis après l'expiration, un AUTRE compte connecté : le brouillon de la personne partie est effacé, rien d'autre", async () => {
      const { ls } = umgebung({ online: false });
      ls.setItem("josan:andere-einstellung", "bleibt");
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      tippen(feld(b, T2, "erledigt"), "Vertraulich, offline"); await rendern(e, R, 1);
      await ruhe();
      D.auth.at(-1)("SIGNED_OUT", null);
      expect(ls.getItem(SCHLUESSEL)).not.toBeNull();
      D.auth.at(-1)("SIGNED_IN", { user: { id: "00000000-0000-4000-8000-0000000000bb" } });
      expect(ls.getItem(SCHLUESSEL)).toBeNull();
      expect(ls.getItem("josan:andere-einstellung")).toBe("bleibt");
    });

    it("N2 ② un brouillon d'un AUTRE profil n'est jamais lu et est effacé au montage", async () => {
      const { ls } = umgebung();
      ls.setItem(ANDERE, JSON.stringify({ version: 3, entwurf: ent("Entwurf einer anderen Person"), beruehrt: [T1 + ":erledigt"], am: HEUTE.getTime() }));
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      expect(text(b)).not.toContain("Entwurf einer anderen Person");
      expect(feld(b, T1, "erledigt").props.value).toBe("Karten geprüft");
      expect(ls.getItem(ANDERE)).toBeNull();
    });

    it("N2 ③ un brouillon de plus de 14 jours n'est pas repris (ni proposé) et est effacé au montage", async () => {
      const { ls } = umgebung();
      const alt = HEUTE.getTime() - 15 * 24 * 60 * 60 * 1000;
      ls.setItem(SCHLUESSEL, JSON.stringify({ version: 3, entwurf: ent("Zu alt"), beruehrt: [T1 + ":erledigt"], am: alt }));
      ls.setItem("tagesbericht:entwurf:00000000-0000-4000-8000-0000000000aa:2026-11-01", JSON.stringify({ version: 1, entwurf: ent("Auch zu alt"), beruehrt: [], am: alt }));
      const e = el(demoBericht(), MO);
      const b = await rendern(e, R);
      expect(feld(b, T1, "erledigt").props.value).toBe("Karten geprüft");
      expect(text(b)).not.toContain("Zu alt");
      expect(text(stand(b))).toBe("Gespeichert");
      expect(ls.getItem(SCHLUESSEL)).toBeNull();
      expect(ls.daten.size).toBe(0);                                         // le balayage prend aussi les autres jours périmés
      vi.advanceTimersByTime(5000); await ruhe();
      expect(D.schreib).not.toHaveBeenCalled();
    });
  });

  // ⑥ A+2 ------------------------------------------------------------------------------------------------------
  describe("⑥ A+2 · Schwärzen (leitung, lecture) et brouillons sans profil", () => {
    const lesen = (b, datum, onSchwaerzen) => <TagEditor bericht={b} datum={datum} nurLesen onSchwaerzen={onSchwaerzen} />;
    const schwaerzKnopf = (b, feld) => finden(b, "data-anker", "tagesbericht.schwaerzen." + feld)[0];

    it("Schwärzen demande confirmation ; Abbrechen = aucun appel", async () => {
      D.frage = vi.fn(async () => false);
      const on = vi.fn();
      const e = lesen(demoBericht(), MO, on);
      const b = await rendern(e, R);
      schwaerzKnopf(b, "erledigt").props.onClick(); await ruhe();
      expect(D.frage).toHaveBeenCalledTimes(1);
      expect(D.frage.mock.calls[0][0]).toMatchObject({
        titel: "Diesen Text endgültig schwärzen?",
        text: "Er wird gelöscht und kann nicht wiederhergestellt werden. Die Person sieht unter „Meine Daten“, dass die Geschäftsführung geschwärzt hat.",
        okLabel: "Schwärzen", abbrechenLabel: "Abbrechen",
      });
      expect(on).not.toHaveBeenCalled();
    });

    it("confirmé : appel avec la date, la tâche, le champ et la version LUE ; le champ se lit « — geschwärzt — »", async () => {
      D.frage = vi.fn(async () => true);
      const on = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1, { eintraege: [{ thema_id: T1, erledigt: null, geplant: null, zielbezug: null }] }));
      const e = lesen(demoBericht(), MO, on);
      let b = await rendern(e, R);
      schwaerzKnopf(b, "erledigt").props.onClick(); await ruhe();
      expect(on).toHaveBeenCalledWith({ datum: MO, thema_id: T1, feld: "erledigt", version: 3 });
      b = await rendern(e, R, 1);
      const weg = finden(b, "className", "tb-geschwaerzt");
      expect(weg).toHaveLength(1);
      expect(text(weg[0])).toBe("— geschwärzt —");
      expect(text(b)).not.toContain("Karten geprüft");
      expect(schwaerzKnopf(b, "erledigt")).toBeUndefined();
      expect(D.schreib).not.toHaveBeenCalled();
    });

    it("refus · le serveur refuse (40001, 42501) : son message tel quel, le texte reste", async () => {
      D.frage = vi.fn(async () => true);
      for (const r of [{ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }, { fehler: "Keine Berechtigung — nur den eigenen Tagesbericht", code: "42501" }]) {
        zuruecksetzen();
        const e = lesen(demoBericht(), MO, vi.fn(async () => r));
        let b = await rendern(e, R);
        schwaerzKnopf(b, "erledigt").props.onClick(); await ruhe();
        b = await rendern(e, R, 1);
        expect(text(finden(b, "data-anker", "tagesbericht.schwaerzen.fehler")[0])).toBe(r.fehler);
        expect(text(b)).toContain("Karten geprüft");
        expect(finden(b, "className", "tb-geschwaerzt")).toHaveLength(0);
      }
    });

    it("pas de profil → pas de brouillon, localStorage identique (plus de repli « ich »)", async () => {
      const { ls } = umgebung({ online: false });
      ls.setItem("tagesbericht:ansicht", "tag");
      const vorher = JSON.stringify([...ls.daten.entries()]);
      const ohne = { ...demoBericht() }; delete ohne.profil_id;
      const e = el(ohne, MO);
      let b = await rendern(e, R);
      tippen(feld(b, T2, "erledigt"), "Ohne Profil getippt"); await rendern(e, R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(JSON.stringify([...ls.daten.entries()])).toBe(vorher);
      expect([...ls.daten.keys()].some((k) => k.includes(":ich:"))).toBe(false);
      // TÉMOIN : avec un profil, le même geste écrit bien un brouillon
      zuruecksetzen();
      const e2 = el(demoBericht(), MO);
      b = await rendern(e2, R);
      tippen(feld(b, T2, "erledigt"), "Mit Profil getippt"); await rendern(e2, R, 1);
      expect(ls.getItem(SCHLUESSEL)).not.toBeNull();
    });
  });

  // C1 (clé tagesbericht:vorrat, Wochenvorrat) — « In Geplant übernehmen » : une ligne ajoutée, comme une frappe.
  it("C1 · geplantZusatz : la ligne s'AJOUTE au Geplant de la tâche, Erledigt intouché, part par l'envoi normal (version lue), une seule fois", async () => {
    const onZ = vi.fn();
    const b0 = demoBericht();
    b0.tage[0].eintraege[0].geplant = "Alt geplant";
    const g = { datum: MO, thema_id: T1, zeile: "LN fehlt · 3 · KW 48", id: "ln_fehlt:gesamt", n: 1 };
    const e = <TagEditor bericht={b0} datum={MO} onGespeichert={onGespeichert} onNeuLaden={onNeuLaden} geplantZusatz={g} onZusatzUebernommen={onZ} />;
    let b = await rendern(e, R);
    expect(feld(b, T1, "geplant").props.value).toBe("Alt geplant\nLN fehlt · 3 · KW 48");
    expect(feld(b, T1, "erledigt").props.value).toBe("Karten geprüft");
    expect(onZ).toHaveBeenCalledTimes(1);
    expect(D.schreib, "rien ne part avant la pause").not.toHaveBeenCalled();
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0]).toMatchObject({ datum: MO, version: 3 });
    expect(D.schreib.mock.calls[0][0].tag.eintraege.find((x) => x.thema_id === T1))
      .toEqual({ thema_id: T1, erledigt: "Karten geprüft", geplant: "Alt geplant\nLN fehlt · 3 · KW 48", zielbezug: null });
    b = await rendern(e, R, 2);
    expect(feld(b, T1, "geplant").props.value, "une seule fois par geste").toBe("Alt geplant\nLN fehlt · 3 · KW 48");
    expect(onZ).toHaveBeenCalledTimes(1);
  });

  it("C1 · refus · geplantZusatz en lecture, pour un jour futur, une tâche hors du jour ou un autre jour : rien n'est touché ni envoyé", async () => {
    const faelle = [
      [MO, { datum: MO, thema_id: T1, zeile: "X", id: "a", n: 1 }, true],     // lecture
      [MI, { datum: MI, thema_id: T1, zeile: "X", id: "b", n: 1 }, false],    // futur : absence à l'avance seulement
      [DI, { datum: DI, thema_id: T4, zeile: "X", id: "c", n: 1 }, false],    // verwaltung : pas de vertretung le mardi
      [DI, { datum: MO, thema_id: T1, zeile: "X", id: "d", n: 1 }, false],    // un autre jour que celui affiché
    ];
    for (const [datum, g, nurLesen] of faelle) {
      zuruecksetzen();
      const onZ = vi.fn();
      const e = <TagEditor bericht={demoBericht()} datum={datum} nurLesen={nurLesen} onGespeichert={onGespeichert} onNeuLaden={onNeuLaden} geplantZusatz={g} onZusatzUebernommen={onZ} />;
      const b = await rendern(e, R);
      vi.advanceTimersByTime(2000); await ruhe();
      expect(onZ, g.id).not.toHaveBeenCalled();
      expect(D.schreib, g.id).not.toHaveBeenCalled();
      expect(JSON.stringify(alle(b, (n) => n.type === "textarea").map((n) => n.props.value)), g.id).not.toContain("\"X\"");
    }
  });

});
