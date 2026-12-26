// rev-chat F20-H2 (11.11) : le garde « audio de Team intact » laisse passer UNE correction, celle de l'audit dispoteam
// (H2) : la clé "stopp-fehler" ajoutée et `scheitern("stopp-fehler")` au lieu de `scheitern("fehler")` à l'arrêt.
// Toute autre ligne changée dans dispoteam/audio rougit, comme avant.
import { vorDiktat } from "../../../__tests__/stimme-geraet/_diktatChat.js";   // la dictée du Chat, 25.12., liste fermée
export function audioNurStoppFehler(patch) {
  const zeilen = String(patch || "").split("\n").filter((z) => /^[+-]/.test(z) && !/^(\+\+\+|---) /.test(z));
  const norm = (z) => z.slice(1).trim().replace(/,$/, "");
  const weg = zeilen.filter((z) => z[0] === "-").map(norm).sort();
  const neu = zeilen.filter((z) => z[0] === "+" && !/^\+\s*"stopp-fehler":\s*"[^"]*",?\s*$/.test(z)).map((z) => norm(z).replace('scheitern("stopp-fehler")', 'scheitern("fehler")')).sort();
  return JSON.stringify(weg) === JSON.stringify(neu);
}

// 26.12 (LOTS-RESTES) : « Wily damit beauftragen » de ZWILLING-SMART-4 (465656c1b90, team:wily_aus_chat_1225), mot pour mot, une fois chacune ; toute autre ligne rougit, comme avant.
const WILY_ZEILEN = Object.freeze([
  "import { chatFrageStellen, kannWily } from \"../../wilyChat1225/post.js\"; import \"../../wilyChat1225/faden.css\";   // team:wily_aus_chat_1225",
  "// 26.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : « Wily damit beauftragen », wie in den anderen Chats. Baustelle : das Team liest mit, also ohne Namen anderer ; Abteilung : ein Mitarbeiter, also « du ».",
  "const einer = faden.abteilungId ? ((faden.team || [])[0] || {}).name || \"\" : \"\";",
  "const wily = (m) => {",
  "const l = konv.list, i = l.indexOf(m), kennung = neuerSendeSchluessel(faden.id, michId), name = (x) => (x.vonId && x.vonId === michId ? michName : x.vonName || \"\");",
  "chatFrageStellen({",
  "text: m.text, von: name(m), am: m.ts || null, chat: faden.baustelle || \"\", mitarbeiter: einer,",
  "vorher: l.slice(Math.max(0, i - 12), Math.max(0, i)).filter((x) => x.text && !x.zurueckgezogen).map((x) => ({ text: x.text, von: name(x), am: x.ts || null })),",
  "...(faden.abteilungId ? {} : { baustelle: faden.baustelle || \"\", an: { zahl: null } }),",
  "warumNicht: darf ? null : \"Nur lesen. In diesen Chat schreibst du hier nicht.\",",
  "senden: darf ? async (t) => {",
  "const r = await chatRepository.dispoSenden(faden.id, { text: t, vonId: michId, vonName: michName || drole, baustelle: faden.baustelle, sendeSchluessel: kennung }, { drole, schreibRechte, nurLesen, empfaenger }), v = sendeGelungen(r);",
  "if (!v.gesendet) return false; eigeneZeigen(faden.id, r, { text: t, vonId: michId, vonName: michName || drole, sendeSchluessel: kennung }); konv.refresh(); return true;",
  "} : null,",
  "});",
  "};",
  "",
  "{!nurLesen && kannWily(m, mine) && <button type=\"button\" className=\"wch-knopf\" onClick={(e) => { e.stopPropagation(); wily(m); }} data-anker=\"team.wily-beauftragen\">{tt(\"Wily damit beauftragen\")}</button>}"
]);
function ohneWily(zeilen) { const rest = [...zeilen]; if (!WILY_ZEILEN.every((w) => rest.some((z) => z[0] === "+" && z.slice(1).trim() === w))) return zeilen; for (const w of WILY_ZEILEN) rest.splice(rest.findIndex((z) => z[0] === "+" && z.slice(1).trim() === w), 1); return rest; }
// rev-chat (11.11) : la même règle pour DispoChatFaeden.jsx — seule passe la correction « le brouillon tapé
// pendant l'envoi n'est plus effacé » (brouillonNachSenden, comme côté Mitarbeiter depuis le 13.09).
export function dispoNurEntwurf(patch) {
  const zeilen = ohneWily((patch ? vorDiktat("src/modules/chat/components/DispoChatFaeden.jsx", String(patch)) : "").split("\n").filter((z) => /^[+-]/.test(z) && !/^(\+\+\+|---) /.test(z)));
  const weg = zeilen.filter((z) => z[0] === "-").map((z) => z.slice(1).trim()).sort();
  const neu = zeilen.filter((z) => z[0] === "+").map((z) => z.slice(1).trim()
    .replace("todayMitternacht, brouillonNachSenden,", "todayMitternacht,")
    .replace("setTxt((jetzt) => brouillonNachSenden(t, jetzt));", 'setTxt("");')
    // 26.12 (Z3) : une heure illisible reste vide au lieu de « Invalid Date » ; une heure lisible s'écrit comme avant.
    .replace(' import { zeitOderLeer } from "../../../lib/zeitOderLeer.js";', "").replace("return zeitOderLeer(ts, (d) => d.toLocaleTimeString(", "return new Date(ts).toLocaleTimeString(").replace('minute: "2-digit" }));', 'minute: "2-digit" });')
    // Q10 (13.12, ordre Z1) : le nom accessible du bouton d'envoi « ➤ » (attributs seuls) — retiré mot pour mot.
    .replace(' aria-label={tt("Senden")} title={tt("Senden")} disabled={busy || !txt.trim()} onClick={senden}>', " disabled={busy || !txt.trim()} onClick={senden}>")).sort();
  return JSON.stringify(weg) === JSON.stringify(neu);
}

