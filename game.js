import * as THREE from 'three';

const roster = [
  { id:'krishna', name:'Krishna Sharma', role:'COMMIT MACHINE', icon:'🧑🏽‍💻', color:'#d95e3d', bio:'Every tiny visual tweak has a commit message.', position:[-8,0,6], interactions:[
    { label:'Review the latest commit', response:'“Bas ek chhota sa CSS fix hai bro. But ab button pe hover karoge toh premium wali feeling aayegi.”', focus:4, objective:'Commit review complete. Ab iss polish ko ek actual feature mein convert karo.' },
    { label:'Ask for a real feature', response:'“Theek hai, ek proper ticket de do. Vague bolna mat: ‘kuch bhi bana de’ se production nahi nikalta.”', focus:9, objective:'Krishna is ready for a feature ticket. Portal flow choose karo.' },
    { label:'Suggest a commit freeze', response:'“Freeze? Abhi toh maine seventeen micro-improvements sochi hain. Chalo, release branch bana deta hoon… mann maar ke.”', focus:6, objective:'Release branch created. Demo tak experiments ko side mein rakho.' }
  ] },
  { id:'angad', name:'Angad Dhawan', role:'MENTOR LIAISON', icon:'🧑🏽‍💼', color:'#ec9b4c', bio:'Always has the latest mentor update and a plan.', position:[6,0,-7], interactions:[
    { label:'Ask for mentor feedback', response:'“Mentor ne bola clean flow, proper report, aur demo ke beech mein ‘sir ek minute’ nahi sunna chahiye.”', focus:8, objective:'Mentor feedback received. Project ko focused rakho.' },
    { label:'Request a task board', response:'“Finally, system. Ek owner, ek deadline, aur ‘bhai maine toh socha tha’ wala excuse banned.”', focus:10, objective:'Task board unlocked. Next meeting se pehle ownership assign karo.' },
    { label:'Pitch a wild new idea', response:'“Great idea. Maine usko post-demo folder mein daal diya hai—jahan saare great ideas safely so jaate hain.”', focus:5, objective:'Scope protected. Pehle current portal finish karo.' }
  ] },
  { id:'gurv', name:'Gurv Singla', role:'CORE BUILDER', icon:'🧑🏾‍🔧', color:'#578fe6', bio:'The portal is alive because somebody built it.', position:[5,0,5], interactions:[
    { label:'Ask about the portal', response:'“API chal rahi hai. Edge cases thoda attitude dikha rahe hain. Faculty login do baar test kar lena, warna wahi live demo mein drama karega.”', focus:9, objective:'Portal status acquired. Faculty login test run karo.' },
    { label:'Request report notes', response:'“Architecture ek baar samjha dunga. Uske baad diagram bana dena, warna report bedtime story ban jayegi.”', focus:10, objective:'Architecture notes unlocked. Inko project report mein convert karo.' },
    { label:'Challenge another project', response:'“Apna project solid hai, bas WhatsApp war ki zarurat nahi. Demo khud bol dega: scene kya hai.”', focus:6, objective:'Team energy redirected. Confidence ko demo flow mein lagao.' }
  ] },
  { id:'krish', name:'Krish Mahajan', role:'LOW-PROFILE OPS', icon:'🧑🏽‍💻', color:'#a17be5', bio:'Laptop open. Cursor moving. Situation monitored.', position:[-7,0,-5], interactions:[
    { label:'Ask for testing notes', response:'“Mujhe teen buttons mile jo teen alag cheezein kar rahe hain. User ko psychic powers toh nahi deni na?”', focus:8, objective:'Usability notes unlocked. Confusing portal actions fix karo.' },
    { label:'Hand over a demo script', response:'“Perfect. Script ke hisaab se click karunga. Improvise sirf tab karunga jab Wi-Fi mujhe force kare.”', focus:7, objective:'Demo rehearsal assigned. Happy path ek saath run karo.' },
    { label:'Ask what is running', response:'“Local build, do tabs, ek checklist aur cursor jo kaafi hardworking lag raha hai. Vibes toh productive hain.”', focus:4, objective:'Status check complete. Krish ko ek concrete test case do.' }
  ] },
  { id:'ritesh', name:'Ritesh Kapoor', role:'DEVOPS ORACLE', icon:'🧑🏽‍🚀', color:'#e4609c', bio:'The cloud is a state of mind. Deployment is near.', position:[0,0,-1], interactions:[
    { label:'Ask about deployment', response:'“Pipeline emotionally ready hai. Bas ek environment variable missing hai—classic ‘works on my laptop’ finale.”', focus:10, objective:'Deployment clue found. Production configuration add karo.' },
    { label:'Request a rollback plan', response:'“Yeh hui na mature baat. Ek command deploy ke liye, ek command ‘bhai wapas le lo’ ke liye.”', focus:9, objective:'Rollback plan prepared. Confidence se demo karo.' },
    { label:'Translate the DevOps words', response:'“Build karo, check karo, ship karo, dekhte raho. Baaki buzzwords presentation mein daal dena.”', focus:6, objective:'Deployment ritual decoded. Live portal verify karo.' }
  ] }
];
const $ = (id) => document.getElementById(id);
const input = new Set();
const world = { bounds: 23, blockers:[[-16,-12,8,7],[15,-12,10,8],[-16,13,8,9],[15,13,10,8]] };
let scene, camera, renderer, clock, player, playerInfo, npcs = [], nearest, talking = false, focus = 50;

