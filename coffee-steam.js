// Original procedural vapor: no downloaded sprites or reference-site code.
export function createCoffeeSteam(T,scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const q=canvas.getContext('2d');
 // Overlapping faint wisps avoid a solid circular smoke-puff silhouette.
 for(let i=0;i<7;i++){
  const x=52+Math.sin(i*2.1)*13,y=22+i*13;
  const gradient=q.createRadialGradient(x,y,1,x,y,23);
  gradient.addColorStop(0,'rgba(229,226,215,.16)');gradient.addColorStop(.45,'rgba(229,226,215,.07)');gradient.addColorStop(1,'rgba(229,226,215,0)');
  q.fillStyle=gradient;q.fillRect(x-23,y-23,46,46);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const group=new T.Group();group.name='Warm tea rising vapor';group.position.set(-5.05,3.99,1.25);scene.add(group);
 const wisps=[];
 for(let i=0;i<12;i++){
  const material=new T.SpriteMaterial({map,color:'#dcd8ca',transparent:true,opacity:0,depthWrite:false,depthTest:true,blending:T.NormalBlending});
  const sprite=new T.Sprite(material);sprite.userData.phase=i/12;group.add(sprite);wisps.push(sprite);
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 return (time,lampOn)=>{
  for(const [i,s]of wisps.entries()){
   const age=(time*(reduced?.035:.105)+s.userData.phase)%1;
   const width=.12+age*.32;
   s.position.set(Math.sin(age*5.5+i*1.7)*(.015+age*.08)+age*.09,age*1.12,Math.cos(age*4.+i)*age*.045);
   s.scale.set(width,width*(1.6+age*.3),1);
   s.material.rotation=Math.sin(age*3.4+i)*.19;
   s.material.opacity=Math.sin(Math.PI*age)**1.7*(lampOn?.54:.32);
  }
 };
}
