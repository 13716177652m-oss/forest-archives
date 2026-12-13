// Local CC0 Poly Haven materials. Source records are stored next to each map.
export function applySurfaceTextures(T,scene){
 const loader=new T.TextureLoader();
 function texture(asset,kind,repeatX=1,repeatY=1){
  const t=loader.load(`./textures/${asset}/${kind}.jpg`,undefined,undefined,e=>console.error('Surface texture failed',asset,kind,e));
  t.colorSpace=kind==='diff'?T.SRGBColorSpace:T.NoColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=8;return t;
 }
 const carpet={map:texture('dirty_carpet','diff',12,18),normalMap:texture('dirty_carpet','nor_gl',12,18),roughnessMap:texture('dirty_carpet','rough',12,18)};
 const plaster=new T.MeshStandardMaterial({map:texture('beige_wall_001','diff'),normalMap:texture('beige_wall_001','nor_gl'),roughnessMap:texture('beige_wall_001','rough'),color:'#b4a38a',roughness:1,normalScale:new T.Vector2(.38,.38)});
 plaster.name='CC0 beige painted plaster';
 const linen=new T.MeshPhysicalMaterial({map:texture('rough_linen','diff',2.2,8),normalMap:texture('rough_linen','nor_gl',2.2,8),roughnessMap:texture('rough_linen','rough',2.2,8),color:'#cfbfa0',roughness:1,normalScale:new T.Vector2(.38,.38),sheen:.45,sheenColor:new T.Color('#cdbb99'),sheenRoughness:.8,metalness:0,side:T.DoubleSide});
 linen.name='Warm woven linen curtains';
 // The source linen is blue. Use only its value variation to retain the room's beige cloth.
 linen.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
 vec4 linenSample=texture2D(map,vMapUv);
 float linenValue=dot(linenSample.rgb,vec3(.2126,.7152,.0722));
 diffuseColor*=vec4(vec3(mix(.82,1.05,clamp(linenValue*2.,0.,1.))),linenSample.a);
 #endif`)};
 linen.customProgramCacheKey=()=> 'neutral-woven-linen-v1';
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===2.2&&o.geometry.parameters.height===8){o.material=linen;o.name=o.position.x<0?'Left linen curtain':'Right linen curtain';o.receiveShadow=true;return}
  if(o.geometry.type!=='BoxGeometry')return;
  const p=o.geometry.parameters;
  if(p.width===24&&p.height===.2){
   // Retain the carpet's world-space dye shader and shadows.
   Object.assign(o.material,carpet);o.material.bumpMap=null;o.material.color.set('#c6c0b1');
   o.material.normalScale.set(.5,.5);o.material.roughness=1;o.material.needsUpdate=true;
  }else if(p.height>=7&&(p.width<=.3||p.depth<=.3)){
   o.geometry=o.geometry.clone();const position=o.geometry.attributes.position,normal=o.geometry.attributes.normal,uv=o.geometry.attributes.uv;
   // About one plaster tile per three world units, including narrow side-wall faces.
   for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.abs(normal.getX(i))>.5?position.getZ(i):position.getX(i))/3,position.getY(i)/3);
   uv.needsUpdate=true;o.material=plaster;
  }
 });
}
