import {GLTFLoader} from './GLTFLoader.js';
import {applySurfaceTextures} from './surface-textures.js';
import {addDeskDetails} from './desk-details.js';
import {addWallPicture} from './wall-picture.js';

export function buildDrawerDesk(v){
 const {THREE:T,scene,wood}=v,desk=new T.Group();desk.name='Varnished long-grain plank writing desk with drawers';scene.add(desk);
 const timber=new T.MeshPhysicalMaterial({color:'#dac4a6',roughness:.7,metalness:0,envMapIntensity:1,clearcoat:.48,clearcoatRoughness:.26,normalScale:new T.Vector2(.32,.32)});
 timber.userData.deskGrain=true;
 const woodLoader=new T.TextureLoader();
 for(const [kind,slot]of [['diff','map'],['nor_gl','normalMap'],['rough','roughnessMap']]){
  const tex=woodLoader.load(`./textures/wood_table_001/${kind}.jpg`,()=>{timber.needsUpdate=true});tex.colorSpace=kind==='diff'?T.SRGBColorSpace:T.NoColorSpace;tex.anisotropy=16;timber[slot]=tex;
 }
 const dark=new T.MeshStandardMaterial({color:'#3a281c',roughness:.9}),metal=new T.MeshStandardMaterial({color:'#826b43',metalness:.7,roughness:.48});
 function box(w,h,d,m,x,y,z){const radius=Math.min(.035,h*.18,d*.16),shape=new T.Shape(),a=-w/2,b=-h/2;shape.moveTo(a+radius,b);shape.lineTo(a+w-radius,b);shape.quadraticCurveTo(a+w,b,a+w,b+radius);shape.lineTo(a+w,b+h-radius);shape.quadraticCurveTo(a+w,b+h,a+w-radius,b+h);shape.lineTo(a+radius,b+h);shape.quadraticCurveTo(a,b+h,a,b+h-radius);shape.lineTo(a,b+radius);shape.quadraticCurveTo(a,b,a+radius,b);const geometry=new T.ExtrudeGeometry(shape,{depth:d-2*radius,bevelEnabled:true,bevelSize:radius,bevelThickness:radius,bevelSegments:3,curveSegments:6,steps:1});geometry.scale(w/(w+2*radius),h/(h+2*radius),1);geometry.translate(0,0,-d/2+radius);const mesh=new T.Mesh(geometry,m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;desk.add(mesh);return mesh}
 // A continuous top keeps internal bevels from producing bright specular seams.
 // Board/grain variation comes from the scanned wood maps instead.
 box(14,.32,5.1,timber,0,3.09,-.2);
 box(13.7,.13,4.85,dark,0,2.88,-.2);
 for(const side of [-1,1]){
  const x=side*5.45;box(2.45,2.5,4.15,timber,x,1.55,-.25);box(2.6,.18,4.28,dark,x,.28,-.25);
  for(const dx of [-.95,.95])for(const z of [-1.95,1.5])box(.18,.3,.18,dark,x+dx,.15,z);
  for(let row=0;row<3;row++){
   const y=2.42-row*.77;box(2.18,.69,.13,timber,x,y,1.9);box(1.92,.46,.035,dark,x,y,1.975);box(1.84,.39,.045,timber,x,y,2.005);
   for(const dx of [-.32,.32])box(.065,.11,.12,metal,x+dx,y+.04,2.08);box(.7,.055,.08,metal,x,y+.04,2.15);
  }
 }
 box(7,.45,.15,timber,0,2.64,1.95);for(const x of [-2.1,2.1])box(.6,.06,.1,metal,x,2.65,2.08);
 // Grain follows the long axis. ExtrudeGeometry's default UVs otherwise stretch and clamp it.
 desk.traverse(o=>{if(!o.isMesh||!o.material.userData.deskGrain)return;const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,uv=o.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const x=p.getX(i)+o.position.x,y=p.getY(i)+o.position.y,z=p.getZ(i)+o.position.z;
   uv.setXY(i,Math.abs(n.getY(i))>.65?(z+2.75)/5.1:(3.25-y)/3.4,(x+7)/14);
  }uv.needsUpdate=true;
 });
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=768;const q=canvas.getContext('2d');let seed=91;const r=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<145;i++){const x=r()*2048,y=r()*768;q.strokeStyle=i%3?'#e4c99a38':'#28160c45';q.lineWidth=.5+r()*1.2;q.beginPath();q.moveTo(x,y);q.lineTo(x+5+r()*55,y+r()*2);q.stroke()}
 q.strokeStyle='#36241033';q.lineWidth=5;for(const [x,y]of [[245,510],[1720,480]]){q.beginPath();q.ellipse(x,y,55,32,-.1,0,Math.PI*1.8);q.stroke()}
 q.save();q.translate(1170,630);q.rotate(-.06);q.fillStyle='#a99c7330';q.fillRect(0,0,110,48);q.fillStyle='#52472f88';q.font='15px monospace';q.fillText('FIELD ARCHIVE',7,28);q.restore();
 const wear=new T.Mesh(new T.PlaneGeometry(14,5.1),new T.MeshStandardMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));wear.rotation.x=-Math.PI/2;wear.position.set(0,3.253,-.2);desk.add(wear);return desk;
}

