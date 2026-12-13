// Small, original desk props; the center rack and printer feed remain clear.
export function addDeskDetails(T,scene){
 const root=new T.Group();root.name='Everyday desk stationery';scene.add(root);
 const metal=new T.MeshStandardMaterial({color:'#796544',metalness:.78,roughness:.32});
 const ink=new T.MeshStandardMaterial({color:'#24251f',roughness:.48});
 function mesh(geometry,material,parent=root){const o=new T.Mesh(geometry,material);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function wire(points,radius,material,parent){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(new T.TubeGeometry(curve,40,radius,8,false),material,parent)}
 // Squared tortoiseshell-style frames, laid flat with temples folded inward.
 const glasses=new T.Group();glasses.name='Dark square reading glasses';glasses.position.set(5.85,3.382,-.83);glasses.rotation.y=-.18;root.add(glasses);
 const acetate=new T.MeshPhysicalMaterial({color:'#392719',roughness:.3,clearcoat:.6,clearcoatRoughness:.22});
 function frameShape(w,h,r){const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s}
 for(const x of [-.215,.215]){
  const shape=frameShape(.37,.275,.065);shape.holes.push(new T.Path(frameShape(.315,.22,.05).getPoints(32).reverse()));
  const rim=mesh(new T.ExtrudeGeometry(shape,{depth:.022,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:2,steps:1}),acetate,glasses);rim.rotation.x=-Math.PI/2;rim.position.x=x;
  const lens=mesh(new T.ShapeGeometry(frameShape(.312,.217,.05)),new T.MeshPhysicalMaterial({color:'#b7c4bb',transparent:true,opacity:.06,roughness:.2,metalness:0,clearcoat:.4,side:T.DoubleSide,depthWrite:false}),glasses);lens.rotation.x=-Math.PI/2;lens.position.set(x,.012,0);
 }
 wire([[-.04,0,.01],[0,.035,-.01],[.04,0,.01]],.011,metal,glasses);
 wire([[-.39,0,0],[-.41,.03,-.13],[-.1,.035,-.29],[.2,.03,-.23]],.009,metal,glasses);
 wire([[.39,0,0],[.41,.045,-.11],[.15,.06,-.28],[-.18,.055,-.24]],.009,metal,glasses);
 // Hollow ceramic pen cup, with an inner lip instead of a solid capped cylinder.
 const cup=new T.Group();cup.name='Ceramic pencil holder';cup.position.set(-6.15,3.25,-.4);root.add(cup);
 const ceramic=new T.MeshPhysicalMaterial({color:'#9b947b',roughness:.56,clearcoat:.18,clearcoatRoughness:.35});
 const profile=[[0,0],[.2,0],[.225,.035],[.25,.59],[.24,.62],[.211,.62],[.209,.58],[.18,.07],[0,.07]].map(p=>new T.Vector2(...p));
 mesh(new T.LatheGeometry(profile,48),ceramic,cup);
 const pencilColors=['#655336','#8d3d2d','#42544b','#bf9a49','#343c37'];
 for(let i=0;i<5;i++){
  const pen=new T.Group();pen.position.set(Math.sin(i*2.4)*.11,.08,Math.cos(i*2.4)*.1);pen.rotation.set((i-2)*.055,0,Math.sin(i*1.7)*.12);cup.add(pen);
  const length=.85+(i%3)*.12,body=mesh(new T.CylinderGeometry(.024,.024,length,6),new T.MeshStandardMaterial({color:pencilColors[i],roughness:.62}),pen);body.position.y=length/2;
  const tip=mesh(new T.ConeGeometry(.025,.12,8),new T.MeshStandardMaterial({color:'#ba9266',roughness:.85}),pen);tip.position.y=length+.06;
  const lead=mesh(new T.ConeGeometry(.008,.045,8),ink,pen);lead.position.y=length+.125;
 }
 // Differently rotated sheets with tiny printed rules, laid beside the cup.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=640;const q=canvas.getContext('2d');
 q.fillStyle='#d8cba9';q.fillRect(0,0,512,640);q.fillStyle='#605a46';q.font='22px Georgia';q.fillText('FIELD OBSERVATIONS',38,55);q.font='italic 16px Georgia';q.fillText('Notes from the archive',38,86);
 for(let i=0;i<18;i++){q.fillStyle=i%4?'#6a62434a':'#6a624373';q.fillRect(38,125+i*23,220+(i*71)%190,2)}
 const paperTexture=new T.CanvasTexture(canvas);paperTexture.colorSpace=T.SRGBColorSpace;
 const paperMat=new T.MeshStandardMaterial({map:paperTexture,roughness:.95,side:T.DoubleSide});
 for(let i=0;i<2;i++){
  const page=mesh(new T.PlaneGeometry(.75,.76),paperMat);page.rotation.set(-Math.PI/2,0,[-.08,.07][i]);page.position.set(-6.17,3.265,.82+i*.99);
 }
 const loosePen=new T.Group();loosePen.position.set(-5.24,3.28,2.13);loosePen.rotation.set(Math.PI/2,0,Math.PI/2-.08);root.add(loosePen);
 mesh(new T.CylinderGeometry(.025,.025,.78,12),ink,loosePen);
 const band=mesh(new T.CylinderGeometry(.027,.027,.055,12),metal,loosePen);band.position.y=.2;
 // A few paperclips and a small eraser near the keyboard edge, without blocking keys.
 for(let i=0;i<3;i++){
  const clip=new T.Group();clip.position.set(-.38+i*.19,3.277,2.04+(i%2)*.06);clip.rotation.y=i*.65;root.add(clip);
  wire([[-.035,0,-.07],[-.04,0,.06],[0,0,.09],[.04,0,.06],[.04,0,-.08],[0,0,-.105],[-.02,0,-.07],[-.02,0,.04],[.015,0,.05],[.02,0,-.055]],.0045,metal,clip);
 }
 const eraser=mesh(new T.BoxGeometry(.22,.075,.12),new T.MeshStandardMaterial({color:'#a88978',roughness:.95}));eraser.position.set(-4.12,3.29,2.02);eraser.rotation.y=.3;
 const notebook=new T.Group();notebook.name='Pocket field notebook';notebook.position.set(5.85,3.25,-.83);notebook.rotation.y=-.18;notebook.scale.setScalar(1.12);root.add(notebook);
 const cover=new T.MeshStandardMaterial({color:'#4d5541',roughness:.84});
 for(const y of [.02,.1]){const m=mesh(new T.BoxGeometry(.86,.025,.6),cover,notebook);m.position.y=y}
 const pages=mesh(new T.BoxGeometry(.81,.055,.56),new T.MeshStandardMaterial({color:'#bcad8d',roughness:1}),notebook);pages.position.y=.062;
 const inkBottle=new T.Group();inkBottle.name='Old ink bottle';inkBottle.position.set(-4.3,3.25,-2.25);root.add(inkBottle);
 const bottle=mesh(new T.CylinderGeometry(.105,.15,.27,32),new T.MeshPhysicalMaterial({color:'#252f25',roughness:.26,clearcoat:.8}),inkBottle);bottle.position.y=.135;
 const cap=mesh(new T.CylinderGeometry(.11,.11,.07,24),ink,inkBottle);cap.position.y=.305;
 const memo=mesh(new T.BoxGeometry(.42,.07,.45),new T.MeshStandardMaterial({color:'#c6b587',roughness:.95}));memo.name='Small memo pad';memo.position.set(-4.45,3.285,.13);memo.rotation.y=-.13;
 const tape=new T.Group();tape.name='Small paper tape roll';tape.position.set(6.7,3.31,-.4);root.add(tape);
 const roll=mesh(new T.TorusGeometry(.115,.047,12,40),new T.MeshStandardMaterial({color:'#b8a279',roughness:.9}),tape);roll.rotation.x=-Math.PI/2;
 // A lower foreground layer on the right balances the books and telephone behind it.
 const journal=new T.Group();journal.name='Open right-side field journal';journal.position.set(5.76,3.25,1.82);journal.rotation.y=-.035;journal.scale.setScalar(1.1);root.add(journal);
 const binding=mesh(new T.BoxGeometry(1.55,.055,.8),cover,journal);binding.position.y=.028;
 for(const side of [-1,1]){
  const stack=mesh(new T.BoxGeometry(.72,.04,.74),paperMat,journal);stack.position.set(side*.39,.076,0);
  const page=mesh(new T.PlaneGeometry(.72,.74),paperMat,journal);page.rotation.x=-Math.PI/2;page.position.set(side*.39,.098,0);
 }
 const ribbon=mesh(new T.BoxGeometry(.025,.006,.26),new T.MeshStandardMaterial({color:'#8a4430',roughness:.9}),journal);ribbon.position.set(.08,.065,.32);
 const fountainPen=new T.Group();fountainPen.name='Fountain pen on open journal';fountainPen.position.set(.36,.13,-.015);fountainPen.rotation.set(Math.PI/2,0,-.38);journal.add(fountainPen);
 const penLacquer=new T.MeshPhysicalMaterial({color:'#20251e',roughness:.24,clearcoat:.7,clearcoatRoughness:.18});
 mesh(new T.CylinderGeometry(.028,.032,.52,24),penLacquer,fountainPen);
 const penCap=mesh(new T.CylinderGeometry(.034,.034,.22,24),penLacquer,fountainPen);penCap.position.y=.20;
 const capBand=mesh(new T.CylinderGeometry(.035,.035,.022,24),metal,fountainPen);capBand.position.y=.095;
 const nib=mesh(new T.ConeGeometry(.025,.115,4),metal,fountainPen);nib.position.y=-.315;nib.rotation.z=Math.PI;nib.scale.z=.27;
 const penClip=mesh(new T.BoxGeometry(.012,.17,.012),metal,fountainPen);penClip.position.set(0,.205,.037);
 const boxGroup=new T.Group();boxGroup.name='Archival supply box';boxGroup.position.set(3.62,3.25,-2.05);boxGroup.rotation.y=.08;boxGroup.scale.setScalar(1.2);root.add(boxGroup);
 const boxMat=new T.MeshStandardMaterial({color:'#796747',roughness:.86});
 const boxBody=mesh(new T.BoxGeometry(.72,.28,.63),boxMat,boxGroup);boxBody.position.y=.14;
 const lid=mesh(new T.BoxGeometry(.76,.055,.67),boxMat,boxGroup);lid.position.y=.30;
 const brassLatch=mesh(new T.BoxGeometry(.1,.085,.025),metal,boxGroup);brassLatch.position.set(0,.22,.335);
 const remote=new T.Group();remote.name='Vintage remote on archive box';remote.position.set(0,.328,0);remote.rotation.y=-.16-T.MathUtils.degToRad(40);boxGroup.add(remote);
 const remoteShape=new T.Shape();remoteShape.moveTo(-.1,-.255);remoteShape.lineTo(.1,-.255);remoteShape.quadraticCurveTo(.125,-.255,.125,-.23);remoteShape.lineTo(.125,.23);remoteShape.quadraticCurveTo(.125,.255,.1,.255);remoteShape.lineTo(-.1,.255);remoteShape.quadraticCurveTo(-.125,.255,-.125,.23);remoteShape.lineTo(-.125,-.23);remoteShape.quadraticCurveTo(-.125,-.255,-.1,-.255);
 const remoteBody=mesh(new T.ExtrudeGeometry(remoteShape,{depth:.035,bevelEnabled:true,bevelSize:.009,bevelThickness:.006,bevelSegments:3,steps:1}),ink,remote);remoteBody.rotation.x=-Math.PI/2;
 const red=new T.MeshStandardMaterial({color:'#884536',roughness:.65}),keyRubber=new T.MeshStandardMaterial({color:'#85816e',roughness:.8});
 for(let row=0;row<5;row++)for(let col=0;col<3;col++){
  const button=mesh(new T.CylinderGeometry(.018,.019,.012,16),row===0&&col===0?red:keyRubber,remote);button.position.set((col-1)*.065,.052,-.16+row*.065);
 }
 const remoteWindow=mesh(new T.BoxGeometry(.12,.005,.032),new T.MeshStandardMaterial({color:'#171d1b',roughness:.25}),remote);remoteWindow.position.set(0,.046,.21);
 const envelope=new T.Group();envelope.name='Unsealed correspondence envelope';envelope.position.set(2.93,3.27,1.98);envelope.rotation.y=.06;envelope.scale.setScalar(1.36);root.add(envelope);
 const envPaper=new T.MeshStandardMaterial({color:'#b8a17b',roughness:.96,side:T.DoubleSide});
 const env=mesh(new T.PlaneGeometry(.66,.40),envPaper,envelope);env.rotation.x=-Math.PI/2;
 wire([[-.32,.003,-.18],[0,.003,.06],[.32,.003,-.18]],.002,new T.MeshStandardMaterial({color:'#857459',roughness:1}),envelope);
 // A second envelope rests partly across the right front corner of the archive tray.
 const cornerEnvelope=new T.Group();cornerEnvelope.name='Folded envelope at archive corner';cornerEnvelope.position.set(2.55,3.308,1.34);cornerEnvelope.rotation.y=-.3;cornerEnvelope.scale.setScalar(1.15);root.add(cornerEnvelope);
 const cornerGeo=new T.PlaneGeometry(.72,.47,12,10),cornerPos=cornerGeo.attributes.position;
 for(let i=0;i<cornerPos.count;i++){const x=cornerPos.getX(i),y=cornerPos.getY(i);cornerPos.setZ(i,.018*Math.pow(Math.max(0,x/.36),3)+.04*Math.pow(Math.max(0,-y/.235),5))}cornerGeo.computeVertexNormals();
 const cornerSheet=mesh(cornerGeo,new T.MeshStandardMaterial({color:'#c5ac82',roughness:.94,side:T.DoubleSide}),cornerEnvelope);cornerSheet.rotation.x=-Math.PI/2;
 const foldShape=new T.Shape();foldShape.moveTo(-.34,-.20);foldShape.lineTo(.34,-.20);foldShape.lineTo(0,.075);foldShape.closePath();
 const fold=mesh(new T.ShapeGeometry(foldShape),new T.MeshStandardMaterial({color:'#b8a078',roughness:.96,side:T.DoubleSide}),cornerEnvelope);fold.rotation.x=-Math.PI/2;fold.position.y=.007;
 const deskPen=fountainPen.clone(true);deskPen.name='Fountain pen beside archive envelopes';
 deskPen.position.set(2.48,3.29,1.76);deskPen.rotation.set(Math.PI/2,0,Math.PI/2-.16);root.add(deskPen);
 // Audio cassette in the narrow gap beside the computer, with visible hubs and a paper label.
 const cassette=new T.Group();cassette.name='Field recording audio cassette';cassette.position.set(-.07,3.25,-.46);cassette.rotation.y=Math.PI/2-.02;cassette.scale.setScalar(1.5);root.add(cassette);
 const shell=mesh(new T.BoxGeometry(.46,.065,.30),new T.MeshStandardMaterial({color:'#292a25',roughness:.58}),cassette);shell.position.y=.0325;
 const label=mesh(new T.PlaneGeometry(.39,.21),new T.MeshStandardMaterial({color:'#c8b797',roughness:.95}),cassette);label.rotation.x=-Math.PI/2;label.position.y=.066;
 for(const x of [-.105,.105]){
  const hub=mesh(new T.CylinderGeometry(.047,.047,.008,24),ink,cassette);hub.position.set(x,.071,.015);
  const center=mesh(new T.CylinderGeometry(.017,.017,.01,12),metal,cassette);center.position.set(x,.077,.015);
 }
 const stripe=mesh(new T.BoxGeometry(.33,.003,.025),new T.MeshStandardMaterial({color:'#8c4832',roughness:.85}),cassette);stripe.position.set(0,.07,-.07);
 for(let i=1;i<=2;i++){
  const copy=cassette.clone(true);copy.name='Stacked field recording cassette '+(i+1);
  copy.position.set(-.07+(i===1?.025:-.015),3.25+i*.123,-.46-i*.035);
  copy.rotation.y=Math.PI/2+[.055,-.065][i-1];root.add(copy);
 }
 const backEnvelope=new T.Group();backEnvelope.name='Stamped envelope behind cassette stack';backEnvelope.position.set(.02,3.26,-1.56);backEnvelope.rotation.y=-.12;root.add(backEnvelope);
 const backPaper=mesh(new T.PlaneGeometry(.48,.57),envPaper,backEnvelope);backPaper.rotation.x=-Math.PI/2;
 const stampCanvas=document.createElement('canvas');stampCanvas.width=128;stampCanvas.height=128;const sq=stampCanvas.getContext('2d');
 sq.fillStyle='#977d51';sq.fillRect(0,0,128,128);sq.strokeStyle='#c5ad7e';sq.lineWidth=6;sq.strokeRect(9,9,110,110);sq.fillStyle='#d2c2a0';sq.font='bold 23px Georgia';sq.fillText('FIELD',22,51);sq.fillText('POST',24,81);
 const stampTex=new T.CanvasTexture(stampCanvas);stampTex.colorSpace=T.SRGBColorSpace;
 const stamp=mesh(new T.PlaneGeometry(.13,.15),new T.MeshStandardMaterial({map:stampTex,roughness:1}),backEnvelope);stamp.rotation.x=-Math.PI/2;stamp.position.set(.12,.003,-.17);
 const card=new T.Group();card.name='Standing archive reminder card';card.position.set(.3,3.25,-1.88);card.rotation.y=-.1;root.add(card);
 const cardCanvas=document.createElement('canvas');cardCanvas.width=256;cardCanvas.height=320;const cq=cardCanvas.getContext('2d');
 cq.fillStyle='#baad8b';cq.fillRect(0,0,256,320);cq.strokeStyle='#776a4b';cq.strokeRect(14,14,228,292);cq.fillStyle='#514d3a';cq.font='bold 23px Georgia';cq.fillText('FIELD LOG',25,52);cq.font='italic 18px Georgia';cq.fillText('Pending notes',25,88);
 for(let i=0;i<7;i++){cq.fillStyle='#746c4c70';cq.fillRect(25,123+i*22,140+(i%3)*16,2)}
 const cardTex=new T.CanvasTexture(cardCanvas);cardTex.colorSpace=T.SRGBColorSpace;
 const note=mesh(new T.PlaneGeometry(.43,.56),new T.MeshStandardMaterial({map:cardTex,roughness:.95,side:T.DoubleSide}),card);note.position.y=.33;note.rotation.x=-.13;
 const holder=mesh(new T.BoxGeometry(.31,.07,.18),metal,card);holder.position.y=.035;
 // Small brass key resting on the right side of the lamp base.
 const key=new T.Group();key.name='Brass key on lamp base';key.position.set(-5.02,3.411,-1.24);key.rotation.y=.52;root.add(key);
 const keyRing=mesh(new T.TorusGeometry(.064,.014,10,32),metal,key);keyRing.rotation.x=-Math.PI/2;
 const shaft=mesh(new T.BoxGeometry(.022,.019,.18),metal,key);shaft.position.z=.14;
 for(const z of [.18,.225]){const tooth=mesh(new T.BoxGeometry(.065,.019,.025),metal,key);tooth.position.set(.022,0,z)}
 const matchbox=new T.Group();matchbox.name='Small matchbox on lamp base';matchbox.position.set(-5.65,3.397,-1.4);matchbox.rotation.y=.25;root.add(matchbox);
 const matchTray=mesh(new T.BoxGeometry(.22,.065,.34),new T.MeshStandardMaterial({color:'#b19b77',roughness:.95}),matchbox);matchTray.position.y=.0325;
 const matchSleeve=mesh(new T.BoxGeometry(.232,.07,.28),new T.MeshStandardMaterial({color:'#834a36',roughness:.85}),matchbox);matchSleeve.position.y=.036;
 const matchLabel=mesh(new T.PlaneGeometry(.17,.20),new T.MeshStandardMaterial({map:stampTex,color:'#e0c9a1',roughness:.95}),matchbox);matchLabel.rotation.x=-Math.PI/2;matchLabel.position.y=.072;
 return root;
}
