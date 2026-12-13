import {keyLegends} from './keyboard-legends-data.js';
export function addKeyboardLegends(T,model){
 const caps=model.getObjectByName('keyboard_keycap');if(!caps)return;
 model.updateWorldMatrix(true,true);
 const ray=new T.Raycaster(),up=new T.Vector3(0,0,1);
 for(const [text,x,z,y,width] of keyLegends){
  const origin=caps.localToWorld(new T.Vector3(x,y+.05,z));
  const direction=new T.Vector3(0,-1,0).transformDirection(caps.matrixWorld);
  ray.set(origin,direction);const hit=ray.intersectObject(caps,false)[0];if(!hit)continue;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const q=canvas.getContext('2d');q.fillStyle='#3d352b';q.textAlign='center';q.textBaseline='middle';q.font='bold 62px monospace';q.fillText(text,128,64,236);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const label=new T.Mesh(new T.PlaneGeometry(Math.min(width*.72,.017),.008),new T.MeshStandardMaterial({map:texture,transparent:true,roughness:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
  label.name='Key legend '+text;
  label.position.copy(caps.worldToLocal(hit.point.clone())).addScaledVector(hit.face.normal,.00006);
  label.quaternion.setFromUnitVectors(up,hit.face.normal);label.castShadow=false;
  caps.add(label);
 }
}