export function upgradePrinterModel(printer,v){
 const {THREE:T}=v;
 for(const o of printer.group.children)if(o!==printer.sheet)o.visible=false;
 const shell=new T.Group();shell.name='Front-feed thermal receipt printer';printer.group.add(shell);
 const cream=new T.MeshStandardMaterial({color:'#c3b79d',roughness:.66}),dark=new T.MeshStandardMaterial({color:'#302e28',roughness:.75}),trim=new T.MeshStandardMaterial({color:'#847c68',metalness:.5,roughness:.4});
 function box(w,h,d,m,x,y,z){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;shell.add(mesh);return mesh}
 box(1.85,.57,1.48,cream,0,.66,-.04);box(1.85,.24,1.48,dark,0,.135,-.04);
 box(.43,.21,.12,cream,-.71,.39,.72);box(.43,.21,.12,cream,.71,.39,.72);
 box(1.03,.12,.055,dark,0,.43,.735);box(1.08,.025,.08,trim,0,.495,.77);
 box(1.85,.045,1.48,trim,0,.97,-.04);box(1.68,.035,1.29,cream,0,1.008,-.04);
 for(let i=0;i<8;i++)box(.045,.012,.3,dark,-.35+i*.1,1.032,-.28);
 const statusMaterial=new T.MeshBasicMaterial({color:'#8dba83'});
 box(.2,.018,.2,dark,.6,1.036,.4);const statusLight=box(.07,.025,.05,statusMaterial,.6,1.05,.2);statusLight.name='Receipt printer status light';
 for(const x of [-.66,.66])for(const z of [-.5,.48])box(.2,.04,.2,dark,x,.02,z);
 printer.sheet.geometry.dispose();printer.sheet.geometry=new T.PlaneGeometry(1.65,2.32,1,40);
 const old=printer.sheet.material;printer.sheet.material=new T.MeshStandardMaterial({map:old.map,transparent:true,alphaTest:.02,side:T.DoubleSide,roughness:.94,envMapIntensity:.25});old.dispose();
 const update=printer.update,positions=printer.sheet.geometry.attributes.position;
 // The fixed trailing edge starts at z=.79, exactly inside the front slot.
 // Feed length grows forward; a short curve drops the receipt gently to the desk.
 printer.update=(...args)=>{update(...args);const time=args[0]??performance.now();statusMaterial.color.set(printer.busy?(Math.floor(time/240)%2?'#ffd275':'#493d20'):'#8dba83');if(!printer.sheet.visible)return;for(let i=0;i<positions.count;i++){const distance=(1.16-positions.getY(i))*printer.sheet.scale.y;const u=Math.min(1,distance/.7);positions.setZ(i,.43-(.43-.025)*(u*u*(3-2*u))-.29)}positions.needsUpdate=true;printer.sheet.geometry.computeVertexNormals()};
}

