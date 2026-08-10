// Realmcrawl — IA del enemigo.

function aiAct(e){
 const targets=allPlayer().filter(u=>u.alive!==false&&u.hp>0);
 if(!targets.length)return;
 let target=targets[0],bestDist=d(e,target);
 for(const t of targets){const dist=d(e,t);if(dist<bestDist){bestDist=dist;target=t;}}
 const ranged=T[e.type]&&T[e.type].ranged;
 const shotsLeft=S.shots[e.id]||0;
 if(bestDist<=1||(ranged&&shotsLeft>0)){
   performAttack(e,target);
 }else{
   let dx=Math.sign(target.x-e.x),dy=Math.sign(target.y-e.y);
   if(Math.abs(dx)+Math.abs(dy)===2){if(rand(2))dx=0;else dy=0}
   let nx=e.x+dx,ny=e.y+dy;
   if(!unitAt(nx,ny)){e.x=nx;e.y=ny;}
 }
}