// 29.11.2026 (M9, relevé des rouges préexistants du train38, M3 t38p) : la même règle pour AudioBlase.jsx — seule passe la
// lecture de la pièce AFFICHÉE au montage (lot vitesse 18.11, perf:datei_ansicht_merken, AUS = getFile tel quel) :
// l'import de dateiFuerAnsicht (lib/dateiGemerkt.js) au lieu de getFile (lib/files.js), et le défaut de `ladeDatei`.
// Toute autre ligne changée dans AudioBlase.jsx rougit, comme avant.
export function audioBlaseNurAnsicht(patch) {
  const zeilen = String(patch || "").split("\n").filter((z) => /^[+-]/.test(z) && !/^(\+\+\+|---) /.test(z));
  const weg = zeilen.filter((z) => z[0] === "-").map((z) => z.slice(1).trim()).sort();
  const neu = zeilen.filter((z) => z[0] === "+").map((z) => z.slice(1).trim()
    .replace(/^import \{ dateiFuerAnsicht \} from "\.\.\/\.\.\/\.\.\/lib\/dateiGemerkt\.js";.*$/, 'import { getFile } from "../../../lib/files.js";')
    .replace("ladeDatei = dateiFuerAnsicht }", "ladeDatei = getFile }")).sort();
  return JSON.stringify(weg) === JSON.stringify(neu);   // un retour à l'état de base (patch vide) passe aussi
}

// 13.12.2026 (J2, demande Z1) : la même règle pour AudioAufnahme.jsx — seule passe la correction Q9 (2c14212052,
// « jamais un message technique brut à l'écran ») : l'import de fehlerKlartext et le texte d'échec d'envoi passé
// par fehlerKlartext au lieu du `message` brut. Toute autre ligne changée dans AudioAufnahme.jsx rougit, comme avant.
export function audioAufnahmeNurKlartext(patch) {
  const zeilen = String(patch || "").split("\n").filter((z) => /^[+-]/.test(z) && !/^(\+\+\+|---) /.test(z));
  const weg = zeilen.filter((z) => z[0] === "-").map((z) => z.slice(1).trim()).sort();
  const neu = zeilen.filter((z) => z[0] === "+" && !/^\+import \{ fehlerKlartext \} from "\.\.\/\.\.\/\.\.\/lib\/fehlerKlartext\.js";/.test(z))
    .map((z) => z.slice(1).trim()
      .replace('setSendeFehler(e && e.message ? fehlerKlartext(e.message) : "Nicht gesendet");', 'setSendeFehler((e && e.message) || "Nicht gesendet");')).sort();
  return JSON.stringify(weg) === JSON.stringify(neu);   // un retour à l'état de base (patch vide) passe aussi
}
