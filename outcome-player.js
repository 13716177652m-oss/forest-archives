import {trackFirstFrame} from './local-media.js';
// Share the existing CRT video element so its playback controls continue to work.
export function installOutcomePlayer(v){
 const {THREE:T,video,screen,screenTexture,toast}=v;
 let texture=null,generation=0,needsGesture=false;
 if(v.scene)(v.scene.userData.mediaVideos??=[]).push(video);
 // Retry only after a browser policy rejection, on the user's next click.
 globalThis.document?.addEventListener?.('pointerdown',()=>{if(!needsGesture||!video.src)return;needsGesture=false;video.play().catch(()=>{needsGesture=true})});
 const idleURL='./media/idle-screen.mp4';let showingIdle=false;
 const clear=()=>{generation++;needsGesture=false;video.pause();texture?.dispose();texture=null};
 v.resetOutcome=()=>{
  if(showingIdle&&video.src?.endsWith('idle-screen.mp4'))return;
  clear();showingIdle=true;video.loop=true;video.muted=true;video.preload='auto';video.src=idleURL;
  texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;screen.material.map=texture;screen.material.needsUpdate=true;
  video.play().catch(()=>{needsGesture=true});
 };
 video.onended=()=>{if(!showingIdle)v.resetOutcome()};
 v.playOutcome=(url,title,decision)=>{
  clear();showingIdle=false;const token=generation;
  video.loop=false;video.muted=false;video.volume=1;video.playsInline=true;video.src=url;
  texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;
  screen.material.map=texture;screen.material.needsUpdate=true;
  video.play().catch(error=>{if(token!==generation)return;if(error.name==='NotAllowedError'){needsGesture=true;toast('Click anywhere to play the animation with sound')}else toast('Animation failed to load. Please reopen the archive and try again.')});
 };
 trackFirstFrame(T,video,idleURL);v.resetOutcome();
}
