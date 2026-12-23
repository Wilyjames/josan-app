// S5-LAGE · 23.12.2026 — une lecture pour les cinq listes du compte ; éteinte, les cinq d'hier.
import { describe, it, expect } from "vitest";
import { kontoEinmal, KONTO_EINMAL_RPC } from "../kontoEinmal.js";
import { kontoSpeicher } from "../auftragRepository.js";
import { gedaechtnisSpeicher } from "../gedaechtnisRepository.js";
import { FAVORITEN_KEY } from "../../../lib/assistent/gedaechtnis.js";
import { AUFTRAEGE_KEY } from "../../../lib/assistent/auftraege.js";

const lokal = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); } }; };
function server({ ohneFunktion = false, listen = {} } = {}) {
  const rufe = [], stand = { auftraege: 0, aufschuebe: 0, verlauf: 0, favoriten: 0, wachen: 0 };
  const wert = { auftraege: [], aufschuebe: [], verlauf: [], favoriten: [], wachen: [], ...listen };
  const teil = (a) => ({ wert: wert[a], stand: stand[a] });
  return { rufe, stand, wert, rpc: async (name, args) => {
    rufe.push(name);
    if (name === KONTO_EINMAL_RPC) { if (ohneFunktion) throw Object.assign(new Error("fehlt"), { code: "PGRST202" }); return Object.fromEntries(Object.keys(stand).map((a) => [a, teil(a)])); }
    if (/_lesen$/.test(name)) return teil(args.p_art);
    if (args.p_stand !== stand[args.p_art]) throw Object.assign(new Error("alt"), { code: "PT409" });
    wert[args.p_art] = args.p_wert; stand[args.p_art] += 1; return { stand: stand[args.p_art] };
  } };
}
const beide = (rpc, konto) => { const l = lokal(); const k = kontoSpeicher({ lokal: l, rpc, konto, ruheLesen: () => true }); return { k, g: gedaechtnisSpeicher({ lokal: k, rpc, konto }) }; };
const zahl = (s, re) => s.rufe.filter((n) => re.test(n)).length;

describe("les cinq listes du compte", () => {
  it("AN : UNE lecture à l'ouverture pour les deux magasins, et les listes arrivent", async () => {
    const s = server({ listen: { favoriten: ["Was fehlt?"] } }), konto = async () => "A";
    const { k, g } = beide(kontoEinmal({ rpc: s.rpc, konto, an: () => true }), konto);
    expect(await Promise.all([k.laden(), g.laden()])).toEqual([true, true]);
    expect(s.rufe).toEqual([KONTO_EINMAL_RPC]);
    expect(JSON.parse(g.getItem(FAVORITEN_KEY))).toEqual(["Was fehlt?"]);
  });
  it("AUS : exactement les cinq lectures d'hier", async () => {
    const s = server(), konto = async () => "A";
    const { k, g } = beide(kontoEinmal({ rpc: s.rpc, konto, an: () => false }), konto);
    await Promise.all([k.laden(), g.laden()]);
    expect([zahl(s, /smart_konto_lesen/), zahl(s, /josan_gedaechtnis_lesen/), zahl(s, /josan_konto_lesen/)]).toEqual([2, 3, 0]);
  });
  it("fonction pas encore posée : les cinq lectures d'hier, et on ne la redemande plus", async () => {
    const s = server({ ohneFunktion: true }), konto = async () => "A";
    const { k, g } = beide(kontoEinmal({ rpc: s.rpc, konto, an: () => true }), konto);
    expect(await Promise.all([k.laden(), g.laden()])).toEqual([true, true]);
    await Promise.all([k.laden(), g.laden()]);
    expect(zahl(s, /josan_konto_lesen/)).toBe(1);
    expect(zahl(s, /josan_gedaechtnis_lesen/)).toBe(6);
  });
  it("conflit d'écriture : la relecture est fraîche, l'ordre de l'autre appareil n'est pas perdu", async () => {
    const s = server(), konto = async () => "A";
    const { k } = beide(kontoEinmal({ rpc: s.rpc, konto, an: () => true }), konto);
    await k.laden();
    s.wert.auftraege = [{ id: "x", stand: "offen", zeit: "2026-12-23T08:00:00Z" }]; s.stand.auftraege = 1;   // un autre appareil
    k.setItem(AUFTRAEGE_KEY, JSON.stringify([{ id: "y", stand: "offen", zeit: "2026-12-23T09:00:00Z" }]));
    await k.warten();
    expect(s.wert.auftraege.map((x) => x.id).sort()).toEqual(["x", "y"]);
  });
  it("un autre compte sur le même poste ne reçoit jamais la réponse du premier", async () => {
    let wer = "A"; const s = server(), tuer = kontoEinmal({ rpc: s.rpc, konto: async () => wer, an: () => true });
    await tuer("smart_konto_lesen", { p_art: "auftraege" }); wer = "B";
    await tuer("smart_konto_lesen", { p_art: "aufschuebe" });
    expect(zahl(s, /josan_konto_lesen/)).toBe(2);
  });
  it("une liste éteinte au serveur (null) n'est pas une liste vide : la porte d'hier répond", async () => {
    const rufe = [], rpc = async (n) => { rufe.push(n); if (n === KONTO_EINMAL_RPC) return { auftraege: null }; throw Object.assign(new Error("aus"), { code: "42501" }); };
    await expect(kontoEinmal({ rpc, konto: async () => "A", an: () => true })("smart_konto_lesen", { p_art: "auftraege" })).rejects.toMatchObject({ code: "42501" });
    expect(rufe).toEqual([KONTO_EINMAL_RPC, "smart_konto_lesen"]);
  });
});
