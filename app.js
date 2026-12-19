const SYSTEMS = [
["PlayStation","PS"],["PlayStation 2","PS2"],["PSP","PSP"],["PS Vita","VITA"],
["NES","NES"],["SNES","SNES"],["Nintendo 64","N64"],["GameCube","GC"],["Wii","WII"],
["Nintendo DS","DS"],["Nintendo 3DS","3DS"],["Game Boy","GB"],["Game Boy Advance","GBA"],
["Sega","SEGA"],["Dreamcast","DC"],["Arcade","8-BIT"],["Other","GAME"]
];
const KEY="retrohub.games.v1", BACKUP_KEY="retrohub.backups.v1";
let games=load(KEY,[]), backups=load(BACKUP_KEY,[]), activeFilter="All", style="PlayStation";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function load(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function save(){localStorage.setItem(KEY,JSON.stringify(games));localStorage.setItem(BACKUP_KEY,JSON.stringify(backups));render()}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function initials(consoleName){return (SYSTEMS.find(x=>x[0]===consoleName)||["","▣"])[1]}
function switchView(name){$$(".view").forEach(v=>v.classList.toggle("active",v.id===name));$$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.view===name));if(name==="library")renderLibrary();if(name==="saves")renderBackups();window.scrollTo({top:0,behavior:"smooth"})}
$$(".tab").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.go)));
function render(){
  $("#gameCount").textContent=games.length;$("#systemCount").textContent=new Set(games.map(g=>g.console)).size;$("#favCount").textContent=games.filter(g=>g.favorite).length;
  const recent=games.slice(-4).reverse();$("#recentGames").classList.toggle("empty",!recent.length);
  $("#recentGames").innerHTML=recent.length?recent.map(gameRow).join(""):"Your collection starts here. Add a game in Library.";
  renderLibrary();renderBackups();bindRows();
}
function gameRow(g){return `<div class="game-row"><div class="game-icon">${escapeHTML(initials(g.console))}</div><div class="game-info"><b>${escapeHTML(g.title)}</b><small>${escapeHTML(g.console)}${g.genre?" · "+escapeHTML(g.genre):""}</small></div><button class="icon-btn ${g.favorite?"fav":""}" data-fav="${g.id}" aria-label="Toggle favorite">${g.favorite?"♥":"♡"}</button><button class="icon-btn" data-delete="${g.id}" aria-label="Delete game">⋯</button></div>`}
function renderLibrary(){
  const q=($("#search")?.value||"").toLowerCase();
  const list=games.filter(g=>(activeFilter==="All"||g.family===activeFilter)&&(`${g.title} ${g.console} ${g.genre}`.toLowerCase().includes(q)));
  $("#filters").innerHTML=["All","PlayStation","Nintendo","Sega","Arcade","Other"].map(f=>`<button class="filter ${f===activeFilter?"active":""}" data-filter="${f}">${f}</button>`).join("");
  $("#filters").querySelectorAll("button").forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;renderLibrary()});
  $("#gameList").classList.toggle("empty",!list.length);$("#gameList").innerHTML=list.length?list.map(gameRow).join(""):"No matching games. Add a title or try another search.";
  bindRows();
}
function bindRows(){
  $$("[data-fav]").forEach(b=>b.onclick=()=>{const g=games.find(x=>x.id===b.dataset.fav);if(g){g.favorite=!g.favorite;save()}});
  $$("[data-delete]").forEach(b=>b.onclick=()=>{const g=games.find(x=>x.id===b.dataset.delete);if(g&&confirm(`Remove ${g.title} from your organizer?`)){games=games.filter(x=>x.id!==g.id);save()}});
}
$("#search").addEventListener("input",renderLibrary);
SYSTEMS.forEach(s=>$("#gameConsole").add(new Option(s[0],s[0])));
$("#addGameBtn").onclick=()=>$("#gameDialog").showModal();
$("#gameForm").addEventListener("submit",e=>{e.preventDefault();const title=$("#gameTitle").value.trim();if(!title)return;const consoleName=$("#gameConsole").value;const family=consoleName.startsWith("PlayStation")||consoleName.startsWith("PS")?"PlayStation":["NES","SNES","Nintendo 64","GameCube","Wii","Nintendo DS","Nintendo 3DS","Game Boy","Game Boy Advance"].includes(consoleName)?"Nintendo":["Sega","Dreamcast"].includes(consoleName)?"Sega":consoleName==="Arcade"?"Arcade":"Other";games.push({id:crypto.randomUUID(),title,console:consoleName,family,genre:$("#gameGenre").value.trim(),notes:$("#gameNotes").value.trim(),favorite:false,added:Date.now()});$("#gameForm").reset();$("#gameDialog").close();save()});
$("#stylePicker").querySelectorAll("button").forEach(b=>b.onclick=()=>{style=b.dataset.style;$("#stylePicker").querySelectorAll("button").forEach(x=>x.classList.toggle("selected",x===b));$("#controllerName").textContent=style.toUpperCase()+" LAYOUT";$("#controller").dataset.style=style});
$$("[data-preset]").forEach(b=>b.onclick=()=>{$("#presetStatus").textContent="Current preset: "+b.dataset.preset;$$("[data-preset]").forEach(x=>x.style.borderColor=x===b?"var(--cyan)":"#293653")});
$("#saveInput").addEventListener("change",async e=>{for(const file of e.target.files){const id=crypto.randomUUID();const buffer=await file.arrayBuffer();const bytes=Array.from(new Uint8Array(buffer));backups.unshift({id,name:file.name,size:file.size,type:file.type||"application/octet-stream",data:bytes,added:Date.now()})}try{save()}catch(err){alert("Storage limit reached. Try importing a smaller save file or exporting backups to Files.");}e.target.value=""});
function renderBackups(){
  $("#backupCount").textContent=backups.length+" FILE"+(backups.length===1?"":"S");
  const el=$("#backupList");el.classList.toggle("empty",!backups.length);
  el.innerHTML=backups.length?backups.map(b=>`<div class="game-row"><div class="game-icon">▣</div><div class="game-info"><b>${escapeHTML(b.name)}</b><small>${formatBytes(b.size)} · ${new Date(b.added).toLocaleDateString()}</small></div><button class="icon-btn" data-export="${b.id}" aria-label="Export backup">⇩</button><button class="icon-btn" data-remove-backup="${b.id}" aria-label="Remove backup">×</button></div>`).join(""):"No backups stored yet.";
  $$("[data-export]").forEach(btn=>btn.onclick=()=>{const b=backups.find(x=>x.id===btn.dataset.export);if(!b)return;const blob=new Blob([new Uint8Array(b.data)],{type:b.type});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=b.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  $$("[data-remove-backup]").forEach(btn=>btn.onclick=()=>{if(confirm("Delete this local backup?")){backups=backups.filter(x=>x.id!==btn.dataset.removeBackup);save()}});
}
function formatBytes(n){if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";return (n/1048576).toFixed(1)+" MB"}
function network(){const online=navigator.onLine;$("#netStatus").textContent=online?"READY":"OFFLINE";$("#netStatus").previousElementSibling.style.background=online?"#52efae":"#ffbd69"}
window.addEventListener("online",network);window.addEventListener("offline",network);network();render();
if("serviceWorker"in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
