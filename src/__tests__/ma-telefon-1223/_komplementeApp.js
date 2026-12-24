// ============================================================
//  MA-TELEFON (23.12.2026, compte 4) — LISTE FERMÉE des compléments de legacy/App.jsx, mot pour mot [aujourd'hui, avant], sur des
//  lignes existantes (aucune ligne ajoutée). Lue par ohneLesejournal (c2-konzept-rechte-1222), que composent les gardes des autres
//  lots : elles comparent le texte SANS eux à leur base. Chacun au plus UNE fois (les gardes relisent aussi chaque commit du lot, où une
//  partie seulement est là) ; répété → l'aide lève ; un mot changé reste dans le texte → la garde tombe.
// ============================================================
export const MA_TELEFON_APP = Object.freeze([
  ['import WartetAufNetz from "../components/WartetAufNetz.jsx"; import { zeitraumZusatz } from "../modules/abwesenheit/zeitraumZusatz.js"; ', ""],
  ['import { useReiterOben } from "../lib/reiterOben.js"; ', ""],
  ["useReiterOben(tab);", ""],
  ['import { netzWiederLesen, geraeteKopienNachlesen } from "../lib/netzWiederLesen.js"; import { ueberholtAnschliessen, ueberholtMelden } from "../lib/ueberholtNeuLesen.js"; ', ""],   // clé netz:wieder_lesen_1223, AUS
  ["const abNetz=netzWiederLesen(toutTick),abGeraet=geraeteKopienNachlesen(planifie),abUeberholt=ueberholtAnschliessen(()=>planifie({}));", ""],
  ["msg=ueberholtMelden(msg);", ""],   // clé fix:ueberholt_neu_lesen_1223, AUS
  ["abNetz();abGeraet();abUeberholt();", ""],
  ['import AppInstallieren from "../modules/pwa/AppInstallieren.jsx"; ', ""],   // clé app:installieren_menue_1223, AUS
  ["<AppInstallieren/></nav>", "</nav>"],
  ['{zeitraumZusatz(a)}{a.fileId?(a.typ==="krank"?tt(" · 📎 AU"):` · 📎 ${tt("Dokument")}`):""}', '{a.von?` · ${berlinDatum(a.von)}→${berlinDatum(a.bis||a.von)}`:""}{a.fileId?tt("· 📎 AU"):""}'],
  ['<WartetAufNetz schluessel="state:antraege" id={a.id}><span className={"st-chip "+a.status} data-anker="ma-antrag-status">{statusWort(a.status)}</span></WartetAufNetz>',
    '<span className={"st-chip "+a.status} data-anker="ma-antrag-status">{statusWort(a.status)}</span>'],
  ["psaq,anwesen,mutiereAnwesen,mappe:maMappe,", "psaq,anwesen,mappe:maMappe,"],   // MA-1 (23.12) : « Feierabend » sur Heute, la même porte que le Plan
  // réception h98, point 7 (23.12) : une Schicht ouverte depuis un autre écran = UNE entrée d'historique
  ['if(z.view==="plan"&&z.bi!=null&&view!=="plan"){const w=data.weeks[idx>=0?idx:wi];if(w&&w.blocks&&w.blocks[z.bi])ortObjektFolgt.current="plan";/* h98 Punkt 7 : un seul « Zurück » */}', ""],
  // tour en sombre (23.12) : « Zurück » du téléphone ferme la feuille d'une demande
  ['import RueckTaste from "../modules/maB3/RueckTaste.jsx"; ', ""],
  ["<RueckTaste zu={onClose}/>", ""],
  ['folgtDa=folgtHier&&/\\/(person|kasten)-/.test(ortPfad)', 'folgtDa=folgtHier&&ortPfad.includes("/person-")'],
  // A5 (24.12) : « fertig » se dit après le serveur, la demande tranchée porte « noch nicht beim Server » (lib/ehrlicherToast1224.js)
  ['import { ehrlichZeigen } from "../lib/ehrlicherToast1224.js"; ', ""],
  ["ehrlichZeigen(msg,type,(msg,type)=>{   /* 24.12 : « fertig » erst, wenn der Server es hat (lib/ehrlicherToast1224.js) */", ""],
  ["TOAST_MS[type]||TOAST_MS.ok);});},[]);", "TOAST_MS[type]||TOAST_MS.ok);},[]);"],
  [' <WartetAufNetz schluessel="state:antraege" id={a.id} klasse="wchip amber" wort="noch nicht beim Server"/>', ""],
  // MA-TELEFON (24.12) : le bouton de chaque chose qui attend le Mitarbeiter (maHeute/knoepfe1224.js, zwilling:loest_alles_1224) ; ici seulement les portes de l'app
  ['import { knopfHostSetzen } from "../modules/maHeute/knoepfe1224.js"; ', ""],
  [" knopfHostSetzen({welt:wilyWelt,tueren:wilyTueren,psaq,setPsaq,name,tab:setTab});", ""],
].map((p) => Object.freeze(p)));
/** La première écriture de netz:wieder_lesen_1223 (2812d9b5db5), complétée par 23e630b22f5 : les gardes relisent aussi ce commit-là. Absente du fichier d'aujourd'hui. */
const ZWISCHEN = [
  // 23e630b22f5 et fb5c3124a89, complétés par 79637f60b28
  ['import { netzWiederLesen, geraeteKopienNachlesen } from "../lib/netzWiederLesen.js"; ', ""],
  ["const abNetz=netzWiederLesen(toutTick),abGeraet=geraeteKopienNachlesen(planifie),abUeberholt=ueberholtAnschliessen(toutTick);", ""],
  ["const abNetz=netzWiederLesen(toutTick),abGeraet=geraeteKopienNachlesen(planifie);", ""],
  ["abNetz();abGeraet();", ""],
  ['import { netzWiederLesen } from "../lib/netzWiederLesen.js"; ', ""],
  ["const abNetz=netzWiederLesen(toutTick);", ""],
  ["abNetz();", ""],
];
export function ohneMaTelefon(text, pfad) {
  const t = String(text);
  if (!String(pfad || "").replace(/\\/g, "/").endsWith("src/legacy/App.jsx")) return t;
  const n = MA_TELEFON_APP.map(([neu]) => t.split(neu).length - 1);
  if (n.some((x) => x > 1)) throw new Error(`${pfad} : complément répété de MA-TELEFON (${n.join(", ")})`);
  return [...MA_TELEFON_APP, ...ZWISCHEN].reduce((a, [neu, alt]) => a.replace(neu, () => alt), t);
}
