import {GLTFLoader} from './GLTFLoader.js';
// Imported PBR asset; source and CC0 record live beside the local GLB.
export function addTelephone(T,scene){
 const phone=new T.Group();phone.name='Vintage rotary telephone';phone.position.set(5.85,3.25,.36);phone.rotation.y=-Math.PI/4;scene.add(phone);
 new GLTFLoader().load('./models/vintage-telephone/model.glb',g=>{
  const root=g.scene;root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  root.position.sub(new T.Vector3(center.x,bounds.min.y,center.z));
  phone.scale.setScalar(1.36/size.x);phone.add(root);
  root.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;for(const m of Array.isArray(o.material)?o.material:[o.material]){m.envMapIntensity=.6;for(const key of ['map','normalMap','roughnessMap','metalnessMap'])if(m[key])m[key].anisotropy=8;}});
  document.body.dataset.telephoneModel='ready';
 },undefined,error=>{document.body.dataset.telephoneModel='error';console.error('Telephone model failed to load',error)});
 return phone;
}
