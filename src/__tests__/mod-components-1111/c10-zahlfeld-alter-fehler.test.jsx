// ============================================================
//  MOD-COMPONENTS 10 (11.11.2026) — DER FEHLER VON GESTERN AM WERT VON HEUTE.
//  ZahlFeld sagt nach einer unlesbaren Eingabe beim Verlassen « … — Wert
//  unverändert » und trägt `aria-invalid`. Richtig — für DIESEN Wert. Der
//  Hinweis blieb aber stehen, bis jemand wieder IN DIESES Feld tippte : auch
//  wenn danach ein anderer Datensatz geladen, das Formular geleert oder der
//  Betrag anderswo gespeichert wurde. Ein gültiger Betrag stand dann rot
//  markiert da, mit einem Satz über eine Eingabe, die es nicht mehr gab.
//  Jetzt : kommt ein ANDERER Wert von außen, geht der alte Hinweis.
//  Solange der Wert derselbe bleibt, bleibt der Hinweis (er ist ja wahr).
// ============================================================
import { it, expect, vi, beforeEach } from "vitest";
import { hakenLauf, finde } from "./hakenLauf.js";

const lauf = { jetzt: null };
vi.mock("react", async (orig) => {
  const R = await orig();
  const durch = (n) => (...a) => lauf.jetzt.haken[n](...a);
  return { ...R, useState: durch("useState"), useRef: durch("useRef"), useEffect: durch("useEffect") };
});
beforeEach(() => { lauf.jetzt = hakenLauf(); });

const feld = (b) => finde(b, (e) => e.type === "input").props;
const hinweis = (b) => finde(b, (e) => e.type === "span" && e.props.role === "alert");
const ev = (value) => ({ target: { value, name: "betrag" } });

async function unlesbar(props) {
  const { default: ZahlFeld } = await import("../../components/ZahlFeld.jsx");
  const r = (p) => lauf.jetzt.rendern(ZahlFeld, { onChange: () => {}, ...p });
  let b = r(props);
  feld(b).onFocus(ev(feld(b).value));
  feld(b).onChange(ev("12abc"));
  b = r(props);
  feld(b).onBlur(ev("12abc"));
  b = r(props);
  expect(hinweis(b), "nach der unlesbaren Eingabe steht der Hinweis da").toBeTruthy();
  expect(JSON.stringify(hinweis(b).props.children)).toContain("Wert unverändert");
  expect(feld(b)["aria-invalid"]).toBe("true");
  return { r, b };
}

it("ein anderer Datensatz (anderer Wert) : der alte Hinweis geht, das Feld ist nicht mehr rot", async () => {
  const { r } = await unlesbar({ value: "5" });
  const b = r({ value: "7.5" });
  expect(feld(b).value).toBe("7,5");
  expect(hinweis(b)).toBeNull();
  expect(feld(b)["aria-invalid"]).toBeUndefined();
});

it("das Formular wird geleert : kein Hinweis am leeren Feld", async () => {
  const { r } = await unlesbar({ value: "5" });
  const b = r({ value: "" });
  expect(feld(b).value).toBe("");
  expect(hinweis(b)).toBeNull();
});

it("derselbe Wert, nur neu gezeichnet : der Hinweis bleibt (er ist wahr)", async () => {
  const { r } = await unlesbar({ value: "5" });
  const b = r({ value: "5" });
  expect(feld(b).value).toBe("5");
  expect(hinweis(b)).toBeTruthy();
});

it("während getippt wird, löscht ein Wert von außen weder Eingabe noch Hinweis", async () => {
  const { default: ZahlFeld } = await import("../../components/ZahlFeld.jsx");
  const r = (p) => lauf.jetzt.rendern(ZahlFeld, { onChange: () => {}, ...p });
  let b = r({ value: "5" });
  feld(b).onFocus(ev("5"));
  feld(b).onChange(ev("12abc"));
  b = r({ value: "9" });
  expect(feld(b).value).toBe("12abc");
  expect(hinweis(b)).toBeTruthy();
});
