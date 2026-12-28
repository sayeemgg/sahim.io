'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches, frame=0, labVisible=true, rotation=0, last=0;
const motion=$('#motion'), lab=$('#lab'), canvas=$('#orbitCanvas'), ctx=canvas.getContext('2d');
function setMotion(value){
 paused=value; document.body.classList.toggle('motion-off',paused);
 motion.setAttribute('aria-pressed',String(paused)); motion.setAttribute('aria-label',paused?'Enable animations':'Pause animations');
 $('.motion-text').textContent=paused?'Motion off':'Motion on';
 if(paused){cancelAnimationFrame(frame);frame=0;draw();$$('.reveal').forEach(e=>e.classList.add('visible')); resetTilt();}
 else start();
}
motion.addEventListener('click',()=>setMotion(!paused));
reduced.addEventListener?.('change',e=>setMotion(e.matches));
$('#year').textContent=new Date().getFullYear();
const menu=$('#menu'), nav=$('#navlinks');
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
$$('#navlinks a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.06});
 $$('.reveal').forEach(el=>observer.observe(el)); document.documentElement.classList.add('js');
 new IntersectionObserver(entries=>{labVisible=entries[0].isIntersecting;if(labVisible)start();else{cancelAnimationFrame(frame);frame=0;}},{threshold:0}).observe(lab);
}
function scrollUpdate(){
 const d=document.documentElement; $('#progress').style.width=(100*d.scrollTop/Math.max(1,d.scrollHeight-d.clientHeight))+'%';
 let current=''; for(const s of $$('main section[id]'))if(s.getBoundingClientRect().top<=150)current=s.id;
 $$('#navlinks a').forEach(a=>a.classList.toggle('current',a.hash==='#'+current));
}
addEventListener('scroll',scrollUpdate,{passive:true});scrollUpdate();
let w=0,h=0;
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(ctx){ctx.setTransform(dpr,0,0,dpr,0,0);draw();}}
function project(x,y,z){
 const a=rotation, b=.44; const X=x*Math.cos(a)+z*Math.sin(a), Z=z*Math.cos(a)-x*Math.sin(a), Y=y*Math.cos(b)-Z*Math.sin(b), D=y*Math.sin(b)+Z*Math.cos(b);
 const scale=3.8/(3.8+D), radius=Math.min(w,h)*.42;
 return [w*.5+X*radius*scale,h*.5+Y*radius*scale,D];
}
function draw(){
 if(!ctx||!w||!h)return;ctx.clearRect(0,0,w,h);ctx.lineWidth=.7;
 const trace=(fn,n=64)=>{ctx.beginPath();for(let i=0;i<=n;i++){const p=project(...fn(i/n*Math.PI*2));i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}ctx.stroke();};
 ctx.strokeStyle='rgba(85,221,237,.23)';
 for(let j=-2;j<=2;j++){const y=j*.3,r=Math.sqrt(1-y*y);trace(t=>[r*Math.cos(t),y,r*Math.sin(t)]);}
 for(let j=0;j<7;j++){const a=j*Math.PI/7;trace(t=>[Math.cos(t)*Math.cos(a),Math.sin(t),Math.cos(t)*Math.sin(a)]);}
 ctx.strokeStyle='rgba(104,219,255,.48)';trace(t=>[1.12*Math.cos(t),.25*Math.sin(t),1.12*Math.sin(t)]);trace(t=>[1.07*Math.cos(t),1.07*Math.sin(t),0]);
 for(let j=0;j<12;j++){const a=j*Math.PI/6,p=project(1.08*Math.cos(a),.25*Math.sin(a),1.08*Math.sin(a));ctx.fillStyle=j%3===0?'#71f5ed':'#4c8ba9';ctx.beginPath();ctx.arc(p[0],p[1],j%3===0?2.6:1.25,0,Math.PI*2);ctx.fill();}
}
function loop(t){frame=0;if(paused||!labVisible||document.hidden)return;rotation+=Math.min(35,t-last)*.00025;last=t;draw();frame=requestAnimationFrame(loop);}
function start(){if(!frame&&!paused&&labVisible&&!document.hidden&&ctx){last=performance.now();frame=requestAnimationFrame(loop);}}
if('ResizeObserver' in window)new ResizeObserver(resize).observe(lab); else addEventListener('resize',resize);resize();
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else start();});
const model=$('#model'),portrait=$('#portraitAssembly');
function resetTilt(){for(const [el,x,y] of [[portrait,'--rx','--ry'],[model,'--mx','--my']]){el.style.setProperty(x,'0deg');el.style.setProperty(y,'0deg');}}
function tilt(area,el,xprop,yprop,limit){area.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=area.getBoundingClientRect();el.style.setProperty(xprop,(-((e.clientY-r.top)/r.height-.5)*limit)+'deg');el.style.setProperty(yprop,(((e.clientX-r.left)/r.width-.5)*limit)+'deg');});area.addEventListener('pointerleave',()=>{el.style.setProperty(xprop,'0deg');el.style.setProperty(yprop,'0deg');});}
tilt(lab,portrait,'--rx','--ry',15);tilt($('#cadViewport'),model,'--mx','--my',22);
const words=['next solution.','better process.','smarter design.'];let wi=0;
setInterval(()=>{if(!paused&&!document.hidden)$('#heroWord').textContent=words[++wi%words.length];},3700);
setMotion(paused);
const angleImages=['tractor-main.webp','tractor-alt.webp'];angleImages.forEach(src=>{const i=new Image();i.src=src;});
$$('.angle').forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.angle);$('#tractorView').src=angleImages[i];$('#angleStatus').textContent='VIEW 0'+(i+1)+' / 02';$$('.angle').forEach(a=>{a.classList.toggle('active',a===b);a.setAttribute('aria-pressed',String(a===b));});}));
$('#zoom').addEventListener('click',e=>{const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Reset CAD render zoom':'Zoom CAD render');b.textContent=on?'⊖':'⊕';model.style.setProperty('--zoom',on?'1.24':'1');});
$$('.filter').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.filter;let count=0;$$('.filter').forEach(a=>{a.classList.toggle('active',a===b);a.setAttribute('aria-pressed',String(a===b));});$$('.project-card').forEach(card=>{card.hidden=f!=='all'&&card.dataset.category!==f;if(!card.hidden){count++;card.classList.add('visible');}});$('#projectCount').textContent=String(count).padStart(2,'0');}));
const projects={
 tractor:{eyebrow:'01 / MECHANICAL DESIGN · SOLIDWORKS',title:'Tractor — 3D Modelling',desc:'A tractor model developed in SolidWorks. The supplied assembly includes individual components such as tyres, rims, hood panels, dashboard, steering wheel, axles, transmission and other mechanical parts.',images:['tractor-main.webp','tractor-alt.webp'],tools:'SolidWorks',bullets:['3D part modelling and assembly work','Mechanical components modelled as separate parts','Blue bodywork with detailed wheel, rim and chassis elements'],note:'The portfolio currently shows your original rendered views with an interactive visual tilt. A true rotate-and-zoom 3D viewer can be added after exporting the SolidWorks assembly to GLB/GLTF.'},
 cnc:{eyebrow:'02 / ERGONOMICS & WORKSPACE · SOLIDWORKS',title:'Ergonomic CNC Workstation',desc:'A CAD-based workstation layout bringing together a CNC machine, operator desk, seating, storage and supporting work areas. The design explores how the operator environment and equipment can be arranged as one workspace.',images:['cnc-overview.webp','cnc-detail.webp','cnc-top.webp','cnc-collage.webp'],tools:'SolidWorks',bullets:['Overall workstation and equipment layout','Operator desk, chair and storage arrangement','Top, perspective and detail views for design communication'],note:'Presented from the CAD screenshots supplied. Original SolidWorks source files are currently unavailable.'},
 shovel:{eyebrow:'03 / HUMAN-CENTRED PRODUCT DESIGN',title:'Ergonomic Shovel',desc:'An ergonomic hand-tool concept intended to improve comfort and adaptability during digging tasks. The supplied design shows a dual-handle arrangement, adjustable shaft concept and a shaped blade.',images:['shovel-main.webp','shovel-poster.webp'],tools:'CAD product design',bullets:['Angled and adjustable handle concept','Multiple grip positions to support wrist alignment','Curved blade geometry and adjustable shaft concept'],note:'The poster describes the design intent; no measured ergonomic validation results have been supplied.'},
 library:{eyebrow:'04 / CAD & SPATIAL LAYOUT · AUTOCAD',title:'University Library Plan',desc:'An AutoCAD floor-plan drawing for a university library, showing reading and study areas, shelving rows, service spaces, circulation and labelled air-conditioning locations.',images:['library-plan.webp'],tools:'AutoCAD',bullets:['2D architectural floor-plan drafting','Arrangement of reading, shelving and support areas','Spatial planning and drawing presentation'],note:'Only the supplied plan drawing is currently available; no 3D building model or elevations have been provided.'},
 drain:{eyebrow:'05 / PRODUCT DEVELOPMENT · ACADEMIC GROUP PROJECT',title:'Automated Drain Cleaner',desc:'A three-member academic group project focused on a semi-automatic mechanism to remove solid waste from roadside drains. The concept uses an inclined mesh plate to separate solid waste from wastewater and collect the waste in a designated bin.',images:['drain-exhibition.webp','drain-prototype.webp'],tools:'Mechanical design · Prototype development',bullets:['Inclined mesh plate for separating solid waste','Waste bin collection arrangement','Physical prototype presented at a university project exhibition','Project objective: reduce manual drain-cleaning effort and improve worker safety'],note:'This was a collaborative three-member project. The supplied poster and exhibition photograph are used as the project evidence.'}
};
const dialog=$('#projectDialog'),content=$('#dialogContent');
dialog.setAttribute('aria-label','Project and certificate details');
function showDialog(label,html){$('#dialogLabel').textContent=label;content.innerHTML=html;dialog.showModal();document.body.style.overflow='hidden';dialog.scrollTop=0;$('#closeDialog').focus();}
function openProject(key){const p=projects[key];if(!p)return;
 showDialog(p.eyebrow,'<div class="dialog-grid"><div><div class="gallery-main"><img id="galleryImage" src="'+p.images[0]+'" alt="'+p.title+' — view 1"></div><div class="gallery-thumbs">'+p.images.map((src,i)=>'<button class="thumb'+(i===0?' active':'')+'" aria-label="Show view '+(i+1)+'" aria-pressed="'+(i===0)+'" data-i="'+i+'"><img src="'+src+'" alt=""></button>').join('')+'</div></div><div class="dialog-copy"><h2>'+p.title+'</h2><p>'+p.desc+'</p><h4>TOOLS / AREA</h4><p>'+p.tools+'</p><h4>PROJECT HIGHLIGHTS</h4><ul>'+p.bullets.map(x=>'<li>'+x+'</li>').join('')+'</ul><p>'+p.note+'</p></div></div>');
 $$('.thumb',dialog).forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.i);$('#galleryImage').src=p.images[i];$('#galleryImage').alt=p.title+' — view '+(i+1);$$('.thumb',dialog).forEach(a=>{a.classList.toggle('active',a===b);a.setAttribute('aria-pressed',String(a===b));});}));
}
$$('[data-project]').forEach(b=>b.addEventListener('click',()=>openProject(b.dataset.project)));
$('#certificate').addEventListener('click',()=>showDialog('PRAN INDUSTRIAL ATTACHMENT / CERTIFICATE','<div class="certificate-full"><img src="pran-certificate.webp" alt="Original PRAN Industrial Park attachment certificate issued to MD. Sahim Mollah"><a class="btn primary" href="pran-certificate.webp" target="_blank" rel="noopener">Open original certificate ↗</a></div>'));
$('#closeDialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>document.body.style.overflow='');
const skillData={design:['ENGINEERING & DESIGN','Design with purpose.',['SolidWorks','AutoCAD','MATLAB'],'3D modelling, technical drawings and analytical engineering tools.'],data:['DATA & PRODUCTIVITY','Organise. Analyse. Communicate.',['Advanced Excel','Microsoft Word','PowerPoint'],'Data organisation, reporting and professional presentation.'],code:['PROGRAMMING','Keep learning.',['Python','Machine Learning · Learning'],'Programming fundamentals and an evolving interest in machine learning.'],people:['WORKING STYLE','Engineering is a team effort.',['Teamwork','Problem-solving','Multitasking','Time management'],'Collaborative working, practical problem-solving and effective time management.']};
$$('.skill').forEach(b=>b.addEventListener('click',()=>{const [label,title,tiles,desc]=skillData[b.dataset.skill];$$('.skill').forEach(a=>{a.classList.toggle('active',a===b);a.setAttribute('aria-pressed',String(a===b));});$('#skillOutput').innerHTML='<small>'+label+'</small><h3>'+title+'</h3><div class="tool-tiles">'+tiles.map(x=>'<span>'+x+'</span>').join('')+'</div><p>'+desc+'</p>';}));
$('#copyEmail').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('sahimmllh@gmail.com');b.textContent='Email copied ✓';}catch{b.textContent='sahimmllh@gmail.com';}setTimeout(()=>{b.innerHTML='Copy email address <b>⧉</b>';},2200);});
