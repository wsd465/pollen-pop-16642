/* Vector artwork for the hive, three pollen varieties and the garden bee. */
function artwork(c){
  const tau=Math.PI*2;
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
  }
  function ink(fill,stroke,line=1,p){
    c.lineJoin='round';c.lineCap='round';
    if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
    if(stroke){c.lineWidth=line;c.strokeStyle=stroke;p?c.stroke(p):c.stroke()}
  }
  function oval(x,y,rx,ry,fill,stroke,l,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);ink(fill,stroke,l);
  }
  function path(d,f,s,l){ink(f,s,l,new Path2D(d))}
  function at(x,y,k,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
  function polygon(pts,round,fill,stroke,line){
    c.beginPath();
    const last=pts[pts.length-1],first=pts[0];
    c.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
    pts.forEach(([x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];c.arcTo(x,y,u,v,round)});
    c.closePath();ink(fill,stroke,line);
  }
  function hex(r,round,fill,stroke,line){
    polygon(Array.from({length:6},(_,i)=>[r*Math.cos(tau*i/6),r*Math.sin(tau*i/6)]),round,fill,stroke,line);
  }
  function star(x,y,r,col='#fff9be',a=0){
    at(x,y,r,a,()=>path('M0 -1 Q.16 -.12 .8 0 Q.12 .16 0 1 Q-.12 .16 -.8 0 Q-.16 -.12 0 -1',col));
  }
  const colors=[null,['#be5806','#ff9420','#ffdb24','#fff88d','#f78219'],['#b0364c','#ee4857','#ff8090','#ffbeb0','#ff6374'],['#147784','#07a69e','#31d7bd','#a4ffdc','#18b6ad']];
  function bloom(x,y,r,t,angle=0){
    at(x,y,r/40,angle,()=>{
      const [edge,dark,body,light,heart]=colors[t],n=[0,6,5,8][t];
      function petals(offset,fill,stroke,line){
        c.beginPath();
        for(let i=0;i<n;i++){
          const a=tau*i/n-Math.PI/2,half=Math.PI/n;
          const point=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r+offset];
          const base=t===3?24:23;
          if(!i)c.moveTo(...point(a-half,base));
          c.bezierCurveTo(...point(a-half*.98,45),...point(a+half*.98,45),...point(a+half,base));
        }
        c.closePath();ink(fill,stroke,line);
      }
      petals(3,dark,edge,4);petals(0,gradient(-38,78,light,body,dark),edge,2.6);
      for(let i=0;i<n;i++){
        const a=tau*i/n;
        at(0,0,1,a,()=>{
          oval(-3,-30,5,2.4,'#fffce3ac',null,0,-.24);
          path('M-2 -14 L0 -26 L2 -14','#ffffff45');
        });
      }
      oval(0,1,16,16,heart,edge,1.2);
      oval(0,-1,14,14,gradient(-15,28,'#fffffb','#ffefad'),'#fffce1',2);
      if(t===1)oval(0,-1,6,6,'#ffa31c');
      if(t===2)path('M0 7 C-16 -3 -5 -12 0 -6 C5 -12 16 -3 0 7','#f55e70');
      if(t===3)star(0,-1,10,'#14b6a4');
    });
  }
  function bee(x,y,k,t,blink=false){
    at(x,y,k,-.105,()=>{
      const brown='#643419',gold=gradient(-53,114,'#fff993','#ffdb42','#ffae1c');
      path('M30 53 Q30 72 20 82 Q10 72 7 55',brown,brown,3);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        at(35,12,1,.2*Math.sin(t*.018),()=>{
          path('M-3 6 C14 -58 77 -67 68 -27 Q60 5 6 12 C50 -2 71 33 39 37 Q15 39 -3 6',gradient(-41,77,'#ffffff','#c1eff9','#f7ffff'),brown,5);
          path('M14 -3 Q38 -12 48 -26 M18 15 L39 23',null,'#87ccdc',3);
          oval(49,-33,9,5,'#fff',null,0,-.62);
        });c.restore();
      }
      at(11,36,1,-.2,()=>{
        oval(0,0,43,36,gold,brown,5);
        c.save();c.clip();path('M-50 -3 Q0 23 50 -3 L50 12 Q0 41 -50 12 M-41 26 Q0 44 41 26 L27 45 L-30 45',brown);c.restore();
      });
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        path('M24 -41 Q28 -73 46 -70',null,brown,5);
        oval(47,-70,8,8,brown);oval(45,-73,3,2,'#ffffff8c');c.restore();
      }
      path('M-61 0 C-62 -40 -32 -58 0 -56 C39 -56 62 -34 61 1 Q61 44 0 43 Q-60 43 -61 0',gold,brown,5);
      path('M-43 -27 Q-28 -47 -5 -45',null,'#fff9bd',7);
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        oval(39,13,11,6,'#ff9062');
        if(blink)path('M14 1 Q23 -9 30 1',null,brown,4);
        else {oval(23,-2,7,10,'#432618');oval(21,-6,2.6,3,'#fff')}
        oval(32,40,9,12,brown,null,0,.52);c.restore();
      }
      path('M-10 10 Q0 17 10 10 Q9 25 0 25 Q-8 25 -10 10',brown,brown,3);
      path('M-6 19 Q0 15 6 19 Q0 26 -6 19','#ff9779');
      bloom(-44,-42,19,2,-.25);
    });
  }
  const S=62,H=S*Math.sqrt(3);
  const coords=[[0,-2*H],[1.5*S,-1.5*H],[3*S,-H],[3*S,0],[3*S,H],[1.5*S,1.5*H],[0,2*H],[-1.5*S,1.5*H],[-3*S,H],[-3*S,0],[-3*S,-H],[-1.5*S,-1.5*H]];
  function pos(i){
    i=(i%12+12)%12;const a=Math.floor(i),f=i-a,b=(a+1)%12;
    return coords[a].map((v,j)=>v*(1-f)+coords[b][j]*f);
  }
  function base(){
    const shell=(dy,r,fill)=>{
      at(0,dy,1,0,()=>hex(224,35,fill));
      for(const [x,y] of coords)at(x,y+dy,1,0,()=>hex(r,18,fill));
    };
    c.save();c.shadowColor='#79451342';c.shadowOffsetY=14;c.shadowBlur=22;
    // A single backing avoids casting shadows between the connecting cells.
    hex(256,52,'#a75c19');c.restore();
    shell(10,71,'#994713');shell(6,69,'#ec8716');shell(0,70,'#ae5b1c');
    shell(-1,67,'#fff5bc');shell(1,62,'#ffbe30');
    hex(183,30,gradient(-153,293,'#ffcf43','#ffb320','#ed8415'),'#ffeb79',6);
    hex(162,33,gradient(-150,300,'#ffae25','#ffde63','#fff2a4'),'#d57818',4);
    hex(152,30,null,'#fff28c',4);
    for(const [x,y] of coords)at(x,y,1,0,()=>{
      hex(61,14,gradient(-55,105,'#fff9b1','#ffda52','#ffb11e'),'#ffeb8f',2);
      hex(52,13,'#fff49e');
      at(0,-2,1,0,()=>hex(51,13,gradient(-44,90,'#b9621e','#e69625','#ffbf38')));
      at(0,1,1,0,()=>hex(47,10,gradient(-40,82,'#ed9e36','#ffc652','#ffdb73')));
      hex(16,5,null,'#dd852245',3);
    });
    for(const [x,y,r] of [[-91,-65,11],[89,64,13],[-71,70,7],[93,-64,6],[67,-90,11]])star(x,y,r);
    oval(0,89,57,9,'#ce711e50');
  }
  return {at,ink,oval,hex,star,bloom,bee,pos,base,gradient,colors,path};
}
