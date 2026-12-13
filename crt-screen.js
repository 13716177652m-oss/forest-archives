// Screen-local CRT treatment applies equally to the preview film and result videos.
export function installCRTScreen(T,screen){
 const time={value:0};
 screen.material.onBeforeCompile=shader=>{
  shader.uniforms.crtTime=time;
  shader.fragmentShader='uniform float crtTime;\n'+shader.fragmentShader;
  const sample=T.ShaderChunk.map_fragment.replace('vMapUv','crtUV');
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 crtCentered=vMapUv*2.-1.;
   vec2 crtWarped=crtCentered*(1.+vec2(.075,.09)*crtCentered.yx*crtCentered.yx);
   // Overscan the image by 12% so barrel distortion never exposes empty corners.
   vec2 crtUV=(crtWarped/1.12)*.5+.5;
   ${sample}
   float crtInside=step(0.,crtUV.x)*step(crtUV.x,1.)*step(0.,crtUV.y)*step(crtUV.y,1.);
   diffuseColor.rgb*=crtInside;
   // Coarser phosphor grain survives minification at the normal desk-view distance.
   vec2 crtCell=floor(vMapUv*vec2(400.,300.));
   // Change each stationary cell's intensity independently; never translate the pixel grid.
   float crtTick=floor(crtTime*18.);
   vec3 crtHash=fract(vec3(crtCell,crtTick)*vec3(.1031,.1030,.0973));
   crtHash+=dot(crtHash,crtHash.yxz+33.33);
   float crtNoise=fract((crtHash.x+crtHash.y)*crtHash.z)-.5;
   float scanline=1.;
   vec2 edge=abs(vMapUv-.5)*2.;
   float edgeFalloff=1.-.13*pow(max(edge.x,edge.y),3.);
   diffuseColor.rgb=max(vec3(0.),diffuseColor.rgb*scanline*edgeFalloff+vec3(crtNoise*.06));
  `);
 };
 screen.material.customProgramCacheKey=()=> 'forest-archives-crt-v6-fine-flicker';
 screen.material.needsUpdate=true;
 return seconds=>{time.value=seconds};
}
