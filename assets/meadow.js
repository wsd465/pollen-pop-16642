/* Painted once on resize. All meadow geometry is local, using a seeded scatter. */
function paintMeadow(canvas,w,h,ratio){
  const c=canvas.getContext('2d'),pi=Math.PI;
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const k=h/900,W=w/k;
  c.scale(k*ratio,k*ratio);
  let seed=123654;
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
  function grad(y,h,...a){const g=c.createLinearGradient(0,y,0,y+h);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
  function oval(x,y,a,b,col,angle=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,angle,0,2*pi);c.fill()}
  function path(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
  c.fillStyle=grad(0,750,'#8cd6f4','#c2eeff','#fff6cc');c.fillRect(0,0,W,900);
  const light=c.createRadialGradient(W*.46,320,40,W*.46,320,650);
  light.addColorStop(0,'#fffce2aa');light.addColorStop(1,'#fffce200');
  c.fillStyle=light;c.fillRect(0,0,W,900);
  function cloud(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);
    path('M-192 0 Q-194 -13 -134 -18 Q-122 -53 -78 -44 C-57 -137 55 -124 69 -56 Q124 -68 138 -22 Q208 -18 207 -3 Q186 12 -50 9 Q-168 9 -192 0',grad(-98,117,'#fffffc','#fffef1','#fffdf3aa'));
    oval(50,24,118,4,'#ffffef99');oval(-135,15,34,3,'#ffffef99');c.restore();
  }
  cloud(W*.04,255,1.48);cloud(W*.86,183,.71);cloud(W*.28,108,.39);cloud(W*1.015,355,1.38);
  cloud(W*.29,408,.73);cloud(W*.70,360,.5);
  // Distant rounded mountains and flowering hedgerows.
  for(let i=0;i<2;i++){
    const y=562+i*92;
    c.fillStyle=grad(y-140,255,...(i?['#addc96','#e3ec96']:['#90d3bd','#d7edbf']));
    c.beginPath();c.moveTo(0,900);
    for(let x=-2;x<=W+4;x+=3){
      const z=x/W;
      c.lineTo(x,y-88*Math.cos(2*pi*z)+Math.sin(x/89+i*3)*33+Math.sin(x/51)*11);
    }
    c.lineTo(W,900);c.fill();
  }
  for(const side of [0,1]){
    c.save();if(side){c.translate(W,0);c.scale(-1,1)}
    for(let i=0;i<38;i++){
      const x=rand()*W*.42,y=540+140*x/(W*.42)+rand()*90;
      const r=rand()*46+18;
      oval(x,y,r,r*1.15,grad(y-r,r*2,'#b9df84','#78be88'));
    }
    c.restore();
  }
  for(let j=0;j<3;j++){
    const curve=x=>[635,717,795][j]+Math.sin(x/W*5+j*3)*48+Math.cos(x/W*3+j)*28;
    c.fillStyle=grad(560+j*90,235,...[['#e6ed87','#a5d762'],['#d0e770','#87c259'],['#a8d74c','#55aa63']][j]);
    c.beginPath();c.moveTo(0,900);
    for(let x=-1;x<=W+4;x+=4)c.lineTo(x,curve(x));
    c.lineTo(W+1,900);c.fill();
    for(let i=0;i<W*.47;i++){
      const x=rand()*W,y=curve(x)+rand()*120,r=rand()*(2+j*1.5)+.8;
      oval(x,y,r*1.3,r*.78,['#ffffc6','#fff9da','#ffce42','#effc9b','#a2cf4e'][Math.floor(rand()*5)],rand()-.5);
    }
  }
  function leaf(x,y,ang,l,a,b){
    c.save();c.translate(x,y);c.rotate(ang);c.scale(l/100,l/100);
    path('M0 0 Q-47 -57 0 -100 Q45 -55 0 0',grad(-100,110,a,b));
    path('M0 0 Q-9 -43 0 -87 Q-3 -42 5 -7','#ffffff40');c.restore();
  }
  function flower(x,y,r,kind,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    const color=[['#fffef1','#f9efc9','#ebce78'],['#ffff9a','#ffce38','#ef9d12'],['#fff2db','#ffada1','#e66b61']][kind];
    const n=kind===2?6:9;
    for(let i=0;i<n;i++){
      c.rotate(2*pi/n);oval(0,-r*.56,r*.249,r*.508,grad(-r,r,...color));
      oval(-r*.055,-r*.68,r*.047,r*.221,'#ffffff55',.08);
    }
    oval(0,1,r*.385,r*.37,'#df8622');oval(0,-r*.04,r*.37,r*.34,grad(-r*.35,r*.68,'#fff37c','#ffb317'));
    oval(-r*.14,-r*.15,r*.123,r*.067,'#ffffceaa',-.55);c.restore();
  }
  for(let side=0;side<2;side++){
    c.save();if(side){c.translate(W,0);c.scale(-1,1)}
    const edge=Math.min(W*.30,480);
    for(let j=0;j<2;j++)for(let i=0;i<80;i++){
      const x=rand()*edge,y=875+78*j+77*x/edge;
      leaf(x,y,rand()*2-1,(55+rand()*175)*(1-.68*x/edge),...([['#b6dd46','#3c9c58'],['#72c759','#2c915c'],['#cbe852','#73ac30']][i%3]));
    }
    for(const [u,v,r,t] of [[.08,661,35,1],[.41,775,27,0],[.25,755,55,0],[.55,847,44,1],[.72,872,23,0],[.12,853,62,side?0:1],[.33,878,33,2],[.92,900,26,0],[.49,712,15,1]]){
      const x=u*edge,y=v+side*22-rand()*19;
      c.lineWidth=5;c.strokeStyle='#5b9b45';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-20,y+78,x+2,930);c.stroke();
      leaf(x-8,y+83,.85,r*1.65,'#9fd83b','#3e9955');
      flower(x,y,Math.min(r,edge*.175),t,rand()*2);
    }
    c.restore();
  }
  for(let i=0;i<W*.055;i++){
    const x=rand()*W,y=rand()*840,r=rand()*3+1;
    oval(x,y,r,r,'#ffffdf99');
  }
}
