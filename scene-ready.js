// Keep the loading cover until nested GLTF textures and final models are ready.
export function createSceneReadyGate(T,doc=document){
 const manager=T.DefaultLoadingManager,cover=doc.querySelector('#loading');
 let pending=false,sealed=false,resolveAssets;const errors=[];
 const assets=new Promise(resolve=>resolveAssets=resolve);
 if(cover){cover.style.zIndex='10000';cover.style.background='#211e19';}
 const previous={start:manager.onStart,progress:manager.onProgress,load:manager.onLoad,error:manager.onError};
 manager.onStart=(...args)=>{pending=true;previous.start?.(...args)};
 manager.onProgress=(url,loaded,total)=>{previous.progress?.(url,loaded,total);const text=cover?.querySelector('span');if(text)text.textContent=`Loading scene assets ${loaded} / ${total}…`};
 manager.onError=url=>{errors.push(url);previous.error?.(url)};
 manager.onLoad=()=>{pending=false;previous.load?.();if(sealed)resolveAssets()};
 return async(renderer,scene,camera)=>{
  sealed=true;if(!pending)resolveAssets();await assets;
  await doc.fonts?.ready;
  if(errors.length){const text=cover?.querySelector('span');if(text)text.textContent='Some scene assets could not load. Press Ctrl+F5 to retry.';return false;}
  try{if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile?.(scene,camera);
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   // The room and its light positions are static once all models have loaded.
   if(renderer.shadowMap){renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}
   renderer.render(scene,camera);cover?.remove();return true;
  }catch(error){console.error('Scene initialization failed',error);const text=cover?.querySelector('span');if(text)text.textContent='Scene initialization failed. Please refresh.';return false;}
 };
}
