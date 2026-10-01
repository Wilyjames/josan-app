// Pose les quatre gestes de M1 dans src/legacy/App.jsx (Wortlaut 260, 263 ④⑤⑥).
// Tolérant aux CRLF : on travaille sur le texte normalisé en LF, puis on
// remet les fins de ligne d'origine. Chaque ancre doit exister UNE fois.
import { readFileSync, writeFileSync } from "node:fs";

const F = "src/legacy/App.jsx";
const brut = readFileSync(F, "utf8");
const crlf = brut.includes("\r\n");
let t = brut.replace(/\r\n/g, "\n");

function once(anchor, replacement) {
  const n = t.split(anchor).length - 1;
  if (n !== 1) throw new Error(`ancre trouvée ${n} fois (attendu 1) : ${anchor.slice(0, 70)}`);
  t = t.replace(anchor, replacement);
}

// ① l'import à la demande
once(
  `const SakraLnBereich=faul(()=>import("../modules/ln/components/SakraLnBereich.jsx"));\n`,
  `const SakraLnBereich=faul(()=>import("../modules/ln/components/SakraLnBereich.jsx"));\n` +
  `// 30.09.2026 · M1 (Wortlaut 260, 263 ④⑤⑥) — l'hôte du document chez le\n` +
  `// Mitarbeiter. À la demande : il tire DokumentAnsicht, jspdf et le pad ; il n'a\n` +
  `// rien à faire dans le démarrage du téléphone.\n` +
  `const MaDokument=faul(()=>import("../components/MaDokument.jsx"));\n`,
);

// ② l'état, dans function MA(...)
once(
  `  const me=maByName(data.stammdaten,name);\n`,
  `  const me=maByName(data.stammdaten,name);\n` +
  `  // 30.09.2026 · M1 (Wortlaut 260, 263 ④⑤⑥) — LES DOCUMENTS DE LA JOURNÉE.\n` +
  `  // \`undefined\` = PAS ENCORE LU ; \`[]\` = lu et vide. La distinction voyage\n` +
  `  // jusqu'à la Mappe : un « aucun document » affiché sur une lecture qui n'a pas\n` +
  `  // eu lieu est un inconnu montré comme un fait (n°450).\n` +
  `  const maDokQ=useQuery({queryKey:DOKUMENTE_QK,queryFn:()=>dokumentAblage.liste()});\n` +
  `  const maDokumente=maDokQ.data===undefined?null:(maDokQ.data||[]);\n` +
  `  // QUI SIGNE : le nom du compte, son dossier et son profil. Jamais un\n` +
  `  // libellé de rôle — un rôle ne signe pas (Wortlaut 260).\n` +
  `  const maPerson=useMemo(()=>({name,maId:me?me.id:null,drole:"mitarbeiter"}),[name,me]);\n` +
  `  // Le document ouvert depuis la Mappe. \`null\` = la Mappe est à l'écran.\n` +
  `  const[maDokId,setMaDokId]=useState(null);\n`,
);

// ③ le montage : la Mappe se retire quand un document est ouvert
once(
  `      {tab==="heute"&&<SakraMappe name={name}\n` +
  `        jetztText={dateLabel(isoDay(new Date()))}\n` +
  `        mappe={sakraMappe(data,name,{jetzt:new Date(),lnState,\n` +
  `          materialBeiMir:meinMaterial(maMat.inventar,maMat.bewegungen,name)})}\n` +
  `        onGehZu={(z)=>{if(!z)return;if(z.tab)setTab(z.tab);\n` +
  `          if(z.weekTag){const i=data.weeks.findIndex(w=>w.tag===z.weekTag);if(i>=0)setWi(i);}\n` +
  `          if(z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});}}/>}\n` +
  `      {/* n°110 : LE GROS WARNUNG du Mitarbeiters — LN et Tankbeleg. */}\n` +
  `      {tab==="heute"&&<MaGrosseWarnung data={data} name={name} me={me}/>}\n`,
  `      {tab==="heute"&&!maDokId&&<SakraMappe name={name}\n` +
  `        jetztText={dateLabel(isoDay(new Date()))}\n` +
  `        mappe={sakraMappe(data,name,{jetzt:new Date(),lnState,\n` +
  `          materialBeiMir:meinMaterial(maMat.inventar,maMat.bewegungen,name),\n` +
  `          dokumente:maDokumente,person:maPerson})}\n` +
  `        onDokument={setMaDokId}\n` +
  `        onGehZu={(z)=>{if(!z)return;if(z.tab)setTab(z.tab);\n` +
  `          if(z.weekTag){const i=data.weeks.findIndex(w=>w.tag===z.weekTag);if(i>=0)setWi(i);}\n` +
  `          if(z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});}}/>}\n` +
  `      {/* 30.09.2026 · M1 (Wortlaut 260, 263 ④⑤⑥) — LE DOCUMENT OUVERT PREND LA\n` +
  `          PLACE DE LA MAPPE. Sur un téléphone, deux écrans empilés font deux\n` +
  `          défilements et un pad qu'on perd de vue : la Mappe se retire pendant\n` +
  `          qu'on signe, et revient par « Schließen ».\n` +
  `          \`ma-dokument-tor\` est la PORTE que le registre des écrans vise\n` +
  `          (scripts/v10/register-schirme-p5.mjs) : sans elle, ma-dokument\n` +
  `          n'entre pas au registre. */}\n` +
  `      {tab==="heute"&&maDokId&&<div data-anker="ma-dokument-tor">\n` +
  `        <MaDokument id={maDokId} dokumente={maDokumente} data={data} person={maPerson}\n` +
  `          nurLesen={nurLesen} toast={toast}\n` +
  `          onOeffnen={setMaDokId} onSchliessen={()=>setMaDokId(null)}/></div>}\n` +
  `      {/* n°110 : LE GROS WARNUNG du Mitarbeiters — LN et Tankbeleg. */}\n` +
  `      {tab==="heute"&&!maDokId&&<MaGrosseWarnung data={data} name={name} me={me}/>}\n`,
);

writeFileSync(F, crlf ? t.replace(/\n/g, "\r\n") : t);
console.log("posé : ①②③ dans App.jsx" + (crlf ? " (CRLF conservés)" : ""));
