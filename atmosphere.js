import {createCoffeeSteam} from './coffee-steam.js';
// Directional lighting, contact shading and soft dust give the room depth before grading.
export function buildAtmosphere(v){
 const {THREE:T,scene,renderer}=v;
 scene.traverse(o=>{
  if(o.isHemisphereLight)o.intensity=0;
  if(o.isDirectionalLight){o.position.set(-5,9,-7);o.intensity=.65;o.color.set('#b9cbdc');o.shadow.radius=6;o.shadow.normalBias=.035}
  if(o.isPointLight&&o.position.equals(new T.Vector3(1,7,5)))o.intensity=4;
  if(o.isPointLight&&o.position.equals(new T.Vector3(0,8,6)))o.intensity=3;
  if(o.isPointLight&&o.position.y===4.6)o.intensity=1.2;
  if(o.isPointLight&&o.position.equals(new T.Vector3(4,6.5,1.5)))o.intensity=1.5;
  if(o.isPoints)o.visible=false;
 });
 // Broad cool window key and a restrained warm reflected fill, rather than global hemisphere light.
 const roomFill=new T.DirectionalLight('#e9bf67',.28);
 roomFill.name='Warm wall reflected fill';roomFill.position.set(6,7,5);roomFill.target.position.set(0,3,0);
 scene.add(roomFill,roomFill.target);
 // Wide overhead warm fixture: room-scale light with feathered falloff, independent of the desk lamp.
 const ceilingLight=new T.SpotLight('#ffc13d',82*(scene.userData.ceilingBrightness??1),23,1.16,1,2);
 ceilingLight.name='Warm yellow ceiling ambience';ceilingLight.position.set(.3,10.45,1.2);
 ceilingLight.target.position.set(0,0,.2);ceilingLight.castShadow=true;
 ceilingLight.shadow.mapSize.set(1024,1024);ceilingLight.shadow.bias=-.0003;
 ceilingLight.shadow.normalBias=.035;ceilingLight.shadow.radius=6;
 scene.add(ceilingLight,ceilingLight.target);
 // A broad grazing reflection reveals wood relief without a point-light hotspot.
 const deskRake=new T.DirectionalLight('#ecd4ae',.28);deskRake.name='Soft grazing desk light';
 deskRake.position.set(-7,5.5,3);deskRake.target.position.set(0,3.2,-.2);scene.add(deskRake,deskRake.target);
 // PBR metals need a broad reflection environment even when diffuse room light is dim.
 scene.environmentIntensity=.24;
 if(scene.fog){scene.fog.color.set('#626b70');scene.fog.density=.018}
 v.lamp.intensity=0;if(v.lampSpot)v.lampSpot.intensity=0;const diffuser=scene.getObjectByName('desk-lamp-diffuser');
 // Gentle, grounded occlusion under props; these are diffuse contact shadows, not glows.
 const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),gradient=q.createRadialGradient(64,64,8,64,64,64);gradient.addColorStop(0,'rgba(24,15,8,.36)');gradient.addColorStop(.5,'rgba(24,15,8,.16)');gradient.addColorStop(1,'rgba(24,15,8,0)');q.fillStyle=gradient;q.fillRect(0,0,128,128);const tex=new T.CanvasTexture(c);
 const material=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 for(const [x,z,w,d,y]of [[-2.15,-.65,4.2,2.3,3.255],[-2.15,1.22,4.1,1.6,3.255],[-5.05,1.25,1.5,1.3,3.255],[4.05,-.12,2.12,1.62,3.255],[5.85,.78,1.68,1.68,3.255],[-7.55,1.1,3.1,2.8,.015]]){const m=new T.Mesh(new T.PlaneGeometry(w,d),material);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m)}
 const positions=[],sizes=[],phases=[];let seed=71;const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<760;i++){positions.push(-7.5+(i%3)*5+random()*5,3.4+random()*4.8,random()*10-2.5);sizes.push(.7+random()*1.1);phases.push(random()*6.28)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('size',new T.Float32BufferAttribute(sizes,1));geometry.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
 const dustMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,uniforms:{time:{value:0},pixelRatio:{value:1},lampOn:{value:1}},vertexShader:`uniform float time;uniform float pixelRatio;uniform float lampOn;attribute float size;attribute float phase;varying float lightAmount;void main(){vec3 p=position;p.x+=sin(time*.12+phase)*.12;p.y+=sin(time*.08+phase*2.)*.1;p.z+=cos(time*.09+phase)*.08;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*23./max(2.,-mv.z),.85,2.8)*pixelRatio;float nearLamp=exp(-length(p-vec3(-5,5.4,-.5))*.5);float windowLight=exp(-pow((p.z+2.)*.35,2.));lightAmount=.05+nearLamp*.25*lampOn+windowLight*.065;}`,fragmentShader:`varying float lightAmount;void main(){float r=length(gl_PointCoord-.5)*2.;float alpha=pow(max(0.,1.-r*r),2.)*lightAmount;if(alpha<.008)discard;gl_FragColor=vec4(vec3(1.,.84,.62),alpha);}`});
 const dust=new T.Points(geometry,dustMaterial);dust.name='Soft illuminated airborne dust';dust.frustumCulled=false;scene.add(dust);
 const updateSteam=createCoffeeSteam(T,scene);let lastTime=performance.now()*.001;
 return()=>{const now=performance.now()*.001,on=v.lamp.intensity>0;const dt=Math.min(.1,Math.max(0,now-lastTime));lastTime=now;
  // The lamp changes the room's reflected light gently, without changing saved grading controls.
  // Reflections should stay restrained; do not restore the former bright room fill every frame.
  scene.environmentIntensity+=((on?.075:.025)-scene.environmentIntensity)*(1.-Math.exp(-dt*3.));
  updateSteam(now,on);if(diffuser)diffuser.material.color.set(on?'#f4cf92':'#4c4233');dustMaterial.uniforms.lampOn.value=on?1:0;dustMaterial.uniforms.time.value=now;dustMaterial.uniforms.pixelRatio.value=renderer.getPixelRatio()};
}
