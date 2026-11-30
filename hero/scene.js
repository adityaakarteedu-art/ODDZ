import * as T from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import hdr from './assets/studio.hdr';
import {createPear} from './objects/pear.js';
import {createScale} from './objects/scale.js';
import {createMeteorite} from './objects/meteorite.js';

const canvas=document.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.toneMapping=T.NeutralToneMapping;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.VSMShadowMap;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.01,200);
const controls=new OrbitControls(camera,canvas);
controls.enablePan=false;
controls.maxPolarAngle=Math.PI*.49;
controls.minDistance=.8;
controls.maxDistance=13;
controls.addEventListener('change',draw);
const parsed=new HDRLoader().setDataType(T.FloatType).parse(hdr.buffer);
const env=new T.DataTexture(parsed.data,parsed.width,parsed.height,T.RGBAFormat,T.FloatType);
env.mapping=T.EquirectangularReflectionMapping;
env.colorSpace=T.LinearSRGBColorSpace;
env.flipY=true;
env.needsUpdate=true;
let peak=-1,pixel=0;
for(let i=0;i<parsed.data.length;i+=4){
 const lum=.2126*parsed.data[i]+.7152*parsed.data[i+1]+.0722*parsed.data[i+2];
 if(lum>peak){peak=lum;pixel=i/4}
}
const az=((pixel%parsed.width+.5)/parsed.width-.5)*Math.PI*2;
const el=(.5-(Math.floor(pixel/parsed.width)+.5)/parsed.height)*Math.PI;
const yaw=-2.76;
scene.environment=env;
scene.environmentRotation.y=az-yaw;
const key=new T.DirectionalLight(0xfff2df,1.35);
key.position.set(Math.cos(yaw)*Math.cos(el),Math.sin(el),Math.sin(yaw)*Math.cos(el)).multiplyScalar(8);
scene.add(key);
key.castShadow=true;
Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:18});
key.shadow.mapSize.set(2048,2048);
key.shadow.radius=18;key.shadow.blurSamples=12;key.shadow.normalBias=.006;
scene.environmentIntensity=.83;
scene.background=new T.Color(0xa9a799);
scene.fog=new T.FogExp2(0xa9a799,.07);
const floor=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:0x9e9d8e,roughness:.91}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const models={scale:createScale(),pear:createPear(),meteorite:createMeteorite()};
models.pear.position.set(-1.22,1.3,0);
models.meteorite.position.set(1.22,1.1,0);
for(const object of Object.values(models)){scene.add(object);object.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})}
const directions={best:[.32,.23,1],front:[0,.045,1],back:[0,.045,-1],left:[-1,.045,0],right:[1,.045,0],top:[0,1,.0001]};
function draw(){renderer.render(scene,camera)}
function frame(angle='best',subject='all',width=1200,height=740){
 const bounds=new T.Box3();
 for(const [name,model] of Object.entries(models)){
 model.visible=subject==='all'||name===subject;
 if(model.visible)bounds.expandByObject(model,true);
 }
 floor.visible=subject==='all'||subject==='scale';
 const center=bounds.getCenter(new T.Vector3()), size=bounds.getSize(new T.Vector3());
 renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
 const distance=Math.max(size.y,size.z,size.x/camera.aspect)*2.25;
 controls.target.copy(center);
 camera.position.copy(center).addScaledVector(new T.Vector3(...directions[angle]).normalize(),distance);
 controls.update();draw();
}
const resize=()=>frame('best','all',Math.round(canvas.clientWidth*devicePixelRatio)||960,Math.round(canvas.clientHeight*devicePixelRatio)||600);
new ResizeObserver(resize).observe(canvas);
resize();
window.oddzReview={frame,restore:resize,canvas};
document.querySelector('#status').hidden=true;
document.querySelector('#reset').onclick=resize;
