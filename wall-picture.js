export function addWallPicture(T,scene){
 // Gather the right curtain inside the window edge, clear of the side wall.
 const curtain=scene.getObjectByName('Right linen curtain');if(curtain){curtain.position.x=6.4;curtain.scale.x=.75}
 const group=new T.Group();group.name='Framed botanical study on right wall';group.position.set(8.86,6.8,-2.65);group.rotation.y=-Math.PI/2;scene.add(group);
 const wood=new T.MeshStandardMaterial({color:'#4e3522',roughness:.56});
 function box(w,h,d,x,y,z,m=wood){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh}
 box(1.5,2.15,.08,0,0,-.055);
 const canvas=document.createElement('canvas');canvas.width=600;canvas.height=900;const q=canvas.getContext('2d');q.fillStyle='#c7b88f';q.fillRect(0,0,600,900);
 let seed=89;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<15000;i++){q.fillStyle=i%2?'#65532c09':'#fff0c00b';q.fillRect(rnd()*600,rnd()*900,1+rnd()*3,1+rnd()*2)}
 q.strokeStyle='#7b6c49';q.lineWidth=1;q.strokeRect(28,28,544,844);q.fillStyle='#5c5136';q.font='18px Georgia';q.textAlign='center';q.fillText('BOTANICAL STUDIES',300,82);
 // Three hand-drawn fern fronds with uneven paired leaflets.
 for(const [bx,by,angle,length]of [[290,730,-.42,510],[305,740,.35,560],[300,745,.02,630]]){
  q.save();q.translate(bx,by);q.rotate(angle);q.strokeStyle='#625f3f';q.lineWidth=3;q.beginPath();q.moveTo(0,25);q.quadraticCurveTo(-12,-length*.5,18,-length);q.stroke();
  for(let i=0;i<23;i++){const t=(i+1)/24,y=-length*t,x=18*t*t;for(const side of [-1,1]){const leaf=(12+Math.sin(Math.PI*t)*65)*(1+(rnd()-.5)*.18);q.fillStyle=['#686b46','#77734b','#585f3c'][i%3];q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+side*leaf*.3,y-22,x+side*leaf,y-31,x+side*leaf,y-19);q.bezierCurveTo(x+side*leaf*.75,y-3,x+side*leaf*.2,y+3,x,y);q.fill()}}
  q.restore();
 }
 q.fillStyle='#5b5139';q.font='italic 27px Georgia';q.fillText('Dryopteris · Woodland fern',300,803);q.font='14px Georgia';q.fillText('FIELD COLLECTION   /   PLATE 07',300,839);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
 const art=new T.Mesh(new T.PlaneGeometry(1.31,1.96),new T.MeshStandardMaterial({map:texture,roughness:.95}));art.position.z=.003;group.add(art);
 for(const x of [-.72,.72])box(.07,2.15,.12,x,0,.015);for(const y of [-1.04,1.04])box(1.5,.07,.12,0,y,.015);
 group.scale.multiplyScalar(1.4);
 const left=group.clone(true);left.name='Framed mountain field study on left wall';left.position.set(-group.position.x,group.position.y,group.position.z);left.rotation.y=Math.PI/2;left.scale.copy(group.scale);scene.add(left);
 // A small optical correction keeps the frame centers level during desk-view parallax.
 const projectedRight=new T.Vector3();
 scene.userData.alignWallPictures=(camera,deskView)=>{
  left.position.y=group.position.y;if(!deskView)return;
  camera.updateMatrixWorld();projectedRight.copy(group.position).project(camera);
  const e=camera.matrixWorldInverse.elements,f=camera.projectionMatrix.elements[5],ndc=projectedRight.y;
  const x=left.position.x,z=left.position.z;
  const y=(-ndc*(e[2]*x+e[10]*z+e[14])-f*(e[1]*x+e[9]*z+e[13]))/(f*e[5]+ndc*e[6]);
  if(Number.isFinite(y))left.position.y=T.MathUtils.clamp(y,group.position.y-.12,group.position.y+.12);
 };
 const mountain=document.createElement('canvas');mountain.width=600;mountain.height=900;const m=mountain.getContext('2d');m.fillStyle='#c9bc98';m.fillRect(0,0,600,900);
 for(let i=0;i<12000;i++){m.fillStyle=i%2?'#6d57300a':'#fff5da14';m.fillRect(rnd()*600,rnd()*900,2,2)}
 m.strokeStyle='#7b6c49';m.lineWidth=1;m.strokeRect(28,28,544,844);m.textAlign='center';m.fillStyle='#514b39';m.font='21px Georgia';m.fillText('MOUNTAIN FIELD NOTES',300,90);
 for(let layer=0;layer<6;layer++){m.beginPath();m.moveTo(65,650+layer*23);for(let x=65;x<=535;x+=4){const y=400+layer*44-Math.sin(x*.014+layer*.6)*75-Math.sin(x*.033+layer*.4)*25;m.lineTo(x,y)}m.strokeStyle=['#a29270','#968768','#89795b','#7d7054','#706449','#625b43'][layer];m.lineWidth=2;m.stroke()}
 m.fillStyle='#696044';m.font='italic 26px Georgia';m.fillText('Ridges of the northern forest',300,785);m.font='15px Georgia';m.fillText('FIELD COLLECTION   /   PLATE 12',300,827);
 const mt=new T.CanvasTexture(mountain);mt.colorSpace=T.SRGBColorSpace;mt.anisotropy=8;
 const leftArt=left.children.find(o=>o.geometry?.type==='PlaneGeometry');leftArt.material=art.material.clone();leftArt.material.map=mt;
 return group;
}
