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
export async function saveFile(id,f){await sSet("file:"+id,f);}
export async function getFile(id){return await sGet("file:"+id,null);}
export function downloadDataUrl(name,dataUrl){const a=document.createElement("a");a.href=dataUrl;a.download=name||"datei";document.body.appendChild(a);a.click();a.remove();}
