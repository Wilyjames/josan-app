// 26.12.2026 — ein Büro-Konto in der App des Mitarbeiters : der Server nimmt keine Meldung an, das Blatt sagt es vor dem Ausfüllen. Welt erfunden.
// Ohne jsdom : das Haus hat keines (die Datei startete nicht). Gezeigt wird, was nach dem Lesefehler dasteht.
import { it, expect } from "vitest"; import { createElement } from "react"; import { renderToStaticMarkup } from "react-dom/server";
import MeineUnfaelle, { KONTO_TEXT, fehlerArt } from "../../modules/arbeitsunfall/components/MeineUnfaelle.jsx";
const zeigen = (e) => renderToStaticMarkup(createElement(MeineUnfaelle, { startFehler: fehlerArt(e) })).replace(/<[^>]+>/gu, "");
it("Konto ohne dieses Recht (vorab bekannt) : das steht da", () => { expect(zeigen(Object.assign(new Error("Nicht freigegeben."), { code: "42501", vorab: true }))).toBe(KONTO_TEXT); });
it("Netz weg : der Satz von gestern, nicht dieser", () => { const t = zeigen(new Error("Netz")); expect(t).toContain("gerade nicht lesbar"); expect(t).not.toContain(KONTO_TEXT); });
