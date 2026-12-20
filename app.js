const $ = (id) => document.getElementById(id);
const STORE = "brown-ai-studio-v1";
const defaults = {
  characters: [
    {id:"chihuahua",name:"Chihuahua",identity:"Small light-brown Chihuahua",details:"Small light-brown Chihuahua. Keep the same coat colour, face and small body proportions in every scene."},
    {id:"bulldog",name:"Adult Bulldog",identity:"Muscular light-brown Bulldog with white chest patch",details:"Muscular adult light-brown Bulldog with a clear white chest patch. Broad build and expressive face. Keep the coat and chest marking consistent."},
    {id:"baby-bulldog",name:"Baby Bulldog",identity:"Smaller, younger light-brown Bulldog",details:"Smaller and visibly younger light-brown Bulldog. Preserve the same colour family and youthful proportions."}
  ],
  projects: [],
  settings: {serverUrl:"",workflowPath:"/prompt",connectionMode:"comfyui"}
};
let data = loadData();
let editCharacterId = null;
let uploadedMedia = [];
let installPrompt = null;

function loadData(){
  try { const saved = JSON.parse(localStorage.getItem(STORE)); return saved ? {...structuredClone(defaults),...saved} : structuredClone(defaults); }
  catch { return structuredClone(defaults); }
}
function saveData(){ localStorage.setItem(STORE, JSON.stringify(data)); }
function toast(message){ const el=$("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); }
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showView(name){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
  document.querySelectorAll(".nav-item").forEach(v=>v.classList.toggle("active",v.dataset.view===name));
  if(name==="characters") renderCharacters();
  if(name==="gallery") renderGallery();
  if(name==="settings") loadSettings();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
$("homeBtn").addEventListener("click",()=>showView("create"));

function renderCharacterChecks(){
  $("characterChecks").innerHTML=data.characters.map(c=>`<label class="character-check"><input type="checkbox" value="${escapeHtml(c.id)}" checked> ${escapeHtml(c.name)}</label>`).join("") || '<span class="muted">Add characters in Character library.</span>';
}
function renderCharacters(){
  $("characterList").innerHTML=data.characters.map(c=>`<article class="character-card"><h3>${escapeHtml(c.name)}</h3><p><b>${escapeHtml(c.identity)}</b><br>${escapeHtml(c.details)}</p><div class="card-actions"><button class="text-btn" data-edit="${escapeHtml(c.id)}">Edit</button><button class="danger-link" data-delete-char="${escapeHtml(c.id)}">Delete</button></div></article>`).join("") || '<p class="muted">No characters saved yet.</p>';
  document.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>openCharacterForm(b.dataset.edit)));
  document.querySelectorAll("[data-delete-char]").forEach(b=>b.addEventListener("click",()=>deleteCharacter(b.dataset.deleteChar)));
}
function openCharacterForm(id=null){
  editCharacterId=id;
  const c=data.characters.find(x=>x.id===id);
  $("characterFormTitle").textContent=c?"Edit character":"Add a character";
  $("charName").value=c?.name||"";$("charIdentity").value=c?.identity||"";$("charDetails").value=c?.details||"";
  $("characterForm").hidden=false;$("charName").focus();
}
function deleteCharacter(id){
  if(!confirm("Delete this character from your local library?"))return;
  data.characters=data.characters.filter(c=>c.id!==id);saveData();renderCharacters();renderCharacterChecks();toast("Character deleted");
}
$("addCharacterBtn").addEventListener("click",()=>openCharacterForm());
$("cancelCharacterBtn").addEventListener("click",()=>{$("characterForm").hidden=true;});
$("saveCharacterBtn").addEventListener("click",()=>{
  const name=$("charName").value.trim(),identity=$("charIdentity").value.trim(),details=$("charDetails").value.trim();
  if(!name||!identity){toast("Enter a name and short identity");return;}
  if(editCharacterId){const c=data.characters.find(x=>x.id===editCharacterId);Object.assign(c,{name,identity,details});}
  else data.characters.push({id:"char-"+Date.now(),name,identity,details});
  saveData();$("characterForm").hidden=true;renderCharacters();renderCharacterChecks();toast("Character saved on this device");
});
renderCharacterChecks();

function handleUpload(input,type){
  [...input.files].forEach(file=>uploadedMedia.push({name:file.name,type,size:file.size}));
  renderMedia();input.value="";
}
function renderMedia(){
  $("mediaList").innerHTML=uploadedMedia.map((m,i)=>`<span class="media-chip">${m.type==="image"?"▧":"▶"} ${escapeHtml(m.name)} <button data-remove-media="${i}" aria-label="Remove">×</button></span>`).join("");
  document.querySelectorAll("[data-remove-media]").forEach(b=>b.addEventListener("click",()=>{uploadedMedia.splice(Number(b.dataset.removeMedia),1);renderMedia();}));
}
$("imageInput").addEventListener("change",e=>handleUpload(e.target,"image"));
$("videoInput").addEventListener("change",e=>handleUpload(e.target,"video"));

$("ratio").addEventListener("change",()=>{$("previewRatio").textContent=$("ratio").value;});
$("duration").addEventListener("change",()=>{$("previewDuration").textContent=$("duration").value+" sec";});
$("clearPromptBtn").addEventListener("click",()=>{$("prompt").value="";});
$("enhanceBtn").addEventListener("click",()=>{
  const raw=$("prompt").value.trim();
  if(!raw){toast("Write a scene first");return;}
  $("prompt").value=`SUBJECT: ${[...document.querySelectorAll("#characterChecks input:checked")].map(x=>data.characters.find(c=>c.id===x.value)?.name).filter(Boolean).join(", ")||"Characters in the scene"}\nACTION: ${raw}\nLOCATION: Clearly describe the physical setting and object positions.\nCAMERA MOVEMENT: Stable cinematic framing; follow the main action without cutting away.\nVISUAL STYLE: ${$("style").value}.\nCONTINUITY: Actions happen in order. Show cause before effect. Preserve each character's appearance.`;
  toast("Prompt structured — review and edit it");
});

function selectedCharacters(){
  const ids=[...document.querySelectorAll("#characterChecks input:checked")].map(x=>x.value);
  return data.characters.filter(c=>ids.includes(c.id));
}
function buildProject(){
  const prompt=$("prompt").value.trim();
  if(!prompt){toast("Add a video description first");return null;}
  return {
    id:"project-"+Date.now(),
    title:prompt.split(/\n/)[0].slice(0,65)||"Untitled video project",
    createdAt:new Date().toISOString(),
    prompt,
    settings:{aspectRatio:$("ratio").value,durationSeconds:Number($("duration").value),visualStyle:$("style").value,audio:$("audio").value},
    characters:selectedCharacters(),
    references:uploadedMedia.map(m=>({...m})),
    status:"Brief prepared — waiting for AI engine"
  };
}
$("prepareBtn").addEventListener("click",()=>{
  const project=buildProject();if(!project)return;
  data.projects.unshift(project);saveData();
  $("projectJson").textContent=JSON.stringify(project,null,2);
  $("projectDialog").showModal();
});
function downloadText(filename,text,mime="application/json"){
  const blob=new Blob([text],{type:mime});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("downloadBriefBtn").addEventListener("click",()=>{
  const raw=$("projectJson").textContent;downloadText("brown-ai-video-project.json",raw);
});
$("closeDialog").addEventListener("click",()=>$("projectDialog").close());
$("doneDialogBtn").addEventListener("click",()=>$("projectDialog").close());

function renderGallery(){
  const list=$("galleryList");
  $("galleryEmpty").hidden=data.projects.length>0;
  list.innerHTML=data.projects.map(p=>`<article class="project-card"><div><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.prompt.slice(0,220))}</p><small>${new Date(p.createdAt).toLocaleString()} · ${escapeHtml(p.settings.aspectRatio)} · ${p.settings.durationSeconds}s · ${escapeHtml(p.status)}</small></div><div class="project-actions"><button class="text-btn" data-export="${escapeHtml(p.id)}">Export brief</button><button class="danger-link" data-delete-project="${escapeHtml(p.id)}">Delete</button></div></article>`).join("");
  document.querySelectorAll("[data-export]").forEach(b=>b.addEventListener("click",()=>{const p=data.projects.find(x=>x.id===b.dataset.export);downloadText("brown-ai-"+p.id+".json",JSON.stringify(p,null,2));}));
  document.querySelectorAll("[data-delete-project]").forEach(b=>b.addEventListener("click",()=>{if(confirm("Delete this project?")){data.projects=data.projects.filter(x=>x.id!==b.dataset.deleteProject);saveData();renderGallery();}}));
}
function loadSettings(){
  $("serverUrl").value=data.settings.serverUrl||"";$("workflowPath").value=data.settings.workflowPath||"/prompt";$("connectionMode").value=data.settings.connectionMode||"comfyui";
  $("connectionMessage").textContent=data.settings.serverUrl?"Saved server: "+data.settings.serverUrl:"No server URL saved.";
}
$("saveSettingsBtn").addEventListener("click",()=>{
  data.settings={serverUrl:$("serverUrl").value.trim().replace(/\/+$/,""),workflowPath:$("workflowPath").value.trim()||"/prompt",connectionMode:$("connectionMode").value};
  saveData();loadSettings();toast("Connection settings saved");
});
$("testConnectionBtn").addEventListener("click",async()=>{
  const url=$("serverUrl").value.trim().replace(/\/+$/,"");
  if(!url){$("connectionMessage").textContent="Enter a server URL first.";return;}
  $("connectionMessage").textContent="Testing server reachability…";
  try{
    const response=await fetch(url+"/system_stats",{method:"GET",mode:"cors"});
    $("connectionMessage").textContent=response.ok?"Server responded. This confirms reachability only; video workflow compatibility still needs integration.":"Server returned HTTP "+response.status+". Check its API and CORS settings.";
  }catch(e){$("connectionMessage").textContent="Could not reach the server from this browser. It may be offline or block browser CORS requests. "+e.message;}
});
$("clearDataBtn").addEventListener("click",()=>{
  if(!confirm("This deletes saved characters, projects and settings from this browser. Continue?"))return;
  localStorage.removeItem(STORE);data=structuredClone(defaults);saveData();renderCharacterChecks();renderCharacters();renderGallery();loadSettings();toast("Local studio data cleared");
});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("installBtn").hidden=true;});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
loadSettings();
