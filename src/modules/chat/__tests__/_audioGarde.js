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

// rev-chat (11.11) : la même règle pour DispoChatFaeden.jsx — seule passe la correction « le brouillon tapé
// pendant l'envoi n'est plus effacé » (brouillonNachSenden, comme côté Mitarbeiter depuis le 13.09).
// 26.12.2026 (MA-1, zwilling:vier_apps_1226) : « Weiter in » unter einer Nachricht des Baustellen-Chats und die Sache als Entwurf. Geschlossene Liste, Wort für Wort ; Schalter aus : nichts davon ist zu sehen.
const VIER_APPS = [
  'import { WeiterNachricht } from "../../dispoteam/komm/WeiterTeam.jsx"; import { useSacheEntwurf, zeileFuer } from "../../dispoteam/komm/weiterTeamHaken.js"; ',
  ' useSacheEntwurf("bs:" + faden.id, txt, setTxt);',
  ' const [gewaehlt, setGewaehlt] = useState(null);   // zwilling:vier_apps_1226 : die angetippte Nachricht zeigt « Weiter in »',
  ' data-eintrag={zeileFuer("bs:" + faden.id, m.id)}', ' onClick={() => setGewaehlt((x) => (x === m.id ? null : m.id))}',
  '+                    {gewaehlt === m.id && <WeiterNachricht m={m} data={data} />}\n',
];
const vorVierApps = (patch) => VIER_APPS.reduce((t, x) => t.replace(x, () => ""), patch);
export function dispoNurEntwurf(patch) {
  const zeilen = (patch ? vorDiktat("src/modules/chat/components/DispoChatFaeden.jsx", vorVierApps(String(patch))) : "").split("\n").filter((z) => /^[+-]/.test(z) && !/^(\+\+\+|---) /.test(z));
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