export function addRoomWear(v){
 const {THREE:T,scene}=v;
 // Wall-to-wall low-pile carpet replaces the wood floor and overlapping loose rugs.
 const carpetCanvas=document.createElement('canvas');carpetCanvas.width=carpetCanvas.height=512;
 const carpetCtx=carpetCanvas.getContext('2d');carpetCtx.fillStyle='#71695b';carpetCtx.fillRect(0,0,512,512);
 let fiberSeed=127;const fiberRandom=()=>{fiberSeed=fiberSeed*16807%2147483647;return fiberSeed/2147483647};
 for(let i=0;i<62000;i++){const x=fiberRandom()*512,y=fiberRandom()*512;carpetCtx.fillStyle=fiberRandom()>.48?'rgba(199,186,158,.16)':'rgba(42,37,30,.18)';carpetCtx.fillRect(x,y,.6+fiberRandom(),1+fiberRandom()*2.2)}
 const carpetMap=new T.CanvasTexture(carpetCanvas);carpetMap.colorSpace=T.SRGBColorSpace;carpetMap.wrapS=carpetMap.wrapT=T.RepeatWrapping;carpetMap.repeat.set(12,18);carpetMap.anisotropy=8;
 const carpetBump=carpetMap.clone();carpetBump.colorSpace=T.NoColorSpace;carpetBump.needsUpdate=true;
 const carpetMat=new T.MeshStandardMaterial({map:carpetMap,bumpMap:carpetBump,bumpScale:.012,color:'#b6ad9b',roughness:1,metalness:0});
 // Dye belongs to the carpet albedo: it keeps the original fibers, lighting and shadows.
 carpetMat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 carpetWorldXZ;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncarpetWorldXZ=(modelMatrix*vec4(transformed,1.)).xz;');
  shader.fragmentShader=`varying vec2 carpetWorldXZ;
float carpetHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float carpetNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(carpetHash(i),carpetHash(i+vec2(1.,0.)),f.x),mix(carpetHash(i+vec2(0.,1.)),carpetHash(i+vec2(1.,1.)),f.x),f.y);}
float carpetDye(vec2 p,vec2 center,vec2 extent,float angle){vec2 d=p-center;d=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*d;vec2 warp=vec2(carpetNoise(p*3.1),carpetNoise(p*3.1+17.))- .5;d+=warp*.24;float r=length(d/extent);return (1.-smoothstep(.12,1.,r))*(.35+.65*carpetNoise(p*8.3));}
`+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec2 cp=carpetWorldXZ;
float dye=carpetDye(cp,vec2(-2.7,-.7),vec2(.85,.38),.5)*.2;
dye+=carpetDye(cp,vec2(.85,-.25),vec2(.63,.4),-.7)*.16;
dye+=carpetDye(cp,vec2(2.6,-1.),vec2(.55,.3),.3)*.13;
float traffic=exp(-pow((cp.x-.1)/1.3,2.)-pow((cp.y+.3)/2.7,2.));
float pileWear=traffic*(.45+.55*carpetNoise(cp*vec2(5.,1.2)));
diffuseColor.rgb*=vec3(1.)-vec3(.48,.53,.59)*min(dye,.24);
diffuseColor.rgb*=1.-pileWear*.045;
`);
 };
 carpetMat.customProgramCacheKey=()=> 'carpet-fiber-dye-v1';
 scene.traverse(o=>{if(!o.isMesh||o.geometry.type!=='BoxGeometry')return;const p=o.geometry.parameters;
  if(p.width===24&&p.height===.2){o.material=carpetMat;o.name='Wall-to-wall aged wool carpet'}
  if(p.width===10&&p.height===.035&&p.depth===7)o.visible=false;
 });
 const paper=new T.MeshStandardMaterial({color:'#c9ba94',roughness:1,side:T.DoubleSide});
 // Loose field sheets, rather than repeating a tidy pile.
 for(const [x,z,ry]of [[-3.5,3.4,.32],[2.4,4.2,-.25],[5.2,3.65,.5]]){
  const c=document.createElement('canvas');c.width=300;c.height=420;const q=c.getContext('2d');q.fillStyle='#d2c29d';q.fillRect(0,0,300,420);q.fillStyle='#625c4880';q.font='15px monospace';q.fillText('FIELD NOTES',24,38);for(let i=0;i<16;i++){q.fillRect(25,65+i*18,120+(i*37)%110,2)}
  const m=new T.Mesh(new T.PlaneGeometry(.68,.96),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:1,side:T.DoubleSide}));m.rotation.set(-Math.PI/2,0,ry);m.position.set(x,.025,z);m.receiveShadow=true;scene.add(m);
 }
 // Uneven clusters in the desk foreground: curled notes, torn scraps and a dropped envelope.
 const floorClutter=new T.Group();floorClutter.name='Scattered floor archive papers';floorClutter.position.set(0,.045,-4.2);floorClutter.scale.set(.85,1,1);scene.add(floorClutter);
 const sheetCanvas=document.createElement('canvas');sheetCanvas.width=256;sheetCanvas.height=360;
 const sc=sheetCanvas.getContext('2d');sc.fillStyle='#c6b99c';sc.fillRect(0,0,256,360);
 sc.fillStyle='#706653';sc.font='13px monospace';sc.fillText('ARCHIVE / FIELD RECORD',20,30);
 for(let i=0;i<17;i++){sc.globalAlpha=.25+(i%3)*.08;sc.fillRect(20,55+i*16,100+(i*43)%110,2)}sc.globalAlpha=1;
 const noteTexture=new T.CanvasTexture(sheetCanvas);noteTexture.colorSpace=T.SRGBColorSpace;
 const noteMat=new T.MeshStandardMaterial({map:noteTexture,roughness:1,side:T.DoubleSide});
 for(const [x,z,yaw,width,height]of [[-2.3,3.7,-.48,.75,1.03],[-1.8,4.35,.7,.62,.85],[1.35,3.5,.3,.8,1.1],[1.7,3.9,-.32,.66,.9],[-3.05,5.15,.16,.56,.78],[2.9,5.1,-.65,.72,.98]]){
  const geo=new T.PlaneGeometry(width,height,6,8),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const u=p.getX(i)/width+.5,t=p.getY(i)/height+.5;p.setZ(i,.045*Math.pow(u,5)+.025*Math.pow(1-t,7))}geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,noteMat);mesh.rotation.set(-Math.PI/2,0,yaw);mesh.position.set(x,.032,z);mesh.castShadow=mesh.receiveShadow=true;floorClutter.add(mesh);
 }
 let litterSeed=83;const litterRandom=()=>{litterSeed=litterSeed*16807%2147483647;return litterSeed/2147483647};
 const scrapMats=['#bdac8b','#a59575','#d1c3a6'].map(color=>new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide}));
 for(let i=0;i<26;i++){
  const w=.05+litterRandom()*.14,h=.06+litterRandom()*.2,shape=new T.Shape();
  shape.moveTo(-w/2,-h/2);shape.lineTo(w*.4,-h*.35);shape.lineTo(w/2,h*.25);shape.lineTo(-w*.15,h/2);shape.lineTo(-w*.45,h*.1);shape.closePath();
  const mesh=new T.Mesh(new T.ShapeGeometry(shape),scrapMats[i%3]);mesh.rotation.set(-Math.PI/2+(litterRandom()-.5)*.12,0,litterRandom()*Math.PI*2);
  mesh.position.set(-3.8+litterRandom()*7,.036,2.8+litterRandom()*3.1);mesh.receiveShadow=true;floorClutter.add(mesh);
 }
 const envelope=new T.Mesh(new T.PlaneGeometry(.82,.43),paper);envelope.rotation.set(-Math.PI/2,0,-.28);envelope.position.set(-.65,.028,4.9);envelope.receiveShadow=true;floorClutter.add(envelope);
 const flap=new T.BufferGeometry();flap.setAttribute('position',new T.Float32BufferAttribute([-.4,.2,.002,.4,.2,.002,0,-.08,.009],3));flap.computeVertexNormals();const flapMesh=new T.Mesh(flap,scrapMats[1]);envelope.add(flapMesh);
 const stain=document.createElement('canvas');stain.width=stain.height=256;const q=stain.getContext('2d');const g=q.createRadialGradient(128,128,8,128,128,125);g.addColorStop(0,'#35271923');g.addColorStop(.6,'#35271912');g.addColorStop(1,'#35271900');q.fillStyle=g;q.fillRect(0,0,256,256);
 const grime=new T.MeshBasicMaterial({map:new T.CanvasTexture(stain),transparent:true,depthWrite:false});
 // No floating stain decals: irregular discoloration is evaluated on the carpet itself.
 // A faded woven rug in the foreground, visible from the desk camera.
 const rug=document.createElement('canvas');rug.width=1024;rug.height=512;const a=rug.getContext('2d');a.fillStyle='#655847';a.fillRect(0,0,1024,512);a.strokeStyle='#a48b65';a.lineWidth=14;a.strokeRect(25,25,974,462);a.lineWidth=2;
 for(let x=0;x<1024;x+=5){a.strokeStyle=x%10?'#c6b18b20':'#1f191322';a.beginPath();a.moveTo(x,0);a.lineTo(x,512);a.stroke()}
 a.strokeStyle='#aa92644a';for(let x=100;x<1000;x+=145)for(let y=100;y<500;y+=130){a.beginPath();a.moveTo(x,y-35);a.lineTo(x+40,y);a.lineTo(x,y+35);a.lineTo(x-40,y);a.closePath();a.stroke()}
 // Pull both overlapping mats toward the viewer and keep decals above their surfaces.
 scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'){const p=o.geometry.parameters;if(p.width===10&&p.height===.035&&p.depth===7)o.position.z=8.8}});
 for(const [x,y,r]of [[310,180,65],[680,330,90],[530,220,45]]){const dirt=a.createRadialGradient(x,y,0,x,y,r);dirt.addColorStop(0,'#241b1660');dirt.addColorStop(.6,'#33281f26');dirt.addColorStop(1,'#33281f00');a.fillStyle=dirt;a.fillRect(x-r,y-r,r*2,r*2)}
 // No extra mat: the room now has one continuous carpet surface.
 // A few faint, imperfect sole marks; low contrast keeps the floor from looking staged.
 const sole=document.createElement('canvas');sole.width=128;sole.height=256;const f=sole.getContext('2d');f.fillStyle='#30241625';f.beginPath();f.ellipse(64,88,35,67,-.1,0,Math.PI*2);f.fill();f.beginPath();f.ellipse(65,204,28,31,0,0,Math.PI*2);f.fill();f.globalCompositeOperation='destination-out';for(let y=30;y<240;y+=16)f.fillRect(20,y,90,4);
 const footprintMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(sole),transparent:true,depthWrite:false});for(let i=0;i<6;i++){const m=new T.Mesh(new T.PlaneGeometry(.38,.75),footprintMat);m.rotation.set(-Math.PI/2,0,(i%2?.12:-.1));m.position.set(1.3+(i%2)*.45,.052,3.8+i*.48);scene.add(m)}
 // Faded wallpaper only on solid side and back walls; the window opening remains clear.
 const wall=document.createElement('canvas');wall.width=512;wall.height=1024;const w=wall.getContext('2d');w.fillStyle='#a08b6a';w.fillRect(0,0,512,1024);for(let x=0;x<512;x+=64){w.fillStyle='#746b5319';w.fillRect(x,0,2,1024);for(let y=45;y<1024;y+=110){w.strokeStyle='#6d654629';w.beginPath();w.ellipse(x+30,y,12,21,0,0,Math.PI*2);w.stroke()}}
 for(let i=0;i<20;i++){const x=(i*137)%512,y=(i*227)%1024,gr=w.createRadialGradient(x,y,0,x,y,30+(i%4)*24);gr.addColorStop(0,'#59462620');gr.addColorStop(1,'#59462600');w.fillStyle=gr;w.fillRect(0,0,512,1024)}
 const texture=new T.CanvasTexture(wall);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(4,1);
 scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'){const p=o.geometry.parameters;if(p.height>=10&&(p.width===.2||p.depth===.25&&(o.position.z===16||o.position.z===-6))){o.material=new T.MeshStandardMaterial({map:texture,color:'#b4a184',roughness:1})}}});
 applySurfaceTextures(T,scene);
 addDeskDetails(T,scene);
 addWallPicture(T,scene);
}
