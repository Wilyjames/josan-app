// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE EMOJIS (Teil 4.4). Eine lokale Tabelle,
//  KEINE Abhängigkeit : 454 Zeichen in acht Gruppen (jedes nur einmal), je mit einfachen
//  deutschen Suchwörtern. « Zuletzt » lebt nur auf diesem Gerät
//  (localStorage, best-effort).
// ============================================================

const roh = {
  smileys: "😀 lachen grinsen froh|😃 lachen freude|😄 lachen glücklich|😁 grinsen zähne|😆 lachen laut|😅 schwitzen erleichtert|😂 tränen lachen witzig|🤣 kugeln lachen|🙂 lächeln|🙃 kopfüber ironie|😉 zwinkern|😊 lächeln rot|😇 engel unschuldig|🥰 verliebt herzen|😍 verliebt herzaugen|🤩 begeistert stern|😘 kuss|😗 kuss|😚 kuss|😋 lecker|😛 zunge|😜 zunge zwinkern|🤪 verrückt|😝 zunge|🤑 geld|🤗 umarmung|🤭 kichern|🤫 psst leise|🤔 denken überlegen|🤐 schweigen mund|🤨 skeptisch|😐 neutral|😑 ausdruckslos|😶 sprachlos|😏 grinsen|😒 genervt|🙄 augenrollen|😬 grimasse peinlich|😌 erleichtert|😔 nachdenklich traurig|😪 müde|🤤 sabbern|😴 schlafen müde|😷 maske krank|🤒 fieber krank|🤕 verletzt|🤢 übel|🤮 erbrechen|🤧 niesen erkältung|🥵 heiß hitze|🥶 kalt frieren|🥴 benommen|😵 schwindel|🤯 explodieren schock|🤠 cowboy|🥳 party feiern|😎 cool sonnenbrille|🤓 streber brille|🧐 monokel prüfen|😕 verwirrt|😟 besorgt|🙁 traurig|😮 staunen überrascht|😯 still überrascht|😲 erstaunt|😳 rot verlegen|🥺 bitte flehen|😦 entsetzt|😧 qual|😨 angst|😰 angst schweiß|😥 enttäuscht|😢 weinen traurig|😭 heulen|😱 schreien schock|😖 verwirrt|😣 durchhalten|😞 enttäuscht|😓 schweiß|😩 erschöpft|😫 müde|🥱 gähnen|😤 schnauben|😡 wütend|😠 ärger böse|🤬 fluchen|😈 teufel|💀 totenkopf|💩 kacke|🤡 clown|👻 geist|👽 alien|🤖 roboter",
  gesten: "👍 daumen gut ja ok|👎 daumen schlecht nein|👌 ok perfekt|✌️ frieden sieg|🤞 daumen drücken glück|🤟 liebe|🤘 rock|🤙 anrufen|👈 links|👉 rechts|👆 oben|👇 unten|☝️ achtung eins|✋ stopp hand|🤚 hand|🖐️ hand|🖖 gruß|👋 winken hallo tschüss|🤝 handschlag einig deal|🙏 bitte danke beten|✍️ schreiben|💪 stark kraft|👏 klatschen applaus bravo|🙌 hurra feiern|👐 offen|🤲 bitten|🫶 herz hände|💅 nagel|🤳 selfie|👀 augen schauen|👁️ auge|👂 ohr hören|👃 nase|🧠 gehirn denken|🦷 zahn|👅 zunge|👄 mund|💋 kuss|🫡 salut jawohl|🤷 schulterzucken egal|🙋 melden hand|🙅 nein stopp|🙆 ok|💁 info|🤦 facepalm|🙇 verbeugen entschuldigung|🧍 stehen|🏃 rennen eilig|🚶 gehen|👷 bauarbeiter baustelle|💂 wache|🕵️ detektiv|👮 polizei|🧑‍🔧 mechaniker werkstatt|🧑‍💼 büro|🧑‍💻 computer|🧑‍🏭 fabrik arbeiter|🧑‍🚒 feuerwehr|🧑‍⚕️ arzt|🧑‍🍳 koch",
  herzen: "❤️ herz liebe rot|🧡 herz orange|💛 herz gelb|💚 herz grün|💙 herz blau|💜 herz lila|🖤 herz schwarz|🤍 herz weiß|🤎 herz braun|💔 gebrochen herz|❣️ herz ausrufe|💕 herzen|💞 herzen|💓 herz schlag|💗 herz wachsen|💖 herz glitzer|💘 herz pfeil|💝 herz geschenk|💯 hundert perfekt|💢 ärger|💥 knall|💫 schwindel stern|💦 tropfen schweiß|💨 schnell weg|💬 sprechblase reden|💭 gedanke|💤 schlafen|✨ glitzer neu|⭐ stern|🌟 stern glänzen|🔥 feuer heiß top|⚡ blitz strom schnell|🎉 party feiern glückwunsch|🎊 konfetti|🎈 ballon|🎁 geschenk|🏆 pokal sieger|🥇 gold erster|🥈 silber|🥉 bronze|🎯 ziel treffer|✅ erledigt haken ok|☑️ haken|✔️ haken richtig|❌ falsch nein kreuz|❎ kreuz|❗ ausrufe wichtig|❓ frage|❕ ausrufe|❔ frage|⚠️ warnung achtung|🚫 verboten|⛔ stopp verboten|🔴 rot punkt|🟠 orange punkt|🟡 gelb punkt|🟢 grün punkt|🔵 blau punkt|⚪ weiß punkt|⚫ schwarz punkt|🆗 ok|🆕 neu|🆘 hilfe notfall|ℹ️ info",
  arbeit: "🏗️ baustelle bau kran|🧱 ziegel mauer|🪵 holz|🔨 hammer werkzeug|🪛 schraubenzieher|🔧 schlüssel werkzeug|⚙️ zahnrad einstellung|🛠️ werkzeug|⛏️ spitzhacke|🪚 säge|🪜 leiter|🧰 werkzeugkasten|🔩 schraube|🧲 magnet|⛑️ helm sicherheit|🦺 weste warnweste|🧤 handschuhe|🥾 stiefel|🚧 absperrung baustelle|🚨 alarm blaulicht|📋 liste klemmbrett|📌 pin wichtig|📍 ort standort|📎 büroklammer anhang|🖇️ klammern|📏 lineal messen|📐 winkel|✂️ schere|🗂️ ordner|📁 ordner|📂 ordner offen|🗃️ kartei|🗄️ schrank|🗑️ papierkorb|📝 notiz schreiben|✏️ stift|🖊️ kuli|📄 dokument seite|📃 seite|📑 lesezeichen|📊 diagramm|📈 steigend|📉 fallend|📆 kalender termin|📅 kalender datum|🗓️ kalender plan|⏰ wecker uhr|⏱️ stoppuhr|⏳ sanduhr warten|⌛ sanduhr|🕐 uhr|💼 aktentasche büro|🖥️ computer bildschirm|💻 laptop|⌨️ tastatur|🖨️ drucker|📱 handy telefon|☎️ telefon|📞 telefon anruf|📠 fax|📧 email mail|✉️ brief|📨 post|📦 paket lieferung|🔑 schlüssel|🔒 schloss zu|🔓 offen|💡 idee licht|🔋 akku batterie|🔌 stecker strom|💰 geld|💶 euro geld|💳 karte zahlen|🧾 beleg rechnung|🏢 büro gebäude|🏭 fabrik|🏠 haus zuhause|🏥 krankenhaus|🏦 bank|🏨 hotel",
  verkehr: "🚗 auto|🚙 auto suv|🚐 transporter bus|🚚 lkw lieferwagen|🚛 lkw sattelzug|🚜 traktor|🏎️ rennwagen|🚓 polizei auto|🚑 krankenwagen|🚒 feuerwehr|🚕 taxi|🚌 bus|🚎 bus|🚲 fahrrad|🛵 roller|🏍️ motorrad|🚆 zug bahn|🚇 ubahn|🚊 straßenbahn|✈️ flugzeug|🚁 hubschrauber|⛽ tanken tankstelle|🅿️ parken|🚦 ampel|🛣️ autobahn straße|🗺️ karte|🧭 kompass|🌍 welt|📡 antenne",
  natur: "☀️ sonne|🌤️ sonnig|⛅ wolken|🌥️ bewölkt|☁️ wolke|🌦️ schauer|🌧️ regen|⛈️ gewitter|🌩️ blitz|🌨️ schnee|❄️ schnee kalt|☃️ schneemann|⛄ schneemann|🌬️ wind|🌪️ sturm|🌫️ nebel|🌈 regenbogen|☔ regenschirm|💧 tropfen wasser|🌊 welle|🌙 mond nacht|🌞 sonne|🌱 pflanze|🌳 baum|🌲 tanne|🌵 kaktus|🌷 tulpe blume|🌹 rose|🌻 sonnenblume|🌸 blüte|🍀 kleeblatt glück|🍁 ahorn herbst|🍂 laub herbst|🐶 hund|🐱 katze|🐭 maus|🐻 bär|🐼 panda|🦊 fuchs|🐸 frosch|🐝 biene fleißig|🐞 käfer|🦋 schmetterling|🐢 schildkröte langsam|🐌 schnecke langsam|🐟 fisch|🐦 vogel",
  essen: "☕ kaffee pause|🍵 tee|🥤 getränk|🧃 saft|🍺 bier|🍻 prost|🥂 anstoßen sekt|🍷 wein|🍾 sekt feiern|🍕 pizza|🍔 burger|🌭 hotdog|🍟 pommes|🥪 sandwich brot|🥨 brezel|🥐 croissant|🍞 brot|🧀 käse|🥚 ei|🍳 pfanne|🥗 salat|🍝 nudeln|🍜 suppe|🍲 eintopf|🍛 curry|🍣 sushi|🍰 kuchen|🎂 geburtstag torte|🧁 muffin|🍪 keks|🍫 schokolade|🍬 bonbon|🍩 donut|🍦 eis|🍎 apfel|🍌 banane|🍓 erdbeere|🍉 melone|🍇 trauben|🍋 zitrone|🥕 karotte|🥦 brokkoli|🌶️ scharf|🍽️ essen mittag",
  symbole: "➕ plus|➖ minus|✖️ mal|➗ geteilt|♻️ recycling|🔁 wiederholen|🔄 aktualisieren|⏩ vor|⏪ zurück|▶️ start|⏸️ pause|⏹️ stopp|🔜 bald|🔝 top|🔙 zurück|🔚 ende|⬆️ hoch|⬇️ runter|⬅️ links|➡️ rechts|↩️ zurück|🔔 glocke|🔕 stumm|📢 durchsage|📣 megafon|🔍 suchen lupe|🔎 suchen|🏁 ziel flagge|🚩 flagge|🇩🇪 deutschland|🇫🇷 frankreich|🇵🇱 polen|🇷🇴 rumänien|🇹🇷 türkei|🇺🇦 ukraine|🇮🇹 italien|🇪🇸 spanien",
};

