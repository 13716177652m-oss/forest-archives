// Register first decoded video frames with the startup loading gate.
export function trackFirstFrame(T,video,url){
 if(!video.addEventListener)return;
 const manager=T.DefaultLoadingManager;if(!manager)return;
 manager.itemStart(url);let finished=false;
 const finish=failed=>{if(finished)return;finished=true;video.removeEventListener('loadeddata',ready);video.removeEventListener('error',error);if(failed)manager.itemError(url);manager.itemEnd(url)};
 const ready=()=>finish(false),error=()=>finish(true);
 video.addEventListener('loadeddata',ready,{once:true});video.addEventListener('error',error,{once:true});
}
export function installWindowFilm(v){
 const {THREE:T,scene}=v,url='./media/window-film-1080.mp4';
 const video=document.createElement('video');video.playsInline=true;video.loop=true;video.muted=true;video.preload='auto';
 trackFirstFrame(T,video,url);video.src=url;
 const texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;
 const visibleHeight=(16/9)/(14.4/7.3);texture.repeat.set(1,visibleHeight);texture.offset.set(0,(1-visibleHeight)*.5);
 const material=new T.MeshBasicMaterial({map:texture,color:'#c7cbd0'});
 const window=new T.Mesh(new T.PlaneGeometry(14.4,7.3),material);window.name='Looping misty forest window';window.position.set(0,6,-4.98);scene.add(window);
 const play=()=>video.play().catch(()=>{});play();document.addEventListener('pointerdown',()=>{if(video.paused)play()});
 v.windowVideo=video;(scene.userData.mediaVideos??=[]).push(video);return video;
}
export function installAmbientAudio(button,toast){
 const audio=new Audio('./media/rain-thunder.wav');audio.loop=true;audio.volume=.4;audio.preload='none';
 const label=()=>{button.textContent='♫  Ambient audio '+(audio.paused?'OFF':'ON');button.setAttribute('aria-pressed',String(!audio.paused))};label();
 button.onclick=async()=>{if(audio.paused){try{await audio.play()}catch{toast('Could not play ambient audio. Please try again.')}}else audio.pause();label()};
 return audio;
}
