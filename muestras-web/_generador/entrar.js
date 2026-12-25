/* Entrar: el vehículo se ve por fuera; al tocar la ventana la cámara pasa por el vidrio y queda adentro.
   V es la lista de vehículos: foto de afuera (f), «caja» (dónde está, en %), «vidrio» (la ventana, en %) y «cuartos» (fotos de adentro).
   Con «porton», en vez de una ventana se levanta la tapa de atrás (sus dos primeros puntos son la bisagra). */
var d=document,r=d.documentElement,s=d.getElementById('variantes'),e=s.querySelector('.escenario'),af=e.querySelector('img'),vi=e.querySelector('.vidrio'),bo=e.querySelector('.ventana'),sa=e.querySelector('.salir'),cu=e.querySelector('.cuartos'),se=[].slice.call(s.querySelectorAll('.senal')),was=[].slice.call(s.querySelectorAll('.btn-wa')),tapa,
quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,i=0,k=0,W=0,H=0,X=0,Y=0,A=0,B=0,P=[],C=[0,0],F=[0,0],S=1,t=0,tapaA=0,im=null,G=null,mira=[0,0],meta=[0,0],base=[0,0],toco=false,dedo=null,estado='afuera',visto=false,anda=false,ult=0,guion=null,espera,apuro=null;
function mezcla(a,b,x){return a+(b-a)*x}
function suave(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function chica(f){return f.chica&&e.clientWidth<600?f.chica:f.src}
function ancho(){return W>=1100}
function trazo(p){return 'polygon('+p.map(function(q){return q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px'}).join(',')+')'}
/* Encuadre: en la compu la foto cubre todo y el vehículo queda a la derecha; en el celular se acerca hasta el vehículo */
function medir(){
  var v=V[i],R=v.f.w/v.f.h,q=v.caja;W=e.clientWidth;H=e.clientHeight;
  A=ancho()?Math.max(W,H*R):Math.max(Math.min(93*W/(q[2]-q[0]),96*H*R/(q[3]-q[1])),W,H*R);B=A/R;
  X=ancho()?W-A:Math.min(0,Math.max(W-A,W/2-A*(q[0]+q[2])/200));
  Y=Math.min(0,Math.max(H-B,H*.52-B*(q[1]+q[3])/200));
  [af,tapa].forEach(function(x){if(x){x.style.width=A+'px';x.style.height=B+'px'}});
  P=v.vidrio.map(function(p){return [X+A*p[0]/100,Y+B*p[1]/100]});
  var xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys);
  C=[(x0+x1)/2,(y0+y1)/2];S=Math.max(W/(x1-x0),H/(y1-y0))*1.34;F=[(W/2-C[0]*S)/(1-S),(H/2-C[1]*S)/(1-S)];
  bo.style.left=C[0]+'px';bo.style.top=C[1]+'px';bo.style.width=Math.max(56,x1-x0+14)+'px';bo.style.height=Math.max(56,y1-y0+14)+'px';
  var g=bo.querySelector('span'),l=g.offsetWidth/2+10;g.style.setProperty('--d',Math.max(l,Math.min(W-l,C[0]))-C[0]+'px');  /* el cartel no se sale de la pantalla */
  encuadra()}
/* Una foto parada en una pantalla ancha se ve a su alto, con ella misma borrosa detrás */
function encuadra(){if(!G)return;var a=G.w/G.h,p=ancho()&&a<1,w=p?H*a*1.3:Math.max(W,H*a)*(ancho()?1.07:1.03);vi.classList.toggle('parada',p);if(p)vi.style.setProperty('--foto','url('+chica(G)+')');G.iw=w;G.ih=w/a;im.style.width=w+'px';im.style.height=w/a+'px';im.style.left=(W-w)/2+'px';im.style.top=(H-w/a)/2+'px'}
function pinta(){
  var z=Math.pow(S,t),v=V[i],ab=v.porton?tapaA:1,m='translate('+(F[0]+(X-F[0])*z)+'px,'+(F[1]+(Y-F[1])*z)+'px) scale('+z+')';
  af.style.transform=m;af.style.visibility=t>=1?'hidden':'';
  if(tapa){tapa.style.transform=m;tapa.style.visibility=t>=.6?'hidden':'';tapa.firstChild.style.transform=giro(v,ab)}
  vi.style.clipPath=t>=1?'none':trazo(P.map(function(p){return [F[0]+(p[0]-F[0])*z,F[1]+(p[1]-F[1])*z]}));
  if(im&&G){var y=1-t,w0=Math.max(.16,1.75*(P[0]?Math.abs(C[0]-P[0][0])*2:W)/W),q=Math.pow(Math.min(1,w0),y),cx=F[0]+(C[0]-F[0])*z,cy=F[1]+(C[1]-F[1])*z;
    im.style.transform='translate('+(cx-W/2+mira[0]*Math.max(0,G.iw-W)/2*q)+'px,'+(cy-H/2+mira[1]*(G.ih-H)/2*q)+'px) scale('+q+')'}}
/* La tapa gira sobre su bisagra, que en la foto está inclinada */
function giro(v,ab){if(ab<=0)return 'none';var a=v.vidrio[0],b=v.vidrio[1],ux=(b[0]-a[0])*A,uy=(b[1]-a[1])*B,l=Math.sqrt(ux*ux+uy*uy);return 'perspective('+A*.9+'px) rotate3d('+ux/l+','+uy/l+',0,'+(ab*101).toFixed(2)+'deg)'}
function ponerTapa(){if(tapa){tapa.remove();tapa=null}var v=V[i];tapaA=0;if(!v.porton)return;tapa=d.createElement('div');tapa.className='tapa';var p=v.vidrio,x=d.createElement('i');x.style.cssText='background-image:url('+chica(v.f)+');clip-path:polygon('+p.map(function(q){return q[0]+'% '+q[1]+'%'}).join(',')+');transform-origin:'+(p[0][0]+p[1][0])/2+'% '+(p[0][1]+p[1][1])/2+'%';tapa.appendChild(x);e.insertBefore(tapa,bo)}
function cargar(f,listo){var x=new Image();x.decoding='async';x.alt='';x.src=chica(f);(x.decode?x.decode():Promise.reject()).catch(function(){}).then(function(){listo(x)})}
/* Pone la foto de un ambiente; si ya estamos adentro, funde una con otra */
function cuarto(n,luego){var v=V[i],c=v.cuartos[n],turno=++cuarto.n;cargar(c.f,function(x){if(turno!==cuarto.n)return;var antes=im;im=x;G=c.f;k=n;base=c.mira||[0,0];meta=base.slice();mira=base.slice();toco=false;rueda.t=0;vi.appendChild(x);encuadra();
  if(antes){if(t>=1&&!quieto){x.animate([{opacity:0},{opacity:1}],{duration:520,easing:'ease-out'}).onfinish=function(){antes.remove()};antes.animate([{opacity:1},{opacity:0}],{duration:520,easing:'ease-in',fill:'forwards'})}else antes.remove()}
  vi.classList.add('prendida');pinta();chips();if(apuro){var q=apuro;apuro=null;clase('libre',true);return entrar(q)}if(luego)luego()})}
cuarto.n=0;
function chips(){[].forEach.call(cu.children,function(x,j){x.setAttribute('aria-pressed',j===k)})}
function decir(){var v=V[i];se.forEach(function(x,j){x.setAttribute('aria-pressed',j===i)});bo.querySelector('span').textContent=v.toca;was.forEach(function(x){x.href='https://wa.me/'+WA+'?text='+encodeURIComponent(FRASE.replace('{}',v.pide))});
  cu.textContent='';v.cuartos.forEach(function(c,j){var x=d.createElement('button');x.type='button';x.textContent=c.n;x.setAttribute('aria-pressed',j===0);x.addEventListener('click',function(){mano();if(j!==k)cuarto(j)});cu.appendChild(x)})}
function clase(c,si){s.classList.toggle(c,si)}
/* Una sola rueda de dibujo: viaje de la cámara o mirada alrededor */
var viaje=null;
function rueda(h){var dt=Math.min(.05,(h-ult)/1000);ult=h;
  if(viaje){viaje.p=Math.min(1,viaje.p+dt/viaje.dura);var x=viaje.p,q=viaje.tapa;
    if(viaje.va){tapaA=q?suave(Math.min(1,x/q)):1;t=suave(Math.max(0,(x-q)/(1-q)))}else{t=1-suave(Math.min(1,x/(1-q)));tapaA=q?1-suave(Math.max(0,(x-1+q)/q)):1}
    if(!viaje.va){mira[0]*=.9;mira[1]*=.9}pinta();if(viaje.p>=1){var f=viaje.fin;viaje=null;f()}}
  else if(estado==='adentro'){if(!toco){rueda.t+=dt;var j=G.ih-H>Math.max(0,G.iw-W)*2?1:0,l=Math.sin(rueda.t*.5)*(j?.45:.7);meta[j]=Math.max(-1,Math.min(1,base[j]+l));meta[1-j]=base[1-j]}mira[0]+=(meta[0]-mira[0])*Math.min(1,dt*(dedo?18:4));mira[1]+=(meta[1]-mira[1])*Math.min(1,dt*(dedo?18:4));pinta()}
  if(visto&&(viaje||estado==='adentro'))requestAnimationFrame(rueda);else anda=false}
rueda.t=0;
function andar(){if(!anda&&visto){anda=true;ult=performance.now();requestAnimationFrame(rueda)}}
function entrar(luego){if(estado!=='afuera')return;if(!im){apuro=luego||function(){};return}var q=V[i].porton;estado='yendo';clase('yendo',true);
  var fin=function(){t=1;tapaA=1;estado='adentro';clase('yendo',false);clase('dentro',true);sa.hidden=cu.hidden=false;pinta();andar();if(luego)luego()};
  if(quieto)return fin();viaje={p:0,va:true,dura:q?2.3:1.55,tapa:q?.36:0,fin:fin};andar()}
function salir(luego){if(estado!=='adentro')return;var q=V[i].porton;estado='volviendo';clase('dentro',false);clase('libre',false);clase('yendo',true);sa.hidden=cu.hidden=true;
  var fin=function(){t=0;tapaA=0;estado='afuera';clase('yendo',false);pinta();if(k){cuarto(0)}if(luego)luego()};
  if(quieto)return fin();viaje={p:0,va:false,dura:q?1.7:1.1,tapa:q?.36:0,fin:fin};andar()}
function vehiculo(n,luego){var v=V[n],turno=++vehiculo.n;apuro=null;se.forEach(function(x,j){x.setAttribute('aria-pressed',j===n)});
  cargar(v.f,function(x){if(turno!==vehiculo.n)return;var antes=af;cuarto.n++;i=n;k=0;estado='afuera';viaje=null;t=0;clase('dentro',false);clase('libre',false);clase('yendo',false);sa.hidden=cu.hidden=true;vi.classList.remove('prendida');if(im){im.remove();im=G=null}
    x.alt=v.n;e.insertBefore(x,vi);af=x;ponerTapa();medir();decir();pinta();
    if(quieto)antes.remove();else x.animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-out'}).onfinish=function(){antes.remove()};
    setTimeout(function(){if(turno===vehiculo.n)cuarto(0,luego)},quieto?0:420)})}
vehiculo.n=0;
function mano(){clearTimeout(espera);guion=null}
bo.addEventListener('click',function(){mano();clase('libre',true);entrar(function(){(cu.children[1]||sa).focus({preventScroll:true})})});
sa.addEventListener('click',function(){mano();salir(function(){bo.focus({preventScroll:true})})});
se.forEach(function(x,j){x.addEventListener('click',function(){mano();var q=e.getBoundingClientRect().top;if(!ancho()&&q<50)window.scrollBy({top:q-70,behavior:quieto?'auto':'smooth'});if(j!==i)vehiculo(j);else if(estado==='adentro')salir()})});
d.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&estado==='adentro'){mano();salir()}});
/* Mirar alrededor: arrastrando con el dedo o moviendo el mouse */
e.addEventListener('pointerdown',function(ev){if(estado!=='adentro'||ev.target.closest('button,a'))return;mano();toco=true;meta=mira.slice();dedo={x:ev.clientX,y:ev.clientY,a:mira[0],b:mira[1]};e.setPointerCapture(ev.pointerId)});
e.addEventListener('pointermove',function(ev){if(estado!=='adentro'||!G)return;var a=Math.max(30,(G.iw-W)/2),b=Math.max(30,(G.ih-H)/2),q=function(x){return Math.max(-1,Math.min(1,x))};
  if(dedo)meta=[q(dedo.a+(ev.clientX-dedo.x)/a),q(dedo.b+(ev.clientY-dedo.y)/b)];else if(ev.pointerType==='mouse'){var c=e.getBoundingClientRect();toco=true;meta=[-q((ev.clientX-c.left)/W*2-1),-q((ev.clientY-c.top)/H*2-1)]}
  if(quieto){mira=meta.slice();pinta()}});
['pointerup','pointercancel'].forEach(function(n){e.addEventListener(n,function(){dedo=null})});
new IntersectionObserver(function(x){visto=x[0].isIntersecting;r.classList.toggle('arriba',x[0].intersectionRatio>.3);if(visto)andar()},{threshold:[0,.3]}).observe(s);
new ResizeObserver(function(){if(e.clientWidth!==W||e.clientHeight!==H){medir();pinta()}}).observe(e);
s.classList.add('lista');decir();ponerTapa();medir();pinta();
/* El recorrido de muestra: entra solo, muestra un par de ambientes y sigue con otro vehículo; se corta apenas alguien toca */
function sigue(){if(!guion||!guion.length){guion=null;return}var x=guion[0];espera=setTimeout(function(){if(!guion)return;if(!visto||d.hidden)return sigue();guion.shift();
  var a=x[1];if(a==='entrar')entrar(sigue);else if(a==='salir')salir(sigue);else if(typeof a==='number')cuarto(a,sigue);else vehiculo(a.va,sigue)},x[0])}
cuarto(0,function(){if(quieto)return;guion=PASE.slice();sigue()});
