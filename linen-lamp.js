// Pleated linen shade and broad warm spill, using the existing lamp switch.
export function buildLinenLamp(v){
 const {THREE:T,scene,shade,lamp,lampSpot:spot}=v;
 // Let the desk lamp define the exposure hierarchy while keeping saved grading intact.
 scene.userData.ceilingLightScale=.1;
 scene.traverse(o=>{if(o.isLight&&o!==lamp&&o!==spot){if(o.name==='Warm yellow ceiling ambience')o.intensity=82*(scene.userData.ceilingBrightness??1)*.1;else o.intensity*=o.isDirectionalLight?.22:.3}});
 scene.environmentIntensity=.08;
 if(scene.fog)scene.fog.density=.007;
 const g=new T.CylinderGeometry(.48,.91,.99,192,12,true),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),angle=Math.atan2(z,x),r=Math.hypot(x,z),pleat=.018*Math.cos(angle*48);p.setX(i,x*(r+pleat)/r);p.setZ(i,z*(r+pleat)/r)}g.computeVertexNormals();
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const q=canvas.getContext('2d');q.fillStyle='#ddbd80';q.fillRect(0,0,256,256);
 for(let i=0;i<256;i++){q.fillStyle=i%3?'#b9915425':'#fff4c42a';q.fillRect(i,0,1,256);q.fillStyle=i%2?'#ad895015':'#fff6d523';q.fillRect(0,i,256,1)}
 const weave=new T.CanvasTexture(canvas);weave.colorSpace=T.SRGBColorSpace;weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(12,4);
 shade.geometry.dispose();shade.geometry=g;
 shade.material=new T.MeshStandardMaterial({color:'#eec06a',map:weave,bumpMap:weave,bumpScale:.006,roughness:.95,side:T.DoubleSide,emissive:'#ffbc38',emissiveMap:weave,emissiveIntensity:1.35});
 // Simulate light diffusing through cloth: a brighter middle and denser amber rims.
 shade.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float clothCenter=exp(-pow((vEmissiveMapUv.y/4.-.48)/.34,2.));
 totalEmissiveRadiance*=mix(vec3(.65,.28,.045),vec3(1.3,1.05,.55),clothCenter);
 `)};
 shade.material.customProgramCacheKey=()=> 'linen-transmitted-light-v2';
 // Emission provides the backlit appearance, so other lights should not paint shadows onto it.
 shade.name='Pleated translucent linen lampshade';shade.castShadow=false;shade.receiveShadow=false;
 const trim=new T.MeshStandardMaterial({color:'#94652e',roughness:.8});
 for(const [radius,y]of [[.48,.495],[.91,-.495]]){const ring=new T.Mesh(new T.TorusGeometry(radius,.018,8,128),trim);ring.rotation.x=Math.PI/2;ring.position.y=y;shade.add(ring)}
 const wood=new T.MeshStandardMaterial({color:'#6a452b',roughness:.4,metalness:0});
 const grain=new T.TextureLoader().load('./wood.jpg');grain.colorSpace=T.SRGBColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,.65);wood.map=grain;
 scene.children.filter(o=>o.isMesh&&o!==shade&&Math.abs(o.position.x-shade.position.x)<.01&&Math.abs(o.position.z-shade.position.z)<.01).forEach(o=>{o.visible=false});
 const stand=new T.Group();stand.name='Turned walnut table lamp';stand.position.set(shade.position.x,3.26,shade.position.z);scene.add(stand);
 const profile=[[0,0],[.61,0],[.66,.025],[.67,.07],[.65,.13],[.6,.16],[.13,.16],[.12,.23],[.09,.28],[.075,.34],[.075,2.35],[.095,2.39],[.095,2.46],[0,2.46]].map(([r,y])=>new T.Vector2(r,y));
 const body=new T.Mesh(new T.LatheGeometry(profile,96),wood);body.castShadow=body.receiveShadow=true;stand.add(body);
 // Thin brass shade supports and a beaded pull switch add visible construction detail.
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3,from=new T.Vector3(0,.23,0),to=new T.Vector3(Math.cos(a)*.45,.46,Math.sin(a)*.45),d=to.clone().sub(from);const strut=new T.Mesh(new T.CylinderGeometry(.008,.008,d.length(),8),trim);strut.position.copy(from).add(to).multiplyScalar(.5);strut.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());shade.add(strut)}
 for(let i=0;i<22;i++){const bead=new T.Mesh(new T.SphereGeometry(.012,8,6),trim);bead.position.set(.25,-.52-i*.028,.08);shade.add(bead)}
 const bounce=new T.PointLight('#ffa52e',0,6,2);bounce.name='Linen lamp warm reflected spill';bounce.position.copy(shade.position);bounce.position.y+=.28;bounce.position.z-=.72;scene.add(bounce);
 // The shade is a large diffuser. A very wide feathered wall wash approximates its
 // distributed output rather than making a small, hard point-light pool.
 const wallWash=new T.SpotLight('#ffa028',0,8,1.08,1,2);wallWash.name='Linen lamp broad amber wall wash';
 wallWash.position.copy(shade.position);wallWash.position.x-=.24;
 wallWash.target.position.set(-8.8,5.6,-1.65);wallWash.castShadow=false;scene.add(wallWash,wallWash.target);
 // Restrained indirect warmth avoids an artificial isolated patch on the far curtain.
 const reflectedWarmth=new T.AmbientLight('#ffc277',0);
 reflectedWarmth.name='Linen lamp subtle room reflection';scene.add(reflectedWarmth);
 lamp.position.copy(shade.position);lamp.color.set('#ffa932');lamp.distance=7;lamp.decay=2;lamp.shadow.radius=9;lamp.shadow.normalBias=.04;
 spot.position.copy(shade.position);spot.position.y-=.42;spot.target.position.set(-4.85,3.25,-.35);
 spot.color.set('#ffad3b');spot.angle=1.35;spot.penumbra=1;
 lamp.intensity=32;
 return()=>{const on=lamp.intensity>0;lamp.intensity=on?32:0;bounce.intensity=on?5:0;wallWash.intensity=on?34:0;reflectedWarmth.intensity=on?.035:0;spot.intensity=on?24:0;shade.material.emissiveIntensity=on?1.1:0;};
}