function chooseAvatar() {
  $('avatarPicker').innerHTML = roster.slice(0,2).map(p => `<button class="avatar-choice" data-id="${p.id}" style="--accent:${p.color}"><span>${p.role}</span><b class="character">${p.icon}</b><h2>${p.name}</h2><p>${p.bio}</p></button>`).join('');
  document.querySelectorAll('.avatar-choice').forEach(button => button.addEventListener('click', () => boot(button.dataset.id)));
}

function boot(id) {
  try {
    playerInfo = roster.find(p => p.id === id);
    const canvas = $('world');
    if (!canvas.getContext('webgl2') && !canvas.getContext('webgl')) throw new Error('WebGL is disabled or unavailable in this browser.');
    scene = new THREE.Scene(); scene.background = new THREE.Color('#86b6dc'); scene.fog = new THREE.Fog('#86b6dc', 28, 65);
    camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, .1, 100); camera.position.set(0,8.8,13);
    renderer = new THREE.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' }); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch (error) {
    showFatal(error);
    return;
  }
  $('startScreen').classList.add('hidden'); $('gameScreen').classList.remove('hidden');
  $('playerName').textContent = playerInfo.name; $('portrait').textContent = playerInfo.icon;
  clock = new THREE.Clock(); makeLights(); makeCampus();
  player = makeAvatar(playerInfo, true); player.position.set(0,0,10); scene.add(player);
  roster.filter(p => p.id !== id).forEach(person => { const npc = makeAvatar(person); npc.position.fromArray(person.position); npc.userData.person = person; npcs.push(npc); scene.add(npc); });
  addEventListener('resize', resize); addEventListener('keydown', keyDown); addEventListener('keyup', e => input.delete(e.key.toLowerCase()));
  toast('Courtyard mein ghoomo, teammate ke paas jao, aur E dabao. Capstone bachana hai.'); animate();
}

