// Trockenlauf: Menü + Client je Rolle (nur Text, keine Personennamen ausgeben außer Menü).
import { oeffnen, menue, clientName } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "lohn";
const { browser, page } = await oeffnen(rolle);
console.log("client:", await clientName(page));
console.log(JSON.stringify(await menue(page)));
await browser.close();
