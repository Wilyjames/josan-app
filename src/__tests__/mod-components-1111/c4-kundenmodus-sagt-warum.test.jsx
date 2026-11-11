// ============================================================
//  MOD-COMPONENTS 4 (11.11.2026) — DER KUNDENMODUS SCHWEIGT NICHT.
//  ① « Entsperren » ohne Netz. Beide Wirte laden die Passwort-Tür bei Bedarf
//    (`await import("../lib/kundenmodus-gastgeber.js")`, MaDokument.jsx,
//    App.jsx) : ohne Netz und ohne den Chunk im Cache VERWIRFT dieser Aufruf.
//    `pruefen` hatte try/finally ohne catch — das Passwortfeld leerte sich,
//    kein Wort erschien, die Ablehnung blieb unbehandelt. Jetzt steht der Satz
//    « Ohne Netz lässt sich das Passwort nicht prüfen … » da.
//  ② « Senden » ohne Namen. Im Schritt « Korrektur anfordern » blieb der Knopf
//    offen und versprach « An den Leistungsnachweis-Manager senden. », obwohl
//    `anfrage` ohne Namen still zurückkehrt : ein Knopf ohne Wirkung. Jetzt ist
//    er zu und nennt den Grund — wie « Unterschrift bestätigen » daneben.
// ============================================================
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { hakenLauf, finde } from "./hakenLauf.js";

const lauf = { jetzt: null };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect") };
});
beforeEach(() => { lauf.jetzt = hakenLauf(); vi.stubGlobal("window", undefined); });
afterEach(() => vi.unstubAllGlobals());

const anker = (b, a) => finde(b, (e) => e.props && e.props["data-anker"] === a);
const texte = (el, aus = []) => {
  if (el == null || typeof el === "boolean") return aus;
  if (typeof el === "string" || typeof el === "number") { aus.push(String(el)); return aus; }
  if (Array.isArray(el)) { for (const c of el) texte(c, aus); return aus; }
  return texte(el.props && el.props.children, aus);
};

it("① Entsperren : die Tür verwirft (kein Netz, Chunk fehlt) → der Satz steht da, nichts bleibt unbehandelt", async () => {
  const { KundenModusAusgang } = await import("../../components/KundenModus.jsx");
  const { ausgangRefus } = await import("../../lib/dokument/kundenmodus.js");
  const props = { gastgeber: "Sakra", gastgeberPruefen: () => Promise.reject(new TypeError("Failed to fetch dynamically imported module")) };
  const r = () => lauf.jetzt.rendern(KundenModusAusgang, props);
  let b = r();
  finde(b, (e) => e.type === "input").props.onChange({ target: { value: "geheim" } });
  b = r();
  const klick = anker(b, "kundenmodus.entsperren").props.onClick();
  await expect(klick, "der Klick verwirft nicht").resolves.toBeUndefined();
  b = r();
  expect(texte(b).join(" ")).toContain(ausgangRefus("gastgeber_ohne_netz").text);
  finde(b, (e) => e.type === "input").props.onChange({ target: { value: "nochmal" } });
  b = r();
  expect(anker(b, "kundenmodus.entsperren").props.disabled, "nach neuer Eingabe ist der Knopf wieder frei (kein hängendes « läuft »)").toBeFalsy();
});

const SITZUNG = { id: "s1", dokumentId: "d1", version: 2 };
const DOKUMENT = { id: "d1", titel: "Leistungsnachweis", version: 2 };
const ZONE = { id: "kunde", label: "Kunde" };

it("② Korrektur anfordern ohne Namen : « Senden » ist zu und sagt warum ; mit Namen geht die Anfrage raus", async () => {
  const { default: KundenModus } = await import("../../components/KundenModus.jsx");
  const onKorrektur = vi.fn(async () => ({ ok: true }));
  const props = { sitzung: SITZUNG, dokument: DOKUMENT, zone: ZONE, onKorrektur };
  const r = () => lauf.jetzt.rendern(KundenModus, props);
  let b = r();
  anker(b, "kundenmodus.korrektur").props.onClick();
  b = r();
  finde(b, (e) => e.type === "textarea").props.onChange({ target: { value: "Die Uhrzeit stimmt nicht." } });
  b = r();
  let senden = anker(b, "kundenmodus.anfrage-senden").props;
  expect(senden.disabled, "ohne Namen kann die Anfrage nicht rausgehen : der Knopf ist zu").toBe(true);
  expect(senden.title).toBe("Zuerst den Namen des Unterzeichners beim Kunden eintragen.");
  await senden.onClick();
  expect(onKorrektur).not.toHaveBeenCalled();

  const nameFeld = finde(anker(b, "kundenmodus.name"), (e) => e.type === "input" || (e.props && typeof e.props.onChange === "function" && "value" in e.props));
  nameFeld.props.onChange({ target: { value: "ERIKA MUSTERFRAU" } });
  b = r();
  senden = anker(b, "kundenmodus.anfrage-senden").props;
  expect(senden.disabled).toBe(false);
  expect(senden.title).toBe("An den Leistungsnachweis-Manager senden.");
  await senden.onClick();
  expect(onKorrektur).toHaveBeenCalledTimes(1);
});
