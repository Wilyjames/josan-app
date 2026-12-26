// 26.12.2026 — FONCTIONS-2 : die kurzen Sätze der Mitarbeiter mit starkem Klang. Die gehörten Texte stammen von Vosk (künstliche Stimmen).
import { describe, expect, it } from "vitest";
import { maStimme } from "../../lib/assistent/maStimme1224.js";
import { namenDavor } from "../../modules/assistent/namenDavor.js";
import { ordreRichten } from "../../modules/assistent/stimmeGeraet.js";
import { KERN_SAETZE, kernNah, kernUrteil } from "../../lib/stimme/kernSatz1226.js";
import { fernBauen } from "../../lib/stimme/fernSatz1225.js";
import { ohrHaus } from "../../lib/stimme/ohrHaus1225.js";
describe("kernUrteil", () => {
  it("ein ganzer Satz der Liste, und das freie Hören klingt ähnlich : er gilt", () => { expect(kernUrteil("ich bin krank", "ich bin gern")).toEqual({ text: "ich bin krank" }); expect(kernUrteil("ich habe einen tank beleg", "ich habe einen dank beleg")).toEqual({ text: "ich habe einen tankbeleg" }); });
  it("nur halb : zwei Sätze, der richtige ist dabei", () => { for (const [k, f, s] of [["ich bin kein", "ich bin kein g", "ich bin krank"], ["ich habe getankt", "e on the gedankt", "ich habe getankt"], ["ich bin heute getankt", "bin wienerte gern", "ich bin heute krank"], ["viel haben kein material mehr", "viel höher bin gehen material mir", "wir haben kein material mehr"]]) { const u = kernUrteil(k, f); expect(u.meinst).toHaveLength(2); expect(u.meinst).toContain(s); } });
  it("eine Zahl wird nie still übernommen, wenn das freie Hören sie nicht auch hat", () => { expect(kernUrteil("ich habe für fünfzig euro getankt", "ich habe für fünf sich b dank")).toEqual({ meinst: ["ich habe für fünfzig euro getankt", "ich habe getankt"] }); expect(kernUrteil("ich habe für fünfzig euro getankt", "ich habe vor fünfzig euro gedankt")).toEqual({ text: "ich habe für fünfzig euro getankt" }); });
  it("fremde Sätze und Fragen : nichts", () => { for (const [k, f] of [["der geld das woche es", "danke das forelle es"], ["will ich es auto ist kaputt", "welches auto ist kaputt"], ["wir komme heute zu spät", "wer kommt heute zu spät"], ["mehr ist will einen okay", "mir ist langweilig"], ["", ""]]) expect(kernUrteil(k, f)).toBeNull(); });
  it("jeder Satz der Liste findet sich selbst", () => { for (const s of KERN_SAETZE) expect(kernUrteil(s, s)).toHaveProperty("text"); });
});
describe("mit dem Server", () => {
  const F = fernBauen(ohrHaus({}), {}), V = { text: "Ich bin krank", frei: "ewig gern", vertraut: true, gleich: { meinst: ["Ich bin krank", "Ich bin heute krank"], schlecht: true, kern: true } };
  it("Unsinn vom Server nimmt die Knöpfe nicht weg ; hört er einen der beiden Sätze, gilt der", () => { expect(F.zusammen("Eben Tent.", V)).toMatchObject({ art: "frage", meinst: V.gleich.meinst }); expect(F.zusammen("Ich bin krank.", V)).toMatchObject({ art: "gut", text: "Ich bin krank." }); });
});
describe("was der Text dazu braucht", () => {
  it("fast wörtlich : der Satz ; Tag, Zahl und « kein » werden nie ausgetauscht", () => { expect(kernNah("Ich will einen Schaden milden.")).toBe("ich will einen schaden melden"); expect(kernNah("Ich kann gestern nicht arbeiten")).toBeNull(); expect(kernNah("Ich komme 45 Minuten später")).toBeNull(); expect(kernNah("Wo ist der Schlüssel vom Container")).toBeNull(); });
  it("« Schaden melden » fragt, was kaputt ist, nur in der App des Mitarbeiters", () => { const ma = { person: { name: "Max Müller" } }; for (const s of ["Ich will einen Schaden melden", "Schaden melden", "Ich möchte einen Schaden melden.", "Ich habe einen Schaden"]) expect(namenDavor(s, { welt: {}, kontext: ma }).e.antwort.zeilen.map((z) => z.ersetzen)).toEqual(["Das Auto ist kaputt", "Das Gerät ist kaputt"]); expect(namenDavor("Der Schaden am Zaun ist repariert", { welt: {}, kontext: ma })).toBeNull(); });
  it("das Wetter ist schlecht : keine Krankmeldung ; mir ist schlecht : doch", () => { expect(maStimme("Das Wetter ist heute richtig schlecht")).toBeNull(); for (const s of ["Mir ist schlecht", "heute Bauch schlecht, bleibe im Bett", "mir ist vom Essen schlecht"]) expect(maStimme(s)).toBe("Ich bin krank"); expect(maStimme("Ich habe einen Schaden am Auto")).toBe("Das Auto ist kaputt"); });
});
it("« Ich komme morgen nicht kommen » gibt es nicht : « kann »", () => { expect(ordreRichten("Ich komme morgen nicht kommen")).toBe("Ich kann morgen nicht kommen"); expect(ordreRichten("Ich komme nicht arbeiten")).toBe("Ich kann nicht arbeiten"); expect(ordreRichten("Ich komme morgen nicht")).toBe("Ich komme morgen nicht"); });
it("klingen zwei Sätze fast gleich, steht der häufige zuerst : heute, nicht Mittwoch", () => { const F = fernBauen(ohrHaus({}), {}, (w) => /^(?:ich|bin|in|die|gern|kann|nicht|kommen|wie|genau|wir|nie)$/.test(w)); expect(F.zusammen("Ich bin in Autokrant.", { text: "die wienerte gern", gleich: null }).meinst).toContain("ich bin heute krank"); expect(F.zusammen("Ich kann mordern nicht kommen.", { text: "wie genau wir nie kommen", gleich: null })).toMatchObject({}); });
it("halb verhört, auch ohne das Gerät : gefragt statt als Nachricht verschickt ; die Zahl kommt vom Server", () => {
  const F = fernBauen(ohrHaus({}), {}); expect(F.zusammen("Ich habe für 50 Euro getan.", null)).toMatchObject({ art: "frage", meinst: ["ich habe für 50 euro getankt", "Ich habe für 50 Euro getan."] });
  expect(JSON.stringify(F.zusammen("Ich habe für 50 Euro getan.", { text: "die aber hier", frei: "die aber hier", gleich: { kern: true, meinst: ["ich habe für vierzig euro getankt", "ich habe getankt"] } }))).not.toContain("vierzig");
  for (const s of ["Der Hund bellt vor der Tür.", "Mein Bruder kommt am Sonntag zu Besuch.", "Die Ampel an der Kreuzung ist rot.", "Ich gehe jetzt etwas essen.", "Wo ist der Schlüssel vom Container?"]) expect(F.zusammen(s, null).art === "frage" && F.zusammen(s, null).schlecht === true).toBe(false);
});
