import {outcomeMedia} from './outcome-media.js';
import {upgradePrinterModel} from './lived-in-room.js';
import {addTelephone} from './telephone.js';
import {cases} from './cases-data.js';
import {createPrinter} from './printer.js';

// Case artwork is supplied by the project owner; buttons use the artwork's coordinates.
export function buildArchive(v){
 const {THREE:T,scene,camera,renderer,doc,setMode,getMode,toast}=v;
 const css=document.createElement('link');css.rel='stylesheet';css.href='./archive.css';document.head.append(css);
 doc.visible=false;v.archiveActive=true;v.monitor.position.x=-2.15;v.keyboard.position.x=-2.15;addTelephone(T,scene);
 // Remove the former loose paper stack beneath the new rack.
 scene.children.filter(o=>o.isMesh&&o.position.x>3.15&&o.position.x<3.25&&Math.abs(o.position.z-.35)<.02).forEach(o=>o.visible=false);
 const loader=new T.TextureLoader(), images=new Map();
 function preload(url){if(images.has(url))return images.get(url);const p=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url});images.set(url,p);return p}
 for(const c of cases)for(const url of Object.values(c.assets))preload(url).catch(()=>{});
 const panel=document.createElement('section');panel.id='archiveReader';panel.hidden=true;panel.setAttribute('aria-label','Ecological intervention archive');panel.innerHTML='<button class="archiveClose">Close archive · ESC</button><div class="archiveSheet"><img class="archiveImage" alt=""><img class="archiveImageGlow" alt="" aria-hidden="true"><div class="archiveButtons"></div></div><div class="archiveCaption"></div><div class="archiveTools"></div>';document.body.append(panel);
 const sheet=panel.querySelector('.archiveSheet'),art=panel.querySelector('.archiveImage'),buttons=panel.querySelector('.archiveButtons'),tools=panel.querySelector('.archiveTools'),caption=panel.querySelector('.archiveCaption');
 let selected=null,stage='overview',decision=null,signature=null,hasInk=false,sequence=0,record=null,printPromise=null,completing=false,printedArtwork=null;
 const pending=new Map();
 function readRecord(id){try{return JSON.parse(localStorage.getItem('stillwood-case-'+id)||'null')}catch{return null}}
 function hotspot(label,x,y,w,h,fn){
  const b=document.createElement('button');b.className='archiveHotspot archiveRealButton';b.title=label;b.setAttribute('aria-label',label);
  const title=label.split(' / ')[0];b.textContent=title==='Print archive'?'PRINT':title==='Confirm signature'?'Confirm':title;b.dataset.action=title==='Print archive'?'PRINT':'review';
  b.dataset.tone=/Reject|Withdraw/.test(title)?'reject':/Approve|Accept/.test(title)?'approve':'neutral';
  Object.assign(b.style,{left:(x+w/2)+'%',top:(y+h/2)+'%'});
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{await fn()}finally{b.disabled=false}};buttons.append(b);return b;
 }

 function tool(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;tools.append(b);return b}
 function close(){panel.hidden=true;sequence++;setMode('room')}
 panel.querySelector('.archiveClose').onclick=close;
 panel.onclick=e=>{if(stage==='printed'&&e.target===panel)close()};
 addEventListener('keydown',e=>{if(panel.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.stopImmediatePropagation();e.preventDefault()}},true);
 async function show(next){
  stage=next;panel.classList.toggle('printedPreview',next==='printed');const token=++sequence;buttons.replaceChildren();tools.replaceChildren();sheet.querySelectorAll('canvas,.signatureClear,.resultSignature,.caseEditorial,.caseWorkflow').forEach(el=>el.remove());
  let key=next==='result'?'stamp'+decision[0].toUpperCase()+decision.slice(1):next;
  caption.textContent=`CASE ${String(selected.id).padStart(3,'0')} · ${selected.title}`;
  try{const img=await preload(next==='printed'?printedArtwork:selected.assets[key]);if(token!==sequence)return;art.src=img.src;const glowImage=sheet.querySelector('.archiveImageGlow');if(glowImage)glowImage.src=img.src;art.alt=selected.title+' — '+next;sheet.classList.toggle('landscape',!['overview','archive','printed'].includes(next));sheet.style.aspectRatio=img.naturalWidth+'/'+img.naturalHeight;sheet.style.setProperty('--archive-aspect',String(img.naturalWidth/img.naturalHeight));sheet.classList.remove('editorial','workflow');sheet.classList.add('originalArtwork');art.style.visibility='visible';
  }catch{toast('Could not load the archive image. Please refresh.');return}
  if(next==='overview')hotspot('Review proposal',8.5,89,34,5,()=>show('action'));
  if(next==='action'){hotspot('Approve',19.5,77,23,16,()=>show('risks'));hotspot('Reject',52,77,23,16,()=>choose('rejected'))}
  if(next==='risks'){hotspot('Withdraw approval',20,75,29,19,()=>choose('withdrawn'));hotspot('Accept risk',52,75,27,19,()=>choose('approved'))}
  if(['withdrawn','approved','rejected'].includes(next))hotspot('Sign here',63,70,20,20,()=>show('sign'));
  if(next==='sign')setupSignature();
  if(next==='result'){
   const im=document.createElement('img');im.className='resultSignature';im.src=signature;im.alt='Your signature';sheet.append(im);
   hotspot('Print archive',42,84,16,10,startPrint);
  }
  if(next==='archive'){hotspot('Return to archive',8,88,39,6,close);tool('Review again',()=>open(selected));tool('Print archive',startPrint);tool('Download decision PDF',()=>downloadRecord());tool('View signed result',()=>show('result'))}
 }
 function choose(value){decision=value;show(value)}
 function setupSignature(){
  const canvas=document.createElement('canvas');canvas.id='archiveSignature';canvas.width=1400;canvas.height=360;canvas.setAttribute('aria-label','Write your signature here');sheet.append(canvas);const q=canvas.getContext('2d');q.strokeStyle='#302a20';q.lineWidth=4;q.lineCap=q.lineJoin='round';hasInk=false;let drawing=false;
  const point=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)/b.width*canvas.width,(e.clientY-b.top)/b.height*canvas.height]};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drawing=true;q.beginPath();q.moveTo(...point(e))};canvas.onpointermove=e=>{if(!drawing)return;hasInk=true;q.lineTo(...point(e));q.stroke()};canvas.onpointerup=canvas.onpointercancel=()=>drawing=false;
  const clear=document.createElement('button');clear.className='signatureClear';clear.textContent='Clear signature';clear.onclick=()=>{q.clearRect(0,0,1400,360);hasInk=false};sheet.append(clear);
  hotspot('Confirm signature',80,77,15,17,async()=>{if(!hasInk){toast('Please sign before confirming');return}if(printer.busy||completing){toast('The printer is busy. Please wait.');return}signature=canvas.toDataURL('image/png');completing=true;try{await complete()}catch(e){toast('Could not confirm signature: '+e.message)}finally{completing=false}});
 }
 const printer=createPrinter({THREE:T,scene,renderer,position:[4.05,3.25,-.12]});printer.group.scale.setScalar(.78);printer.group.name='Ecological archive printer';upgradePrinterModel(printer,v);
 async function makeArtwork(c,d){const image=await preload(outcomeMedia[c.id][d].receipt);const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;canvas.getContext('2d').drawImage(image,0,0);return canvas}
 async function complete(){
  const c=selected,d=decision,sig=signature;v.playOutcome?.(outcomeMedia[c.id][d].video,c.title,d);const artwork=await makeArtwork(c,d,sig);record={id:c.id,decision:d,signature:sig,date:new Date().toISOString()};
  try{localStorage.setItem('stillwood-case-'+c.id,JSON.stringify(record))}catch{toast('Browser storage is unavailable. You can still print this result.')}
  pending.set(c.id,{...record,artwork});updateFolder(c.id,d);
  if(selected!==c)return;
  show('result');toast('Signature confirmed. Select PRINT to print your receipt.');
 }
 async function startPrint(){
  if(printer.busy){toast('Printing in progress. Please wait.');return}
  const c=selected,r=pending.get(c.id)||readRecord(c.id);if(!r){toast('Please complete your signature first');return}
  const artwork=r.artwork||await makeArtwork(c,r.decision,r.signature);
  printPromise=printer.print({title:`CASE ${String(c.id).padStart(3,'0')} — ${c.title}`,date:r.date.slice(0,10),body:`Decision: ${r.decision.toUpperCase()}\nSigned and recorded.\n${r.date}`,artwork:artwork.toDataURL('image/png'),artworkCanvas:artwork},{download:false}).then(()=>toast('Receipt ready. Click to enlarge · ESC to return')).catch(e=>toast('Printing failed: '+e.message));
  panel.hidden=true;sequence++;setMode('printing');toast('Printing…');
 }

 async function downloadRecord(){if(!selected)return;let r=pending.get(selected.id)||readRecord(selected.id);if(!r)return;const artwork=r.artwork||await makeArtwork(selected,r.decision,r.signature);try{await printer.downloadPDF({title:selected.title,date:r.date.slice(0,10),body:'Signed decision',artwork:artwork.toDataURL('image/png')})}catch(e){toast('PDF download failed: '+e.message)}}
 function openPrinted(job){const id=Number(job.title.match(/CASE (\d+)/)?.[1]);selected=cases.find(c=>c.id===id);if(!selected||!job.artwork)return;printedArtwork=job.artwork;setMode('archive');panel.hidden=false;show('printed')}
 function open(c,viewCompleted=false){v.resetOutcome?.();selected=c;record=readRecord(c.id);decision=viewCompleted?record?.decision||null:null;signature=viewCompleted?record?.signature||null:null;hasInk=false;setMode('archive');panel.hidden=false;show(viewCompleted&&record?'archive':'overview')}
 // Low leaning envelopes on three stepped supports keep all covers exposed.
 const rack=new T.Group();rack.position.set(1.4,3.27,.15);rack.scale.setScalar(.71);scene.add(rack);const hitMeshes=[],folderLabels=new Map();let folderPaper=null;
 const material=new T.MeshStandardMaterial({color:'#b89459',roughness:.86});const brass=new T.MeshStandardMaterial({color:'#94713d',roughness:.33,metalness:.72});
 function box(w,h,d,m,x,y,z,parent=rack){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 const standMaterial=new T.MeshStandardMaterial({color:"#57442c",roughness:.94});
 box(3.35,.045,3.55,standMaterial,0,.0225,.2);
 for(let i=0;i<3;i++){const h=.06+i*.4;box(2.8,h,.82,standMaterial,(i-1)*.32,h/2,1.3-i*1.2);box(2.8,.065,.08,brass,(i-1)*.32,h+.018,1.68-i*1.2);}
 for(let i=2;i>=0;i--){const c=cases[i],g=new T.Group();g.name="Archive envelope CASE 00"+c.id;g.position.set((i-1)*.32,.065+i*.4,1.65-i*1.2);g.scale.setScalar(.92);g.rotation.x=-Math.PI/4;g.rotation.z=[-.018,.012,-.01][i];rack.add(g);const folderMat=material.clone();folderMat.color.set(['#bea271','#a88b62','#c5b28c'][i]);const tabX=[-.73,0,.73][i];
  const cover=box([2.65,2.57,2.69][i],1.2,.035,folderMat,0,.6,0,g);hitMeshes.push(cover);cover.userData.caseId=c.id;
  box(2.56,1.14,.025,new T.MeshStandardMaterial({color:'#e2cf9d',roughness:1}),0,.62,-.028,g);
  const tab=box([1.05,.86,1.12][i],.2,.035,folderMat,tabX,1.28,0,g);tab.userData.caseId=c.id;hitMeshes.push(tab);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=600;const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const label=new T.Mesh(new T.PlaneGeometry(2.56,1.14),new T.MeshStandardMaterial({map:tex,roughness:1}));label.position.set(0,.6,.02);g.add(label);label.userData.caseId=c.id;hitMeshes.push(label);folderLabels.set(c.id,{canvas,tex});updateFolder(c.id,readRecord(c.id)?.decision);
  const tc=document.createElement('canvas');tc.width=512;tc.height=128;const tq=tc.getContext('2d');tq.fillStyle=['#bea271','#a88b62','#c5b28c'][i];tq.fillRect(0,0,512,128);tq.fillStyle='#352b1d';tq.font=['bold 62px Georgia','62px monospace','italic 66px Caveat, cursive'][i];tq.fillText('CASE 00'+c.id,24,90);const tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;const tp=new T.Mesh(new T.PlaneGeometry(1.01,.18),new T.MeshStandardMaterial({map:tt,roughness:1}));tp.position.set(tabX,1.28,.02);g.add(tp);tp.userData.caseId=c.id;hitMeshes.push(tp);
 }
 preload("./cases/folder-paper-ai.png").then(im=>{folderPaper=im;for(const c of cases)updateFolder(c.id,readRecord(c.id)?.decision)}).catch(()=>{});
 function updateFolder(id,state){const f=folderLabels.get(id);if(!f)return;const q=f.canvas.getContext('2d');q.fillStyle='#c3a16a';q.fillRect(0,0,1024,600);let seed=42;for(let i=0;i<18000;i++){seed=(seed*16807)%2147483647;const x=seed%1024;seed=(seed*16807)%2147483647;q.fillStyle=i%2?'#5d42170a':'#fff1c112';q.fillRect(x,seed%600,2,2)}if(folderPaper)q.drawImage(folderPaper,0,0,1024,600);q.fillStyle=['#d8bd8d25','#57412932','#eee2bc35'][id-1];q.fillRect(0,0,1024,600);q.strokeStyle='#80613a';q.strokeRect(20,20,984,560);q.beginPath();q.moveTo(20,580);q.lineTo(512,310);q.lineTo(1004,580);q.stroke();q.fillStyle='#3d3020';q.font=['bold 50px Georgia','46px monospace','58px Caveat, cursive'][id-1];q.fillText(cases[id-1].title,60,155,900);q.font='25px monospace';q.fillText('ECOLOGICAL INTERVENTION ARCHIVE',60,235);q.fillText(state?state.toUpperCase():'PENDING REVIEW',60,290);f.tex.needsUpdate=true}
 const ray=new T.Raycaster(),pointer=new T.Vector2();
 function cast(e){pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(pointer,camera)}
 // Capture before the legacy object actions so hidden paper cannot intercept a folder.
 v.handleArchiveClick=e=>{cast(e);const job=printer.pickPaper(ray);if(job){e.stopImmediatePropagation();openPrinted(job);return true}const h=ray.intersectObjects(hitMeshes)[0];if(h){e.stopImmediatePropagation();open(cases[h.object.userData.caseId-1]);return true}return false};
 renderer.domElement.addEventListener('pointermove',e=>{if(!panel.hidden)return;cast(e);const paperHit=printer.pickPaper(ray);const hit=ray.intersectObjects(hitMeshes)[0];if(paperHit||hit){const hint=document.querySelector('#objectHint');hint.textContent=paperHit?'Receipt · Click to enlarge':'CASE 00'+hit.object.userData.caseId+' · Click to open archive';hint.style.opacity=1;renderer.domElement.style.cursor='pointer'}},false);
 return()=>{printer.update();if(!panel.hidden&&getMode()!=='archive')close()};
}
