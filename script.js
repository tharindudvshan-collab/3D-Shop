import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';
import { PointerLockControls } from 'https://cdn.jsdelivr.net/npm/three@0.161.0/examples/jsm/controls/PointerLockControls.js';

const $ = (s)=>document.querySelector(s);
const loading=$('#loading'), loadBar=$('#load-bar');
let scene,camera,renderer,controls,clock,raycaster;
let storeActive=false, selected=null, productMeshes=[], move={forward:false,back:false,left:false,right:false};
let cart=[], soundOn=false, audioCtx=null;
const demoProducts=[
 {id:'tee-01',name:'Coastal Essential Tee',category:'T-shirts',price:4900,colour:'#d9d2c1',desc:'A relaxed everyday silhouette inspired by the warm, unhurried rhythm of the southern coast.'},
 {id:'tee-02',name:'Southside Oversized Tee',category:'T-shirts',price:5900,colour:'#354b40',desc:'An oversized coastal staple with a clean, understated finish.'},
 {id:'beach-01',name:'Tide Line Shirt',category:'Beachwear',price:6500,colour:'#c5a87d',desc:'An easy layer for sunlit afternoons and evenings by the ocean.'},
 {id:'cap-01',name:'Coastline Cap',category:'Accessories',price:3200,colour:'#b5a68b',desc:'A simple five-panel inspired cap for days spent outdoors.'},
 {id:'bag-01',name:'Daybreak Tote',category:'Accessories',price:2800,colour:'#c9b99c',desc:'A versatile carry-all inspired by the colours and textures of the coast.'}
];
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function makeMat(color,roughness=.78){return new THREE.MeshStandardMaterial({color,roughness})}
function box(w,h,d,mat,x,y,z, parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function cylinder(rt,rb,h,mat,x,y,z,parent=scene){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function createProductMesh(p,x,y,z){
 const group=new THREE.Group();group.position.set(x,y,z);group.userData.product=p;
 const fabric=makeMat(p.colour,.9), dark=makeMat('#263a31');
 if(p.category==='Accessories' && p.id==='cap-01'){
   const crown=new THREE.Mesh(new THREE.SphereGeometry(.29,24,16,0,Math.PI*2,0,Math.PI*.58),fabric);crown.scale.set(1,.72,1);crown.position.y=.32;group.add(crown);
   const brim=new THREE.Mesh(new THREE.CylinderGeometry(.28,.36,.045,32,1,true,0,Math.PI),fabric);brim.rotation.x=Math.PI/2;brim.position.set(0,.18,.22);group.add(brim);
 }else if(p.category==='Accessories'){
   const body=box(.62,.72,.13,fabric,0,.38,0,group);body.position.y=.37;
   const handle=new THREE.Mesh(new THREE.TorusGeometry(.18,.035,8,24,Math.PI),dark);handle.position.set(0,.78,0);group.add(handle);
 }else{
   // T-shirt / beach shirt silhouette, built as a clean low-poly product placeholder.
   const torso=box(.72,.82,.2,fabric,0,.42,0,group);
   const sleeveGeo=new THREE.BoxGeometry(.32,.42,.2);
   const l=new THREE.Mesh(sleeveGeo,fabric);l.position.set(-.48,.65,0);l.rotation.z=.22;group.add(l);
   const r=new THREE.Mesh(sleeveGeo,fabric);r.position.set(.48,.65,0);r.rotation.z=-.22;group.add(r);
   const neck=new THREE.Mesh(new THREE.TorusGeometry(.105,.025,8,24),dark);neck.position.set(0,.84,.11);group.add(neck);
 }
 const label=box(.18,.08,.015,makeMat('#eee9dc'),0,.42,.112,group);label.castShadow=false;
 group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.product=p}});
 group.userData.product=p;group.userData.baseY=y;productMeshes.push(group);scene.add(group);return group;
}
function createRack(x,z,products){
 const wood=makeMat('#795b3d'), dark=makeMat('#3b4037');
 box(2.5,.12,.65,wood,x,1.15,z);box(2.5,.12,.65,wood,x,.1,z);
 for(const dx of [-1.15,1.15]){box(.1,2.2,.1,dark,x+dx,.58,z);box(.1,2.2,.1,dark,x+dx,.58,z+.25)}
 box(2.5,.08,.08,dark,x,2.05,z);
 products.forEach((p,i)=>createProductMesh(p,x-.75+i*.75,1.25,z+.03));
}
function buildScene(){
 scene=new THREE.Scene();scene.background=new THREE.Color('#c6d2c9');scene.fog=new THREE.Fog('#c6d2c9',12,27);
 camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,100);camera.position.set(0,1.65,6);
 renderer=new THREE.WebGLRenderer({canvas:$('#store-canvas'),antialias:innerWidth>760,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.25:1.8));renderer.setSize(innerWidth,innerHeight-55);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 controls=new PointerLockControls(camera,renderer.domElement);clock=new THREE.Clock();raycaster=new THREE.Raycaster();
 scene.add(new THREE.HemisphereLight('#f6f2df','#586b5c',2.0));
 const sun=new THREE.DirectionalLight('#ffe2b2',3.2);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 const floor=box(24,.2,24,makeMat('#c8b99d'),0,-.15,0);floor.receiveShadow=true;
 // Warm boutique architecture.
 const plaster=makeMat('#e8e1d2'), green=makeMat('#24483b'), stone=makeMat('#9c9b86');
 box(14,5,.35,plaster,0,2.4,-7);box(.35,5,14,plaster,-7,2.4,0);box(.35,5,14,plaster,7,2.4,0);
 box(14,.25,.45,makeMat('#654b35'),0,4.95,-7);
 // back feature panel + HIRIKETIYO sign
 box(3.8,1.35,.12,green,0,3.1,-6.75);
 const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;const ctx=signCanvas.getContext('2d');ctx.fillStyle='#24483b';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#f3eee1';ctx.font='bold 92px Arial';ctx.textAlign='center';ctx.fillText('HIRIKETIYO',512,155);ctx.font='26px Arial';ctx.fillText('DISCOVER THE SOUTH',512,205);
 const tex=new THREE.CanvasTexture(signCanvas);const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.55,.9),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,3.1,-6.67);scene.add(sign);
 // timber ceiling beams and plants
 for(let i=-2;i<=2;i++)box(.12,.15,13,makeMat('#72563c'),i*2.5,4.7,0);
 const potMat=makeMat('#9b7659'),leafMat=makeMat('#49684d');
 for(const [x,z] of [[-5,-5],[5,-5],[-5,4],[5,4]]){cylinder(.35,.42,.5,potMat,x,.15,z);for(let j=0;j<5;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.12,1.15,8),leafMat);leaf.position.set(x+(Math.random()-.5)*.3,.95,z+(Math.random()-.5)*.3);leaf.rotation.z=(Math.random()-.5)*.8;scene.add(leaf)}}
 createRack(-3.6,-2,[demoProducts[0],demoProducts[1],demoProducts[2]]);
 createRack(3.6,-2,[demoProducts[3],demoProducts[4]]);
 // central island
 box(2.7,.18,1.25,makeMat('#795b3d'),0,.9,1.2);box(2.55,.8,1.1,makeMat('#b9a789'),0,.4,1.2);
 createProductMesh(demoProducts[0],-.65,1.05,1.2);createProductMesh(demoProducts[2],.25,1.05,1.2);
 // windows: bright openings simulated with glowing planes
 const windowMat=new THREE.MeshBasicMaterial({color:'#a8c7bc'});
 const win=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.6),windowMat);win.position.set(-6.78,2.5,-2);win.rotation.y=Math.PI/2;scene.add(win);
 const win2=win.clone();win2.position.set(6.78,2.5,-2);win2.rotation.y=-Math.PI/2;scene.add(win2);
}
function animate(){
 if(!storeActive)return;requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 if(controls.isLocked){
  const speed=3.1*dt;if(move.forward)controls.moveForward(speed);if(move.back)controls.moveForward(-speed);if(move.left)controls.moveRight(-speed);if(move.right)controls.moveRight(speed);
  camera.position.y=1.65;
 }
 productMeshes.forEach((m,i)=>{if(m!==selected)m.position.y=m.userData.baseY+Math.sin(clock.elapsedTime*1.2+i)*.012});
 renderer.render(scene,camera);
}
function startStore(){
 if(storeActive)return;storeActive=true;$('#virtual-store').classList.remove('hidden');document.body.style.overflow='hidden';
 if(!renderer){buildScene()}else{renderer.setSize(innerWidth,innerHeight-55)}
 animate();if(innerWidth>760)controls.lock();toast('Welcome inside the HIRIKETIYO virtual boutique');
}
function exitStore(){storeActive=false;$('#virtual-store').classList.add('hidden');document.body.style.overflow='';if(controls?.isLocked)controls.unlock()}
function inspect(product,mesh){
 selected=mesh||null;if(mesh){mesh.userData.originalPosition=mesh.position.clone();mesh.userData.originalRotation=mesh.rotation.clone();mesh.position.set(camera.position.x,camera.position.y-.05,camera.position.z-1.15);mesh.rotation.set(0,0,0)}
 $('#product-name').textContent=product.name;$('#product-category').textContent=`HIRIKETIYO / ${product.category.toUpperCase()}`;$('#product-description').textContent=product.desc;$('#product-price').textContent=`LKR ${product.price.toLocaleString('en-LK')}`;
 $('#product-modal').classList.remove('hidden');renderPreview(product);
}
function renderPreview(p){
 const host=$('#product-preview');host.innerHTML='';
 const c=document.createElement('canvas');c.width=500;c.height=500;c.style.width='100%';c.style.height='100%';host.appendChild(c);
 const s=new THREE.Scene();s.background=new THREE.Color('#d9d6c9');const cam=new THREE.PerspectiveCamera(35,1,.1,20);cam.position.set(0,1.3,4.2);cam.lookAt(0,.7,0);
 const r=new THREE.WebGLRenderer({canvas:c,alpha:false,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(500,500,false);r.outputColorSpace=THREE.SRGBColorSpace;s.add(new THREE.HemisphereLight('#fff7e8','#667267',2));const l=new THREE.DirectionalLight('#fff0d4',3);l.position.set(-3,5,4);s.add(l);
 const temp=makeProductPreview(p);s.add(temp);r.render(s,cam);
}
function makeProductPreview(p){
 const g=new THREE.Group(),mat=makeMat(p.colour);
 if(p.category==='Accessories'&&p.id==='cap-01'){const a=new THREE.Mesh(new THREE.SphereGeometry(.65,32,20,0,Math.PI*2,0,Math.PI*.58),mat);a.scale.y=.75;a.position.y=.55;g.add(a);const b=new THREE.Mesh(new THREE.CylinderGeometry(.6,.72,.08,32,1,true,0,Math.PI),mat);b.rotation.x=Math.PI/2;b.position.set(0,.25,.35);g.add(b)}
 else{const t=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.55,.22),mat);t.position.y=.65;g.add(t);for(const x of [-.85,.85]){const sl=new THREE.Mesh(new THREE.BoxGeometry(.48,.7,.22),mat);sl.position.set(x,1.05,0);sl.rotation.z=x*.25;g.add(sl)}}
 return g;
}
function returnToShelf(){if(selected?.userData.originalPosition){selected.position.copy(selected.userData.originalPosition);selected.rotation.copy(selected.userData.originalRotation)}selected=null;$('#product-modal').classList.add('hidden')}
function updateCart(){
 $('#cart-count').textContent=cart.reduce((n,x)=>n+x.qty,0);$('#drawer-count').textContent=`(${cart.reduce((n,x)=>n+x.qty,0)})`;
 $('#cart-total').textContent=`LKR ${cart.reduce((n,x)=>n+x.price*x.qty,0).toLocaleString('en-LK')}`;
 const host=$('#cart-items');host.innerHTML='';
 if(!cart.length){host.innerHTML='<div class="empty-cart">Your bag is waiting.<br><small>Explore the virtual store to discover the collection.</small></div>';return}
 cart.forEach(item=>{const row=document.createElement('div');row.className='cart-item';row.innerHTML=`<div><b>${item.name}</b><small>DEMO ITEM · QTY ${item.qty}</small></div><div><b>LKR ${(item.price*item.qty).toLocaleString('en-LK')}</b><br><button data-remove="${item.id}">REMOVE</button></div>`;host.appendChild(row)});
 host.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{cart=cart.filter(x=>x.id!==b.dataset.remove);updateCart()}));
}
function filterCategory(cat){productMeshes.forEach(m=>{const show=cat==='All'||m.userData.product.category===cat;m.visible=show})}
$('#enter-store').addEventListener('click',startStore);$('#enter-nav').addEventListener('click',startStore);
$('#exit-store').addEventListener('click',exitStore);
$('#product-close').addEventListener('click',returnToShelf);$('#return-shelf').addEventListener('click',returnToShelf);
$('#cart-open').addEventListener('click',()=>$('#cart-drawer').classList.add('open'));$('#cart-close').addEventListener('click',()=>$('#cart-drawer').classList.remove('open'));
$('#add-cart').addEventListener('click',()=>toast('Demo checkout is disabled'));
$('#mode-toggle').addEventListener('click',()=>{exitStore();document.querySelector('#collections').scrollIntoView({behavior:'smooth'});toast('2D collection browsing is available below the hero')});
$('#fullscreen').addEventListener('click',()=>{const el=$('#virtual-store');if(!document.fullscreenElement)el.requestFullscreen?.();else document.exitFullscreen?.()});
$('#sound-toggle').addEventListener('click',()=>{soundOn=!soundOn;$('#sound-toggle').textContent=soundOn?'♪':'◖';toast('Ambient sound is not included in this prototype')});
document.querySelectorAll('.category-pills button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.category-pills button').forEach(x=>x.classList.remove('active'));b.classList.add('active');filterCategory(b.dataset.filter)}));
document.querySelectorAll('.collection-card').forEach(b=>b.addEventListener('click',()=>{startStore();setTimeout(()=>{const cat=b.dataset.category;document.querySelectorAll('.category-pills button').forEach(x=>{x.classList.toggle('active',x.dataset.filter===cat)});filterCategory(cat)},100)}));
$('#scene-wrap').addEventListener('click',(e)=>{if(!storeActive||!renderer)return;if(controls.isLocked){controls.unlock();return}const rect=renderer.domElement.getBoundingClientRect();const mouse=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);raycaster.setFromCamera(mouse,camera);const hits=raycaster.intersectObjects(productMeshes.filter(m=>m.visible).flatMap(m=>m.children),true);if(hits.length){let obj=hits[0].object;while(obj&&!obj.userData.product)obj=obj.parent;const p=obj?.userData.product;if(p){const mesh=productMeshes.find(m=>m.userData.product.id===p.id);inspect(p,mesh)}}else if(innerWidth>760)controls.lock()});
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')move.forward=true;if(k==='s'||k==='arrowdown')move.back=true;if(k==='a'||k==='arrowleft')move.left=true;if(k==='d'||k==='arrowright')move.right=true;if(k==='escape'&&$('#product-modal').classList.contains('hidden')===false)returnToShelf()});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')move.forward=false;if(k==='s'||k==='arrowdown')move.back=false;if(k==='a'||k==='arrowleft')move.left=false;if(k==='d'||k==='arrowright')move.right=false});
document.querySelectorAll('.mobile-controls button').forEach(b=>{const key=b.dataset.move;const start=()=>move[key]=true,stop=()=>move[key]=false;b.addEventListener('pointerdown',start);b.addEventListener('pointerup',stop);b.addEventListener('pointerleave',stop);b.addEventListener('pointercancel',stop)});
window.addEventListener('resize',()=>{if(camera&&renderer){camera.aspect=innerWidth/(innerHeight-55);camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight-55);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.1:1.8))}});
$('#menu-toggle').addEventListener('click',()=>toast('Use the collection links below to explore'));
setTimeout(()=>{loadBar.style.width='100%';setTimeout(()=>loading.classList.add('done'),350)},650);
updateCart();