export const EMOJI_GRUPPEN = Object.freeze([
  { id: "smileys", wort: "Smileys", zeichen: "😀" },
  { id: "gesten", wort: "Gesten & Leute", zeichen: "👍" },
  { id: "herzen", wort: "Herzen & Zeichen", zeichen: "❤️" },
  { id: "arbeit", wort: "Arbeit & Büro", zeichen: "🏗️" },
  { id: "verkehr", wort: "Fahrzeuge", zeichen: "🚚" },
  { id: "natur", wort: "Wetter & Natur", zeichen: "☀️" },
  { id: "essen", wort: "Essen & Pause", zeichen: "☕" },
  { id: "symbole", wort: "Symbole", zeichen: "➕" },
]);

/** [{ e, gruppe, worte }] — einmal gebaut. */
export const EMOJIS = Object.freeze(Object.entries(roh).flatMap(([gruppe, s]) => s.split("|").map((x) => {
  const [e, ...w] = x.trim().split(/\s+/);
  return Object.freeze({ e, gruppe, worte: w.join(" ") });
})));

const form = (s) => String(s == null ? "" : s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").trim();
const SUCH = EMOJIS.map((x) => [x, form(x.worte)]);

/** Suche über die deutschen Wörter (Wortanfang zuerst). Leer : nichts. */
export function emojiSuche(q, max = 48) {
  const f = form(q);
  if (!f) return [];
  const vorne = [], innen = [];
  for (const [x, w] of SUCH) {
    if (w.split(" ").some((t) => t.startsWith(f))) vorne.push(x);
    else if (w.includes(f)) innen.push(x);
  }
  return [...vorne, ...innen].slice(0, max);
}

export const emojisDerGruppe = (id) => EMOJIS.filter((x) => x.gruppe === id);

// « Zuletzt benutzt » — nur dieses Gerät.
const ZULETZT_KEY = "josan.dispoteam.emojis.zuletzt";
export const ZULETZT_MAX = 16;
export function zuletztLesen() {
  try { const l = JSON.parse(localStorage.getItem(ZULETZT_KEY) || "[]"); return Array.isArray(l) ? l.filter((x) => typeof x === "string").slice(0, ZULETZT_MAX) : []; } catch { return []; }
}
export function zuletztMerken(e, alt = zuletztLesen()) {
  const neu = [e, ...alt.filter((x) => x !== e)].slice(0, ZULETZT_MAX);
  try { localStorage.setItem(ZULETZT_KEY, JSON.stringify(neu)); } catch { /* privates Fenster : nur für diese Sitzung */ }
  return neu;
}
