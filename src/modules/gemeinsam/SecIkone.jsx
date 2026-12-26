// ============================================================
//  03.11.2026 · DIE IKONE DES SEKTIONSKOPFS.
//
//  Inhaber : « tout est grossier … mal aligné … on doit facilement se
//  repérer ». Jeder Sektionskopf (`.sec-n`) trug ein buntes Emoji — jedes
//  System malt es anders, keines passt zur Linien-Familie des Menüs. Hier
//  wird das Zeichen, das der Schirm ohnehin übergibt, auf die Linien-Ikone
//  derselben Bedeutung abgebildet. Kein Schirm ändert seinen Aufruf ; was
//  KEIN Bildzeichen ist (« 07 », « € », « Σ », « h/W »), bleibt Text ; ein
//  unbekanntes Bildzeichen wird der ruhige Punkt.
// ============================================================
import LinienIcon from "./LinienIcon.jsx"; import "./zeichen1226.css";

const KARTE = [
  ["alert", "🚨⚠🐛❗‼"], ["suche", "🔎🔍"], ["schloss", "🔐🔑🔒🔓"], ["speichern", "💾"],
  ["schild", "🛡🦺"], ["auto", "🚗🚙🚐"], ["truck", "🚚🚛"], ["glocke", "🔔📣📢"], ["telefon", "📱☎📞"],
  ["liste", "📋☰≡🗂"], ["werkzeug", "🛠🧩🔧"], ["einstellungen", "⚙"], ["cockpit", "🚦"], ["hut", "🎓"], ["pin", "📍📌🗺"], ["plan", "📅🗓📆"],
  ["clock", "🕒⏱⏳⌛⏰🕐"], ["fuel", "⛽"], ["euro", "💶💰💸💳"], ["box", "📦🗄🛒🧰"], ["inbox", "📥"],
  ["send", "📤✈"], ["doc", "📄📘📑📃📝🧾"], ["chat", "💬🗣"], ["haus", "🏠🏨🏡"], ["baustelle", "🏗🚧"],
  ["users", "🤝👥"], ["check", "✓✔✅☑"], ["kreuz", "✕❌✖"], ["sync", "⟲🔄⇄🔀↔↩⇧"], ["ziel", "🎯"],
  ["waage", "⚖"], ["stern", "⭐★✱🌟"], ["chart", "📊📈📉"], ["link", "🔗"], ["stift", "✍🖊"],
  ["zurueck", "🚪"], ["globus", "🌐🎌"], ["sonne", "☀"], ["pause", "⏸"], ["mail", "📨📩✉📧"],
  ["scan", "📷📸"], ["cockpit", "🧭🎛"], ["bett", "🛏"], ["verlauf", "🕘📜"], ["qr", "🔢🔤"],
  // 09.11.2026 (CSS bureau Dispo) : ces zeichen tombaient sur « punkt », un petit rond vide dans la pastille.
  ["papierkorb", "🗑"], ["thermo", "🤒🤧"], ["kreuz", "🚫⛔"], ["stern", "🤖"], ["sonne", "💡🏖🌅"], ["calc", "🧮"], ["person", "👤🧑🙋🪪☺"], ["clock", "🕓🕑🕔"], ["liste", "📁⬛·"], ["haus", "🏢🍽"], ["suche", "❓🧐👁"], ["schild", "🩺🛟"], ["werkzeug", "🧪🧹"], ["check", "🟢"], ["doc", "🗒📒"], ["link", "🔌📎"], ["mail", "📮"], ["glocke", "📡"], ["vertrag", "💼"], ["stift", "➕🎨"], ["sync", "♻"], ["send", "↗"], ["users", "🎭"], ["pause", "✋"],
];
const NAME = new Map();
for (const [name, zeichen] of KARTE) for (const z of zeichen) NAME.set(z, name);

const BILD = /\p{Extended_Pictographic}/u;

/** Der Name der Linien-Ikone für ein übergebenes Zeichen, oder null (= Text bleibt). */
export function secIkonName(n) {
  if (typeof n !== "string") return null;
  const s = n.replace(/[︎️‍]/g, "").trim();
  if (!s) return null;
  const erstes = [...s][0];
  if (NAME.has(erstes)) return NAME.get(erstes);
  return BILD.test(erstes) ? "punkt" : null;
}

/** Was in `.sec-n` steht : die Linien-Ikone, oder das Zeichen selbst. */
export function secIkone(n) {
  const name = secIkonName(n);
  if (!name) return n;
  return <span className="sec-ic" aria-hidden="true"><LinienIcon name={name} size={18} /></span>;
}

/** CSS-BUERO, 26.12.2026 : dasselbe Zeichen mitten in einer Zeile (« 👤 Name », « 📅 bis … »), gezeichnet und so groß wie der Text. Sein Leerzeichen danach bleibt im Text. */
export function zeichen(n, groesse = "1.1em") {
  const name = secIkonName(n);
  return name ? <span className="zeichen" aria-hidden="true"><LinienIcon name={name} size={groesse} /></span> : n;
}
