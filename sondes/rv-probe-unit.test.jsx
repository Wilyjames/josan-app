import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { nachrichtenZusammenfuehren } from "../logic.js";
import { reaktionenZusammenfuehren, statusBauen, statusGueltig, statusSetzen, zuzustellen, zugestelltSetzen, zitatNorm } from "../modern.js";
import { ZitatKarte, StatusText } from "../components/Moderne.jsx";
const A = { email: "a@example.test", id: "k-a" }, B = { email: "b@example.test", id: "k-b" }, C = { email: "c@example.test", id: "k-c" };
const m0 = { id: "x", from: A.email, fromId: A.id, to: [B.email], toIds: [B.id], text: "t", ts: "2026-11-06T09:00:00Z", readBy: [A.id] };
const log = (k, v) => console.log("U", k, JSON.stringify(v));
describe("RV unit probes", () => {
  it("U1 diff réactions : réaction concurrente de l'autre conservée", () => {
    log("U1", reaktionenZusammenfuehren({ "👍": ["k-c"] }, {}, { "👍": ["k-b"] }));
  });
  it("U2 neu porte un message absent de alt : réactions serveur des autres ?", () => {
    const server = [{ ...m0, reaktionen: { "👍": ["k-c"] } }];
    const zus = nachrichtenZusammenfuehren(server, [], [{ ...m0, text: "t2" }]);
    log("U2", zus[0].reaktionen || null);
  });
  it("U3 forge : neu ajoute la réaction d'un tiers -> acceptée par la fusion", () => {
    const zus = nachrichtenZusammenfuehren([m0], [m0], [{ ...m0, reaktionen: { "👍": ["k-c"] }, zugestellt: { "k-b": "2020-01-01T00:00:00Z" }, gelesenAm: { "k-b": "2020-01-01T00:00:00Z" } }]);
    log("U3", { r: zus[0].reaktionen, z: zus[0].zugestellt, g: zus[0].gelesenAm });
  });
  it("U4 expéditeur / tiers : zuzustellen", () => {
    log("U4", { expediteur: zuzustellen([m0], A), tiers: zuzustellen([m0], C), destinataire: zuzustellen([m0], B), libSansGarde: zugestelltSetzen([m0], A, ["x"], "T")[0].zugestellt });
  });
  it("U5 statut HTML / énorme", () => {
    const s = statusBauen({ text: "<img src=x onerror=alert(1)>" + "y".repeat(10000), emoji: "<b>ZZZZZZZZZZZZZZZZZZZZ</b>" });
    const html = renderToStaticMarkup(<StatusText status={statusGueltig(s)} />);
    const roh = statusGueltig({ text: "z".repeat(5000), emoji: "", bis: null });
    log("U5", { len: s.text.length, emoji: s.emoji, html: html.slice(0, 160), lecture: roh.text.length });
  });
  it("U6 statusSetzen ne touche que mon entrée ; autre clé email", () => {
    const reg = { "a@example.test": { email: "a@example.test", name: "A" }, "c@example.test": { email: "c@example.test", name: "C", status: { text: "x" } } };
    const n = statusSetzen(reg, { email: "a@example.test" }, { text: "hi" });
    log("U6", { autresIdentiques: n["c@example.test"] === reg["c@example.test"], moi: n["a@example.test"].status });
  });
  it("U7 zitat : nom e-mail à la lecture", () => {
    const html = renderToStaticMarkup(<ZitatKarte z={{ id: "q", von: "x", name: "max.muster@firma.example", text: "hallo" }} onZiel={() => {}} />);
    log("U7", { html, norm: zitatNorm({ id: "q", von: "Max@Firma.example", name: "max@firma.example", text: "t" }) });
  });
});