function makeLights() {
  scene.add(new THREE.HemisphereLight('#d9ecff','#28463b',2.25));
  const sun = new THREE.DirectionalLight('#fff1c7',3.2); sun.position.set(-15,22,8); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-28; sun.shadow.camera.right=28; sun.shadow.camera.top=28; sun.shadow.camera.bottom=-28; scene.add(sun);
}
function material(color, roughness=.75) { return new THREE.MeshStandardMaterial({ color, roughness, metalness:.03 }); }
function box(w,h,d,color,x,y,z) { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color)); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; scene.add(mesh); return mesh; }
function label(text, color='#fff') {
  const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=100; const c=canvas.getContext('2d'); c.clearRect(0,0,512,100); c.fillStyle='rgba(13,15,34,.78)'; c.beginPath(); c.moveTo(32,14); c.lineTo(480,14); c.quadraticCurveTo(494,14,494,28); c.lineTo(494,72); c.quadraticCurveTo(494,86,480,86); c.lineTo(32,86); c.quadraticCurveTo(18,86,18,72); c.lineTo(18,28); c.quadraticCurveTo(18,14,32,14); c.fill(); c.font='700 38px Space Grotesk, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle=color; c.fillText(text,256,51);
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthTest:false})); sprite.scale.set(3.6,.7,1); return sprite;
}
function makeCampus() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(52,52),material('#3c7754',1)); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
  const grid = new THREE.GridHelper(52,26,'#83ad79','#528364'); grid.position.y=.012; scene.add(grid);
  const roadMat=material('#cab896',.95); const roadA=new THREE.Mesh(new THREE.PlaneGeometry(6,52),roadMat); roadA.rotation.x=-Math.PI/2; roadA.position.y=.018; scene.add(roadA); const roadB=roadA.clone();roadB.rotation.z=Math.PI/2;scene.add(roadB);
  building(-16,-12,8,7,7,'LIBRARY','#46547f'); building(15,-12,10,8,5,'LAB 3','#634d70'); building(-16,13,8,9,5,'HOSTEL','#47667b'); building(15,13,10,8,6,'ICMP HQ','#7e536d');
  [[-11,3],[10,7],[12,-2],[-12,-6],[-4,-12],[3,-13],[19,2],[-20,10],[5,18],[-2,17]].forEach(([x,z],i)=>tree(x,z,1+(i%3)*.18));
  const fountain = new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.4,.45,28),material('#a5b6ca')); fountain.position.set(0,.22,0);fountain.receiveShadow=true;scene.add(fountain); const water=new THREE.Mesh(new THREE.CylinderGeometry(1.85,1.85,.06,28),material('#65b5c9',.25));water.position.set(0,.48,0);scene.add(water);
}
function building(x,z,w,d,h,name,color) { const group=new THREE.Group(); const base=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));base.position.y=h/2;base.castShadow=true;base.receiveShadow=true;group.add(base); const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.35,.26,d+.35),material('#282c4d'));roof.position.y=h+.13;roof.castShadow=true;group.add(roof); for(let i=0;i<3;i++){const win=new THREE.Mesh(new THREE.BoxGeometry(w*.16,h*.18,.035),material('#b8dcdf',.18));win.position.set(-w*.27+i*w*.27,h*.62,d/2+.02);group.add(win);} const sign=label(name);sign.position.set(0,h+.9,d/2+.1);group.add(sign);group.position.set(x,0,z);scene.add(group); }
function tree(x,z,size) { const group=new THREE.Group(); const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.14*size,.2*size,1.4*size,7),material('#5c4230'));trunk.position.y=.7*size;trunk.castShadow=true;group.add(trunk);const leaves=new THREE.Mesh(new THREE.ConeGeometry(.9*size,2.6*size,8),material('#245940'));leaves.position.y=2.3*size;leaves.castShadow=true;group.add(leaves);group.position.set(x,0,z);scene.add(group); }
function makeAvatar(person, isPlayer=false) {
  const group=new THREE.Group(), shirt=material(person.color), skin=material(isPlayer?'#d7a17b':'#ae795d'), hair=material('#24243d');
  const torso=new THREE.Mesh(new THREE.BoxGeometry(.84,1.04,.42),shirt); torso.position.y=1.64;torso.castShadow=true;group.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.42,18,14),skin);head.position.y=2.43;head.castShadow=true;group.add(head);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.45,18,10,0,Math.PI*2,0,.52),hair);cap.position.y=2.63;group.add(cap);
  const limbs=[]; [-.25,.25].forEach(x=>{const leg=new THREE.Mesh(new THREE.BoxGeometry(.23,.78,.25),material('#252641'));leg.position.set(x,.55,0);leg.castShadow=true;group.add(leg);limbs.push(leg);}); [-.57,.57].forEach(x=>{const arm=new THREE.Mesh(new THREE.BoxGeometry(.18,.72,.22),shirt);arm.position.set(x,1.64,0);arm.rotation.z=x*.22;arm.castShadow=true;group.add(arm);limbs.push(arm);});
  const tag=label(isPlayer?`YOU: ${person.name.split(' ')[0]}`:person.name.split(' ')[0],person.color);tag.position.y=3.55;group.add(tag);group.userData={person,limbs,velocity:new THREE.Vector3(),walking:0};return group;
}
function keyDown(e) { const key=e.key.toLowerCase(); input.add(key); if(key==='e'&&nearest&&!talking) openDialogue(nearest.userData.person); if(key==='escape'&&talking) closeDialogue(); }
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
function blocked(pos) { return Math.abs(pos.x)>world.bounds||Math.abs(pos.z)>world.bounds||world.blockers.some(([x,z,w,d])=>Math.abs(pos.x-x)<w/2+1&&Math.abs(pos.z-z)<d/2+1); }
function updatePlayer(dt) {
  const dir=new THREE.Vector3((input.has('d')||input.has('arrowright')?1:0)-(input.has('a')||input.has('arrowleft')?1:0),0,(input.has('s')||input.has('arrowdown')?1:0)-(input.has('w')||input.has('arrowup')?1:0));
  const moving=dir.lengthSq()>0; if(moving){dir.normalize();const speed=input.has('shift')?8.2:4.4; const target=player.position.clone().addScaledVector(dir,speed*dt);if(!blocked(target)){player.position.copy(target);player.rotation.y=THREE.MathUtils.lerp(player.rotation.y,Math.atan2(dir.x,dir.z),Math.min(1,dt*12));}player.userData.walking+=dt*12;} else player.userData.walking=0;
  const swing=moving?Math.sin(player.userData.walking)*.55:0;player.userData.limbs.forEach((limb,i)=>{limb.rotation.x=(i%2?1:-1)*swing;});
}
function updateCamera(dt){const desired=player.position.clone().add(new THREE.Vector3(0,8.5,12.5));camera.position.lerp(desired,1-Math.exp(-dt*4.5));camera.lookAt(player.position.x,1.5,player.position.z-1.5);}
function updateNearby(){let candidate=null,min=2.7;npcs.forEach(n=>{const d=n.position.distanceTo(player.position);if(d<min){min=d;candidate=n;}});nearest=candidate;const prompt=$('interactPrompt');if(candidate&&!talking){$('nearbyName').textContent=candidate.userData.person.name;prompt.classList.remove('hidden');}else prompt.classList.add('hidden');}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(!talking)updatePlayer(dt);npcs.forEach((npc,i)=>{npc.rotation.y=Math.sin(performance.now()/1600+i)*.28;npc.position.y=Math.sin(performance.now()/850+i)*.025;});updateCamera(dt);updateNearby();renderer.render(scene,camera);}
function openDialogue(person){
  talking=true;$('interactPrompt').classList.add('hidden');$('speakerAvatar').textContent=person.icon;$('speakerRole').textContent=person.role;$('speakerName').textContent=person.name;$('dialogueLine').textContent=person.bio;$('dialogue').classList.remove('hidden');
  $('dialogueOptions').innerHTML=`${person.interactions.map((item,index)=>`<button data-interaction="${index}">${item.label}</button>`).join('')}<button id="leave">Keep exploring</button>`;
  document.querySelectorAll('[data-interaction]').forEach(button=>button.onclick=()=>resolveInteraction(person,Number(button.dataset.interaction)));
  $('leave').onclick=closeDialogue;
}
function resolveInteraction(person,index){
  const interaction=person.interactions[index]; focus=Math.min(100,focus+interaction.focus);$('focusCount').textContent=focus;$('focusBar').style.width=`${focus}%`;$('dialogueLine').textContent=interaction.response;$('objectiveText').textContent=interaction.objective;
  $('dialogueOptions').innerHTML=`<button id="leave">${person.name.split(' ')[0]} kaam pe lag gaya</button>`;$('leave').onclick=closeDialogue;toast(`+${interaction.focus} focus — ${person.name.split(' ')[0]} ne ek solid lead de di.`);
}
function closeDialogue(){talking=false;$('dialogue').classList.add('hidden');}
function toast(message){const toast=$('toast');toast.textContent=message;toast.classList.remove('hidden');clearTimeout(toast.timer);toast.timer=setTimeout(()=>toast.classList.add('hidden'),3000);}
function showFatal(error){console.error(error);$('fatalErrorText').textContent=error?.message || 'An unexpected graphics error occurred.';$('fatalError').classList.remove('hidden');}
chooseAvatar();
