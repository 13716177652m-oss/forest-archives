export function renderRatio(width,height,dpr,pixels,maxDpr=1.5){
 return Math.max(.15,Math.min(dpr||1,maxDpr,Math.sqrt(pixels/Math.max(1,width*height))));
}
export function installPerformance(renderer,scene,env=globalThis){
 const profiles={auto:{pixels:1920*1080,dpr:1.5,samples:2},performance:{pixels:1280*720,dpr:1,samples:0},high:{pixels:2560*1440,dpr:2,samples:4}};
 const storageKey='forest-archives-quality-v2';
 let mode='high';try{const stored=env.localStorage.getItem(storageKey);if(profiles[stored])mode=stored}catch{}
 let scale=1,ready=false,last=null,elapsed=0,count=0,slow=0,fast=0,fps=0,ratio=1,output=null;
 let gpu='Unavailable',vendor='Unavailable';
 try{const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');gpu=gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER);vendor=gl.getParameter(debug?debug.UNMASKED_VENDOR_WEBGL:gl.VENDOR)}catch{}
 const software=/(swiftshader|llvmpipe|software|basic render)/i.test(gpu);
 function resize(){const p=profiles[mode];ratio=renderRatio(env.innerWidth,env.innerHeight,env.devicePixelRatio,p.pixels*(mode!=='performance'?scale*scale:1),p.dpr);renderer.setPixelRatio(ratio);scene.userData.renderSamples=p.samples;}
 function setMode(value){if(!profiles[value])return;mode=value;scale=1;slow=fast=0;last=null;elapsed=count=0;resize();try{env.localStorage.setItem(storageKey,mode)}catch{}}
 function info(){return {app:'Forest Archives',build:'2026-12-12-performance-v1',mode,fps:Math.round(fps),viewport:[env.innerWidth,env.innerHeight],devicePixelRatio:env.devicePixelRatio,renderRatio:Number(ratio.toFixed(3)),renderPixels:[Math.floor(env.innerWidth*ratio),Math.floor(env.innerHeight*ratio)],gpu,vendor,softwareRenderer:software,userAgent:env.navigator?.userAgent,videos:(scene.userData.mediaVideos||[...env.document?.querySelectorAll?.('video')||[]]).map(v=>({source:v.currentSrc?.split('/').pop(),paused:v.paused,quality:v.getVideoPlaybackQuality?.()}))}}
 function update(t){if(!ready||env.document?.hidden){last=null;return}if(last===null){last=t;return}const dt=t-last;last=t;if(dt<=0||dt>2000)return;elapsed+=dt;count++;if(elapsed<1800)return;fps=count*1000/elapsed;
  if(mode!=='performance'){slow=fps<30?slow+1:0;fast=fps>55?fast+1:0;if(slow>=2&&scale>.55){scale=Math.max(.55,scale*.82);slow=fast=0;resize()}else if(fast>=6&&scale<1){scale=Math.min(1,scale*1.08);slow=fast=0;resize()}}
  if(output)output.textContent=`${Math.round(fps)} FPS · ${Math.floor(env.innerWidth*ratio)} × ${Math.floor(env.innerHeight*ratio)}${software?' · Software renderer detected':''}`;
  elapsed=count=0;
 }
 function attachUI(){const panel=env.document?.querySelector('#lookPanel');if(!panel)return;
  const details=env.document.createElement('details');details.className='performanceSettings';
  const summary=env.document.createElement('summary');summary.textContent='Performance';details.append(summary);
  const select=env.document.createElement('select');select.setAttribute('aria-label','Rendering quality');
  for(const [value,title]of [['high','High quality (recommended)'],['auto','Auto'],['performance','Performance']]){const o=env.document.createElement('option');o.value=value;o.textContent=title;select.append(o)}select.value=mode;select.onchange=()=>setMode(select.value);details.append(select);
  output=env.document.createElement('small');output.textContent='Measuring frame rate…';details.append(output);
  const download=env.document.createElement('button');download.textContent='Export performance info';download.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(info(),null,2)],{type:'application/json'}));const a=env.document.createElement('a');a.href=url;a.download='Forest-Archives-performance.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};details.append(download);panel.append(details);
 }
 setMode(mode);return {resize,update,setMode,info,attachUI,start(){ready=true;last=null}};
}
