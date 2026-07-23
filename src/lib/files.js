import { sGet, sSet } from "./storage.js";

export function downloadText(fn,text,type="text/plain"){const b=new Blob([text],{type});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),500);}
// ---------- Dateien (Fotos, AU, Lohnabrechnungen) ----------
export function readDataUrl(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});}
export async function compressImage(file,max=1600,q=0.82){const url=await readDataUrl(file);
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
  const sc=Math.min(1,max/Math.max(img.width,img.height));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*sc));c.height=Math.max(1,Math.round(img.height*sc));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",q);}
export async function prepFile(file,max=1600){
  let data=file.type&&file.type.startsWith("image/")?await compressImage(file,max):await readDataUrl(file);
  if(data.length>3400000)throw new Error("Datei zu groß (max. ~2,5 MB)");
  return{name:file.name,type:file.type||"application/octet-stream",data};}
export async function saveFile(id,f){
  if(!id||!f||!f.data)throw new Error("Datei ist leer");
  await sSet("file:"+id,f);
  // window.storage masque historiquement certaines erreurs réseau. Ne jamais
  // créer ensuite une pièce jointe dont le binaire n'a pas été enregistré.
  const gespeichert=await sGet("file:"+id,null);
  if(!gespeichert||!gespeichert.data)throw new Error("Datei konnte nicht gespeichert werden");
  // Index incrémental pour le BACKUP (audit 23.07 : les file:* étaient perdus
  // à la restauration — pas d'API de listage de clés). Best-effort.
  try{const idx=await sGet("state:fileindex",[]);
    if(!idx.includes(id))await sSet("state:fileindex",[...idx,id]);}catch{/* noop */}
}
export async function getFile(id){return await sGet("file:"+id,null);}
export function downloadDataUrl(name,dataUrl){const a=document.createElement("a");a.href=dataUrl;a.download=name||"datei";document.body.appendChild(a);a.click();a.remove();}

/** Visuel lisible pour les documents de démonstration (remplace les anciens PNG 1×1). */
export function demoPreviewDataUrl(titel="Dokument",untertitel="Vorschau",art="dokument"){
  const icon=art==="foto"?"📷":art==="beleg"?"🧾":"📄";
  const esc=(v)=>String(v).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0A1523"/><stop offset="1" stop-color="#223852"/></linearGradient></defs>
    <rect width="960" height="600" rx="28" fill="url(#g)"/><rect x="34" y="34" width="892" height="532" rx="22" fill="#fffaf0" stroke="#c29a4b" stroke-width="3"/>
    <text x="480" y="245" text-anchor="middle" font-size="92">${icon}</text>
    <text x="480" y="345" text-anchor="middle" font-family="Arial,sans-serif" font-size="42" font-weight="700" fill="#17263a">${esc(titel)}</text>
    <text x="480" y="402" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" fill="#6f6250">${esc(untertitel)}</text>
    <text x="480" y="505" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="5" fill="#9a7735">JOSAN COCKPIT · DEMO</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
