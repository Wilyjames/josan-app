// ============================================================
//  M2.reste-non-fait · 12.11.2026 — WORTLAUT 460 : la porte unique des
//  permissions de l'appareil (trois états, jamais un inconnu pris pour un
//  refus, motif dit, chemin pour changer, rien demandé au démarrage).
//  Rouge avant (porte absente), vert après. Appareil SIMULÉ, aucun navigateur.
//  Interrupteur AUS read_from["geraet:berechtigungen"].
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

const mod = () => import("../../modules/geraet/berechtigungen.js");
const geraet = (state, extra = {}) => ({ permissions: { query: vi.fn(async () => ({ state })) },
  mediaDevices: { getUserMedia: vi.fn() }, geolocation: { getCurrentPosition: vi.fn() }, ...extra });

describe("460 · la porte des permissions", () => {
  it("① trois états lus SANS rien demander (granted / denied / prompt)", async () => {
    const { zustandLesen, ZUSTAND } = await mod();
    for (const [s, z] of [["granted", ZUSTAND.ERTEILT], ["denied", ZUSTAND.VERWEIGERT], ["prompt", ZUSTAND.NICHT_GEFRAGT]]) {
      const nav = geraet(s);
      expect(await zustandLesen("kamera", { nav })).toBe(z);
      expect(nav.mediaDevices.getUserMedia).not.toHaveBeenCalled();
    }
  });
  it("② un inconnu n'est JAMAIS un refus (API absente, nom inconnu du navigateur)", async () => {
    const { zustandLesen, ZUSTAND } = await mod();
    expect(await zustandLesen("mikrofon", { nav: { mediaDevices: { getUserMedia() {} } } })).toBe(ZUSTAND.UNBEKANNT);
    const nav = geraet("granted"); nav.permissions.query = async () => { throw new TypeError("camera is not a valid PermissionName"); };
    expect(await zustandLesen("kamera", { nav })).toBe(ZUSTAND.UNBEKANNT);
    expect(await zustandLesen("standort", { nav: {} })).toBe(ZUSTAND.NICHT_MOEGLICH);
  });
  it("③ Mitteilungen : Notification.permission default/denied/granted", async () => {
    const { zustandLesen, ZUSTAND } = await mod();
    expect(await zustandLesen("mitteilungen", { NotificationApi: { permission: "default" } })).toBe(ZUSTAND.NICHT_GEFRAGT);
    expect(await zustandLesen("mitteilungen", { NotificationApi: { permission: "denied" } })).toBe(ZUSTAND.VERWEIGERT);
    expect(await zustandLesen("mitteilungen", { NotificationApi: null })).toBe(ZUSTAND.NICHT_MOEGLICH);
  });
  it("④ demander : le flux est fermé tout de suite ; NotAllowedError = refus ; autre erreur = inconnu", async () => {
    const { anfragen, ZUSTAND } = await mod();
    const stop = vi.fn();
    const nav = geraet("prompt"); nav.mediaDevices.getUserMedia = vi.fn(async () => ({ getTracks: () => [{ stop }] }));
    expect(await anfragen("kamera", { nav })).toBe(ZUSTAND.ERTEILT);
    expect(stop).toHaveBeenCalled();
    nav.mediaDevices.getUserMedia = vi.fn(async () => { const e = new Error("x"); e.name = "NotAllowedError"; throw e; });
    expect(await anfragen("mikrofon", { nav })).toBe(ZUSTAND.VERWEIGERT);
    nav.mediaDevices.getUserMedia = vi.fn(async () => { const e = new Error("x"); e.name = "NotReadableError"; throw e; });
    expect(await anfragen("mikrofon", { nav })).toBe(ZUSTAND.UNBEKANNT);
  });
  it("⑤ le motif d'une fonction éteinte et le chemin pour changer (navigateur et application installée)", async () => {
    const { abgeschaltetGrund, wegZumAendern, ZUSTAND } = await mod();
    expect(abgeschaltetGrund("kamera", ZUSTAND.VERWEIGERT)).toMatch(/^Kamera ist für diese App abgelehnt .* Ändern: /);
    expect(abgeschaltetGrund("kamera", ZUSTAND.UNBEKANNT)).toBeNull();
    expect(wegZumAendern({ ua: "Android", installiert: true })).toMatch(/App-Info › Berechtigungen/);
    expect(wegZumAendern({ ua: "iPhone", installiert: false })).toMatch(/Safari/);
    expect(wegZumAendern({ ua: "Windows", installiert: false })).toMatch(/Adressleiste/);
  });
  it("⑥ l'écran ne demande rien au montage (seulement sur « Jetzt fragen ») ; AUS par défaut", async () => {
    const src = readFileSync(new URL("../../modules/geraet/GeraeteBerechtigungen.jsx", import.meta.url), "utf8");
    const effekt = src.slice(src.indexOf("useEffect("), src.indexOf("}, []);"));
    expect(effekt).toMatch(/zustandLesen/);
    expect(effekt).not.toMatch(/anfragen\(/);
    expect(src).toMatch(/onClick=\{\(\) => erlauben\(b\.id\)\}/);
    const { geraetBerechtigungenAn } = await mod();
    expect(geraetBerechtigungenAn({})).toBe(false);
    expect(geraetBerechtigungenAn({ "geraet:berechtigungen": "an" })).toBe(true);
    const K = await import("../../modules/geraet/GeraeteBerechtigungen.jsx");
    expect(K.default({ an: false })).toBeNull();
    // Le montage dans les comptes (App.jsx, deux <PushOptIn/>) est une FAUTE remise à A.chef-uniques avec son patch : PushOptIn.jsx garde son return figé (banc rappels-push/push-aufs-handy ⑥).
  });
});
