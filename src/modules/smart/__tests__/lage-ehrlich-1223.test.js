// C4 23.12 — serveur coupé : une liste vide n'est pas un zéro, un vrai zéro reste un zéro.
import { afterEach, describe, expect, it } from "vitest";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { wocheUngelesenMelden, wochenGelesen, _planUngelesenVergessen } from "../../../lib/planUngelesen.js";
import { heutePlanUngelesen, lageEhrlich, erledigenEhrlich } from "../lageEhrlich.js";
import { quellenEhrlich } from "../../zwillingRegler/etape6/quellenEhrlich1223.js";
import { vorausblickRechnen } from "../../zwillingRegler/etape6/components/Vorausblick.jsx";
import { bedarfsprognose } from "../../../lib/bedarfsprognose.js";
import { ablaufVorschau } from "../../../lib/vorschauAblauf.js";

const faellt = (k) => leseFehlerMelden(k, new Error("Störung (Bank)"));
const LEER = { gelesen: true, kompass: { gelesen: true, aufgaben: [], stumm: [] }, fristKetten: [], ketten: { gelesen: true, laeuft: 0, wartetAufDich: [], wartetAufAndere: 0 } };
afterEach(() => { _leseFehlerVergessen(); _planUngelesenVergessen(); });

describe("Lage, serveur coupé", () => {
  it("tout est lu : le même objet, les vrais zéros restent", () => {
    expect(lageEhrlich(LEER)).toBe(LEER); const z = [{ id: "antr", zahl: 0 }]; expect(erledigenEhrlich(z)).toBe(z); expect(heutePlanUngelesen({ plan: false })).toBe(false);
  });
  it("une lecture tombée : la file vide et les Fristen vides ne sont plus zéro ; les Ketten, lues, gardent leur 0", () => {
    faellt("state:antraege"); const l = lageEhrlich(LEER);
    expect(l.kompass.gelesen).toBe(false); expect(l.gelesen).toBe(false); expect(l.fristKetten).toBe(null); expect(l.ketten).toBe(LEER.ketten); expect(LEER.kompass.gelesen).toBe(true);
  });
  it("les Ketten tombées : « nicht gelesen » ; un nombre lu avant reste", () => {
    faellt("state:ketten"); expect(lageEhrlich(LEER).ketten).toMatchObject({ gelesen: false, laeuft: null });
    const voll = { ...LEER, ketten: { ...LEER.ketten, laeuft: 8 }, kompass: { gelesen: true, aufgaben: [{ id: 1 }] }, fristKetten: [{ id: 2 }] }, l = lageEhrlich(voll);
    expect(l.ketten.laeuft).toBe(8); expect(l.kompass.gelesen).toBe(true); expect(l.fristKetten).toHaveLength(1);
  });
  it("« Jetzt erledigen » : seule la porte dont la source est tombée s'en va", () => {
    faellt("state:antraege"); const z = [{ id: "antr", zahl: 0 }, { id: "msgs", zahl: 0 }, { id: "ln", zahl: 4 }];
    expect(erledigenEhrlich(z).map((x) => x.id)).toEqual(["msgs", "ln"]); expect(erledigenEhrlich([{ id: "antr", zahl: 3 }])).toHaveLength(1);
  });
  it("les Dimensionen : zéro devient « nicht gelesen », un nombre reste", () => {
    faellt("state:projekte"); const l = lageEhrlich({ ...LEER, dimensionen: [{ id: "a", zahl: 0 }, { id: "b", zahl: 2 }] });
    expect(l.dimensionen[0].zahl).toBe(null); expect(l.dimensionen[0].grund).toBeTruthy(); expect(l.dimensionen[1].zahl).toBe(2);
  });
  it("« Heute im Einsatz » : la semaine d'aujourd'hui pas lue n'est pas « kein Plan angelegt »", () => {
    faellt("plan:index"); expect(heutePlanUngelesen({ plan: false })).toBe(true); expect(heutePlanUngelesen({ plan: true })).toBe(false); expect(heutePlanUngelesen(null)).toBe(false);
  });
});

describe("Vorausblick, serveur coupé", () => {
  const q = { weeks: [], sd: { mitarbeiter: [{ id: "m1", name: "Probe" }] }, antraege: [], qualis: [], verf: {}, vw: { maDokumente: [], dokumentTypen: [], schulungen: [] } };
  const rechne = (x) => vorausblickRechnen(quellenEhrlich(x), { prognose: bedarfsprognose, vorschau: ablaufVorschau });
  it("tout est lu : les mêmes sources, à l'objet près", () => { expect(quellenEhrlich(q)).toBe(q); });
  it("le plan tombé : ni « Kein Bedarf » ni « Kein Nachweis läuft ab »", () => {
    faellt("plan:index"); const r = rechne(q); expect(r.abdeckung.stand).toBe("nicht_gemessen"); expect(r.ablauf.stand).toBe("nicht_gemessen"); expect(quellenEhrlich(q).antraege).toBe(q.antraege);
  });
  it("les Anträge ou les Stammdaten tombés : null, le reste passe", () => {
    faellt("state:antraege"); expect(quellenEhrlich(q)).toMatchObject({ antraege: null, weeks: [], qualis: [] });
    faellt("app:stammdaten"); expect(quellenEhrlich({ ...q, sd: { mitarbeiter: [] } }).sd).toBe(null); expect(quellenEhrlich(q).sd).toBe(q.sd);
  });
  it("une seule semaine de l'horizon tombée suffit ; une semaine passée, non", () => {
    const z = (n) => String(n).padStart(2, "0"), tag = (n) => { const mo = new Date(Date.now() + n * 864e5); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7)); const so = new Date(mo); so.setDate(so.getDate() + 6); return `${z(mo.getDate())}.${z(mo.getMonth() + 1)}-${z(so.getDate())}.${z(so.getMonth() + 1)}.${z(so.getFullYear() % 100)}`; };
    wocheUngelesenMelden(tag(7)); expect(wochenGelesen([{ tag: "x" }])).toBe(null);
    _planUngelesenVergessen(); wocheUngelesenMelden(tag(-21)); const w = [{ tag: "x" }]; expect(wochenGelesen(w)).toBe(w);
  });
});
