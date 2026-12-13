// Linear HDR diffusion, followed by restrained film grading. DOM paper remains sharp.
export function installFilmLook(T,renderer,scene){
 const defaults={softness:1.5,bloom:.38,warmth:.1,haze:.2,grain:0,vignette:.22,exposure:1.02,saturation:.82,radius:4.5,occlusion:.5,ceiling:1};let settings={...defaults};const baseExposure=renderer.toneMappingExposure||1.08;let bypass=false;
 const vertex='varying vec2 uvv;void main(){uvv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const options={type:T.HalfFloatType,depthBuffer:false};
 const frame=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:Math.min(scene.userData.renderSamples??4,renderer.capabilities.maxSamples)});
 frame.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const highlights=new T.WebGLRenderTarget(1,1,options);
 const horizontal=new T.WebGLRenderTarget(1,1,options),vertical=new T.WebGLRenderTarget(1,1,options);
 const passScene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const extract=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{image:{value:frame.texture},texel:{value:new T.Vector2()}},vertexShader:vertex,fragmentShader:`
 uniform sampler2D image;uniform vec2 texel;varying vec2 uvv;
 vec3 bright(vec2 uv){vec3 c=max(texture2D(image,clamp(uv,vec2(0.),vec2(1.))).rgb,vec3(0.));float peak=max(c.r,max(c.g,c.b));c*=min(1.,6./max(peak,.0001));float l=dot(c,vec3(.2126,.7152,.0722));return c*smoothstep(1.2,2.8,l)*.65;}
 void main(){vec3 c=bright(uvv+texel*vec2(-1.,-1.))+bright(uvv+texel*vec2(1.,-1.))+bright(uvv+texel*vec2(-1.,1.))+bright(uvv+texel*vec2(1.,1.));gl_FragColor=vec4(c*.25,1.);}`});
 const blur=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{image:{value:null},stepUV:{value:new T.Vector2()},sigma:{value:3.6}},vertexShader:vertex,fragmentShader:`
 uniform sampler2D image;uniform vec2 stepUV;uniform float sigma;varying vec2 uvv;
 void main(){vec3 c=vec3(0.);float total=0.;for(int i=-24;i<=24;i++){float x=float(i);float weight=exp(-.5*x*x/(sigma*sigma));c+=texture2D(image,clamp(uvv+stepUV*x,vec2(0.),vec2(1.))).rgb*weight;total+=weight;}gl_FragColor=vec4(c/total,1.);}`});
 const film=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{image:{value:frame.texture},depthImage:{value:frame.depthTexture},cameraNear:{value:.1},cameraFar:{value:180},viewOrigin:{value:new T.Vector3()},cameraWorld:{value:new T.Matrix4()},projectionInverse:{value:new T.Matrix4()},lampOn:{value:1},glow:{value:vertical.texture},resolution:{value:new T.Vector2()},pixelRatio:{value:1},time:{value:0},softness:{value:1.8},bloomStrength:{value:.62},warmth:{value:.48},haze:{value:.22},grainAmount:{value:.016},vignetteAmount:{value:.18},saturation:{value:.9}},vertexShader:vertex,fragmentShader:`
 uniform sampler2D image;uniform sampler2D depthImage;uniform float cameraNear;uniform float cameraFar;uniform vec3 viewOrigin;uniform mat4 cameraWorld;uniform mat4 projectionInverse;uniform float lampOn;uniform sampler2D glow;uniform vec2 resolution;uniform float pixelRatio;uniform float time;uniform float softness;uniform float bloomStrength;uniform float warmth;uniform float haze;uniform float grainAmount;uniform float vignetteAmount;uniform float saturation;varying vec2 uvv;
 vec3 viewPosition(vec2 uv){float d=texture2D(depthImage,uv).r;vec4 p=projectionInverse*vec4(uv*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
 uniform float occlusionStrength;
 uniform float ceilingStrength;
 float viewDistance(vec2 uv){float d=texture2D(depthImage,uv).r;return (cameraNear*cameraFar)/(cameraFar-(cameraFar-cameraNear)*d);}
 void main(){
 float depth=texture2D(depthImage,uvv).r;float distanceToCamera=(cameraNear*cameraFar)/(cameraFar-(cameraFar-cameraNear)*depth);float distanceHaze=smoothstep(7.,24.,distanceToCamera);
 vec2 px=vec2(pixelRatio)/resolution;
 float edge=smoothstep(.18,.72,length((uvv-.5)*vec2(1.05,.9)));
 // A continuous 5x5 Gaussian avoids the former separated cross-shaped copies.
 vec2 radius=px*clamp(softness*.25+edge*.12,.12,1.);
 vec3 center=texture2D(image,uvv).rgb;
 vec3 soft=vec3(0.);float totalWeight=0.;
 for(int y=-2;y<=2;y++){for(int x=-2;x<=2;x++){vec2 sampleUV=clamp(uvv+vec2(float(x),float(y))*radius,vec2(0.),vec2(1.));float depthWeight=exp(-abs(viewDistance(sampleUV)-distanceToCamera)/max(.035,distanceToCamera*.008));float weight=exp(-.5*float(x*x+y*y))*depthWeight;soft+=texture2D(image,sampleUV).rgb*weight;totalWeight+=weight;}}
 vec3 col=mix(center,soft/totalWeight,clamp(softness*.45+edge*.15,0.,1.));
 // Depth-aware local occlusion: short view-space radius keeps distant silhouettes free of dark halos.
 vec3 surface=viewPosition(uvv);
 // Choose the shorter adjacent depth derivative to avoid silhouette normals crossing objects.
 vec2 texel=1./resolution;
 vec3 left=surface-viewPosition(clamp(uvv-vec2(texel.x,0.),vec2(0.),vec2(1.)));
 vec3 right=viewPosition(clamp(uvv+vec2(texel.x,0.),vec2(0.),vec2(1.)))-surface;
 vec3 down=surface-viewPosition(clamp(uvv-vec2(0.,texel.y),vec2(0.),vec2(1.)));
 vec3 up=viewPosition(clamp(uvv+vec2(0.,texel.y),vec2(0.),vec2(1.)))-surface;
 vec3 normal=normalize(cross(abs(left.z)<abs(right.z)?left:right,abs(down.z)<abs(up.z)?down:up)+vec3(0.,0.,.0000001));
 if(dot(normal,-surface)<0.)normal=-normal;
 float occlusion=0.;float aoWeight=0.;
 for(int i=0;i<12;i++){
  float angle=float(i)*2.399963;float ring=.35+.65*float(i%3)/2.;
  vec2 offset=vec2(cos(angle),sin(angle))*vec2(resolution.y/resolution.x,1.)*.045*ring/max(1.,distanceToCamera*.13);
  vec2 sampleUV=uvv+offset;
  if(sampleUV.x>0.&&sampleUV.x<1.&&sampleUV.y>0.&&sampleUV.y<1.){
   vec3 diff=viewPosition(sampleUV)-surface;float separation=length(diff);
   float rangeWeight=1.-smoothstep(.12,.65,separation);
   occlusion+=max(0.,dot(normal,diff/max(separation,.0001))-.12)*rangeWeight;
   aoWeight+=1.;
  }
 }
 col*=1.-min(.28,occlusion/max(aoWeight,1.)*1.4*occlusionStrength);
 // Broad warm halation, rather than a uniform translucent blur over the room.
 vec3 glowColor=texture2D(glow,uvv).rgb;
 // Keep diffuse beige surfaces and dark silhouettes from acquiring a milky bloom outline.
 float surfaceLight=dot(center,vec3(.2126,.7152,.0722));
 float glowReception=mix(.12,1.,smoothstep(.06,.65,surfaceLight));
 col+=glowColor*vec3(1.12,.92,.72)*bloomStrength*glowReception;

 // Integrate illuminated air only in front of the visible surface, using scene depth.
 vec4 viewEnd=projectionInverse*vec4(uvv*2.-1.,depth*2.-1.,1.);viewEnd/=viewEnd.w;
 vec3 worldEnd=(cameraWorld*viewEnd).xyz;
 vec3 delta=worldEnd-viewOrigin;float rayLength=min(length(delta),28.);vec3 rayDir=normalize(delta);
 vec3 scatter=vec3(0.);
 for(int i=0;i<32;i++){
  vec3 p=viewOrigin+rayDir*(rayLength*(float(i)+.5)/32.);
  float z=p.z+4.8;
  vec2 fromBeam=p.xy-vec2(-2.4+z*.26,7.7-z*.47);
  float windowBeam=exp(-dot(fromBeam/vec2(2.5,1.35),fromBeam/vec2(2.5,1.35)))*smoothstep(0.,.6,z)*(1.-smoothstep(7.,10.,z));
  vec3 fromLamp=p-vec3(-5.35,5.69,-1.35);vec3 direction=normalize(vec3(.4,-2.44,.6));float along=dot(fromLamp,direction);float width=.22+max(along,0.)*.65;
  float lampBeam=exp(-dot(fromLamp-direction*along,fromLamp-direction*along)/(width*width))*smoothstep(0.,.2,along)*(1.-smoothstep(2.1,2.6,along))*lampOn;
  // Broad illuminated air throughout the room, without a visible cone or local source.
  float roomAir=exp(-pow(p.x/13.,2.)-pow((p.y-5.)/9.,2.)-pow((p.z-1.)/14.,2.));
  float airDensity=.85+.1*sin(p.x*1.4+p.y*.7+time*.04)*sin(p.z*1.2-p.y*.8);
  float ceilingAir=exp(-pow((p.x-.3)/7.,2.)-pow((p.z-1.2)/7.,2.))*smoothstep(0.,4.,p.y)*(1.-smoothstep(10.,10.7,p.y))*ceilingStrength*.1;
  scatter+=(vec3(.65,.74,.82)*windowBeam*.06+vec3(1.,.72,.4)*lampBeam*1.25+vec3(.91,.81,.58)*roomAir*.02*ceilingStrength*airDensity+vec3(1.,.68,.17)*ceilingAir*1.05*airDensity)*rayLength/32.;
 }
 float airTransmission=exp(-haze*.045*max(0.,rayLength-3.));
 col=col*airTransmission+scatter*.022*haze;
 float luma=dot(col,vec3(.2126,.7152,.0722));
 col=mix(vec3(luma),col,saturation)*mix(vec3(1.),vec3(1.14,1.025,.84),warmth);
 col+=vec3(.022,.026,.03)*(1.-airTransmission);
 // Slightly cooler shadows keep the warm highlights from turning the entire room orange.
 col+=vec3(-.003,.001,.004)*(1.-smoothstep(.02,.45,luma));
 col*=1.-vignetteAmount*smoothstep(.18,.8,length((uvv-.5)*vec2(1.05,.95)));
 gl_FragColor=vec4(max(col,vec3(0.)),1.);
 #include <tonemapping_fragment>
 // Keep honey-yellow lamp midtones from washing out under AgX and global film desaturation.
 // This is confined to surfaces near the lamp, follows its switch and preserves luminance.
 vec3 lampOffset=(worldEnd-vec3(-5.35,5.6,-1.35))/vec3(2.7,2.6,3.);
 float lampColorMask=(1.-smoothstep(.35,1.35,length(lampOffset)))*lampOn;
 float lampLuma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
 float amberMidtones=smoothstep(.008,.08,lampLuma)*(1.-smoothstep(.65,.95,lampLuma));
 // Linear-light ratios measured from the owner's three photographic references:
 // amber wall (1,.455,.107), glowing shade (1,.504,.106), golden pool (1,.625,.071).
 // Grade after AgX so a desaturated custom look does not erase the local lamp hue.
 vec3 lampAmber=vec3(1.,.455,.107);
 vec3 lampGold=vec3(1.,.625,.071);
 vec3 honey=mix(lampAmber,lampGold,smoothstep(.12,.58,lampLuma));
 honey/=dot(honey,vec3(.2126,.7152,.0722));
 float lampHueRetention=clamp(.68+(1.-saturation)*.18,.6,.8);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,honey*lampLuma,lampColorMask*amberMidtones*lampHueRetention);
 #include <colorspace_fragment>
 // Film grain removed; retain all other grading and CRT screen effects.
 }`});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),blur);passScene.add(quad);
 const render=renderer.render.bind(renderer);let w=0,h=0;const size=new T.Vector2();
 renderer.render=(s,c)=>{
  if(s!==scene){render(s,c);return}if(bypass){const exposure=renderer.toneMappingExposure;renderer.toneMappingExposure=baseExposure;render(s,c);renderer.toneMappingExposure=exposure;return}
  const samples=Math.min(scene.userData.renderSamples??4,renderer.capabilities.maxSamples);if(frame.samples!==samples){frame.samples=samples;frame.dispose()}
  renderer.getDrawingBufferSize(size);
  if(size.x!==w||size.y!==h){w=size.x;h=size.y;frame.setSize(w,h);horizontal.setSize(Math.max(1,Math.ceil(w/4)),Math.max(1,Math.ceil(h/4)));vertical.setSize(horizontal.width,horizontal.height);highlights.setSize(horizontal.width,horizontal.height);extract.uniforms.texel.value.set(1/w,1/h);film.uniforms.resolution.value.set(w,h)}
  const savedTarget=renderer.getRenderTarget();
  film.uniforms.viewOrigin.value.setFromMatrixPosition(c.matrixWorld);film.uniforms.cameraWorld.value.copy(c.matrixWorld);film.uniforms.projectionInverse.value.copy(c.projectionMatrixInverse);film.uniforms.cameraNear.value=c.near;film.uniforms.cameraFar.value=c.far;renderer.setRenderTarget(frame);render(s,c);
  // Extract/downsample first, then convolve with one-texel spacing on each axis.
  quad.material=extract;renderer.setRenderTarget(highlights);render(passScene,camera);
  quad.material=blur;blur.uniforms.image.value=highlights.texture;blur.uniforms.sigma.value=settings.radius;blur.uniforms.stepUV.value.set(1/horizontal.width,0);
  renderer.setRenderTarget(horizontal);render(passScene,camera);
  blur.uniforms.image.value=horizontal.texture;blur.uniforms.stepUV.value.set(0,1/vertical.height);
  renderer.setRenderTarget(vertical);render(passScene,camera);
  quad.material=film;film.uniforms.time.value=performance.now()*.001;film.uniforms.pixelRatio.value=renderer.getPixelRatio();
  renderer.setRenderTarget(savedTarget);render(passScene,camera);
 };
 film.uniforms.occlusionStrength={value:defaults.occlusion};
 film.uniforms.ceilingStrength={value:defaults.ceiling};
 const ranges={softness:[0,4],bloom:[0,1.5],warmth:[-1,1],haze:[0,.65],grain:[0,0],vignette:[0,.6],exposure:[.65,1.7],saturation:[.4,1.3],radius:[1,8],occlusion:[0,1],ceiling:[0,10]};
 const names={softness:'softness',bloom:'bloomStrength',warmth:'warmth',haze:'haze',grain:'grainAmount',vignette:'vignetteAmount',saturation:'saturation',occlusion:'occlusionStrength',ceiling:'ceilingStrength'};
 function syncPaper(raw=false){const style=globalThis.document?.documentElement?.style;if(!style)return;const p=settings;style.setProperty('--paper-film-filter',raw?'none':`sepia(${Math.max(0,p.warmth)*.12}) saturate(${.65+p.saturation*.35}) brightness(${Math.max(.96,Math.min(1.04,1+(p.exposure-1)*.2))}) contrast(${1-p.haze*.07}) blur(${Math.min(.06,p.softness*.015)}px)`);style.setProperty('--paper-film-grain','0');style.setProperty('--paper-film-haze',raw?'0':String(p.haze*.085));style.setProperty('--paper-image-filter',raw?'none':`blur(${Math.min(1.1,p.softness*.2)}px) contrast(${1-p.haze*.09})`);style.setProperty('--paper-glow-opacity',raw?'0':String(Math.min(.38,p.bloom*.3+p.haze*.14)));style.setProperty('--paper-glow-radius',`${5+p.radius*1.8}px`);}
 function set(patch){let paperChanged=false;for(const [key,value]of Object.entries(patch)){if(key==='lampOn'){film.uniforms.lampOn.value=value?1:0;continue}if(!ranges[key]||!Number.isFinite(value))continue;settings[key]=Math.max(ranges[key][0],Math.min(ranges[key][1],value));paperChanged=true;if(names[key])film.uniforms[names[key]].value=settings[key];if(key==='ceiling'){scene.userData.ceilingBrightness=settings.ceiling;const light=scene.getObjectByName('Warm yellow ceiling ambience');if(light)light.intensity=82*settings.ceiling*(scene.userData.ceilingLightScale??1)}}renderer.toneMappingExposure=settings.exposure;if(paperChanged)syncPaper(bypass);return {...settings}}

 set(settings);
 return {set,get:()=>({...settings}),compare:value=>{bypass=!!value;syncPaper(bypass)},defaults:{...defaults},ranges};

}
