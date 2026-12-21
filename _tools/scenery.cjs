// Original pixel tiles for the header and paper index. Run with Node from the repo root.
const fs = require('fs'), zlib = require('zlib')
let seed=111, W,H,buf
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function start(w,h){W=w;H=h;buf=Buffer.alloc((W*4+1)*H)}
function dot(x,y,c){
 x=Math.floor(x);y=Math.floor(y)
 if(x>=0&&x<W&&y>=0&&y<H)buf.writeUInt32BE(parseInt(c+'ff',16),y*(W*4+1)+x*4+1)
}
function rect(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)dot(x+i,y+j,c)}
function disk(x,y,r,c){for(let i=-r;i<=r;i++){let d=Math.round(Math.sqrt(r*r-i*i));rect(x-d,y+i,d*2+1,1,c)}}
function png(name){
 function chunk(t,b){
  let data=Buffer.concat([Buffer.from(t),b]),out=Buffer.alloc(data.length+8);out.writeUInt32BE(b.length);data.copy(out,4)
  let n=-1;for(let x of data){n^=x;for(let j=0;j<8;j++)n=(n>>>1)^((n&1)?0xedb88320:0)}
  out.writeUInt32BE((~n)>>>0,out.length-4);return out
 }
 let head=Buffer.alloc(13);head.writeUInt32BE(W);head.writeUInt32BE(H,4);head[8]=8;head[9]=6
 fs.writeFileSync('assets/pixel/'+name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',head),chunk('IDAT',zlib.deflateSync(buf)),chunk('IEND',Buffer.alloc(0))]))
}
const ink='192f39',dark='21434a', leaf='336060',green='50826e', pale='9db082',light='ffdf95',paper='fff6df',red='c15436',gold='eea943'
start(244,156)
function cloud(x,y,w,c){
 for(let j=0;j<w;j++) {
 let h=Math.round((1+Math.sin(j/w*Math.PI*2-1.6))*(3+Math.sin(j*.35)*1.3+Math.sin(j*.75)*.5))
 rect(x+j,y-h,1,h+1,c)
 }
 rect(x-4,y+2,w*.65,1,c);rect(x+w*.8,y+2,w*.31,1,c)
}
cloud(39,44,49,'f3e3c3');cloud(152,29,54,'f5dfb4');cloud(169,55,44,'f7dba9')
disk(127,57,27,'ffdc86');disk(127,57,24,'ffb954')
for(let y=57;y<82;y++)for(let x=99;x<=155;x++)if((x-127)**2+(y-57)**2<570)dot(x,y,y<65?'ffa14c':'f38243')
cloud(62,66,55,'f9d796');rect(121,65,8,1,paper);rect(141,51,24,1,paper);rect(153,49,22,1,paper)
for(let [x,y] of [[76,27],[89,24],[85,32],[161,42],[56,56]]){
 rect(x,y,2,1,dark);rect(x+4,y-1,2,1,dark);dot(x+3,y,dark);dot(x+2,y+1,dark)
}
function ridge(start,pts,base,c,shade,rough=3){
 let d=0
 for(let i=1;i<pts.length;i++){
 let [x,y]=pts[i-1],[u,v]=pts[i]
 for(let a=x;a<u;a++){
 d=Math.max(-rough,Math.min(rough,d+random(3)-1))
 let t=Math.round(y+(v-y)*(a-x)/(u-x)+d*.65)
 rect(a,t,1,base-t,c)
 if(shade)for(let j=0;j<6+random(6);j++)if(random(6)>j*.6)dot(a,t+j,shade)
 }
 }
}
ridge(0,[[18,104],[36,88],[49,91],[70,70],[74,73],[88,58],[100,76],[108,75],[125,86],[153,69],[164,71],[183,51],[203,68],[223,54],[244,73]],108,'d8c9a7','e6d8b8')
ridge(0,[[17,108],[32,96],[48,92],[62,79],[76,85],[87,74],[95,81],[101,79],[116,93],[127,98],[139,94],[160,79],[172,82],[186,69],[198,79],[221,56],[244,68]],109,'95b2a1','b4c4a9')
ridge(0,[[5,115],[34,105],[48,101],[65,93],[82,99],[99,93],[107,100],[117,102],[124,110],[149,99],[165,84],[181,98],[219,72],[244,74]],113,'62928a','86a895')
for(let i=0;i<35;i++)rect(35+random(180),99+random(14),4+random(28),1,'b4c4a9')
function pine(x,b,h,a,c){
 rect(x,b-h,1,h,a)
 for(let j=2;j<h-3;j++){
 let w=Math.floor((j/5+1)*(1-(j%Math.max(3,Math.floor(h/8)))/h*3))
 for(let u=-w;u<=w;u++){
  if(random(7)==0&&Math.abs(u)>1)continue
  dot(x+u,b-h+j+Math.floor(Math.abs(u)*.48),u<0&&random(3)?c:a)
 }
 }
}
for(let i=0;i<78;i++){let x=18+random(88);pine(x,114,Math.floor(5+Math.sin((x-18)/88*Math.PI)*9+random(6)),leaf,green)}
for(let x=5;x<W;x++){
 let top=112+Math.max(0,Math.floor((47-x)/5))
 rect(x,top,1,156-top,'78aaa0')
 for(let y=top;y<156;y++){
 let k=random(35)
 if(Math.abs(x-127)<14+(y-110)*.48+k*.24)dot(x,y,k<12?'f9bc65':light)
 else if(y<117)dot(x,y,'bcc89c')
 }
}
for(let i=0;i<350;i++){
 let x=10+random(232),y=113+random(43)
 rect(x,y,random(14)+1,1,Math.abs(x-126)<24?(random(3)?paper:gold):['568985','9ac7ac','c0d2a8','649e95'][random(4)])
}
ridge(0,[[144,125],[151,117],[160,117],[166,104],[184,100],[192,104],[208,94],[223,90],[244,86]],127,dark,leaf)
function bush(x,y,r){
 disk(x,y,r,dark)
 for(let j=0;j<r*3;j++){
 let a=random(628)/100,k=random(r+1),u=Math.cos(a)*k,v=Math.sin(a)*k
 disk(x+u,y+v,1+random(3),v<0?leaf:dark)
 if(v<-r*.5)rect(x+u,y+v-2,2,1,random(3)?green:pale)
 }
}
for(let i=0;i<20;i++)pine(195+random(49),105,22+random(40),dark,leaf)
for(let j=0;j<26;j++)bush(159+random(77),99+random(13),3+random(8))
function tower(x,y){
 rect(x-11,y-2,23,3,ink);rect(x-10,y-3,21,2,pale)
 for(let k=0;k<4;k++){
  let w=10-k*2,top=y-k*11-11
  rect(x-w,top,w*2+1,8,red);rect(x,top,w,8,'863e30')
  for(let i=-w;i<=w;i+=4){
    rect(x+i,top,1,8,ink);rect(x+i+1,top+2,2,4,i>=0?gold:light)
  }
  rect(x-w-3,top+7,w*2+7,1,ink)
  for(let i=-w-6;i<=w+6;i++){
   let u=Math.abs(i),h=Math.ceil((w+6-u)**2/(w+6)*.45)
   let v=top-(u>=w+4?u-w-3:0)
   rect(x+i,v-h,1,h+2,ink);rect(x+i,v-h,1,1,i<=0?green:leaf)
   if(i%3===0&&h>1)rect(x+i,v-h+1,1,h-1,dark)
  }
 }
 rect(x,y-55,1,8,ink);rect(x-1,y-53,3,2,red);dot(x,y-56,gold)
}
tower(178,105)
for(let j=0;j<19;j++)bush(187+random(42),108+random(10),3+random(6))
for(let j=0;j<18;j++)bush(154+random(13),114+random(4),2+random(3))
for(let i=0;i<74;i++)rect(145+random(88),125+random(9),2+random(9),1,[dark,leaf,'568985'][random(3)])
// A skiff crossing the reflection
rect(91,126,18,1,ink);rect(93,127,14,1,dark)
rect(100,115,1,11,ink)
for(let i=0;i<9;i++)rect(101,116+i,1+Math.floor(i*.66),1,paper)
rect(95,130,10,1,leaf)
ridge(0,[[0,151],[13,142],[29,143],[46,137],[56,141],[62,142],[80,156],[150,160],[180,147],[198,146],[213,134],[244,126]],156,ink,dark)
for(let j=0;j<18;j++){let x=8+random(49);pine(x,150,10+random(30),dark,leaf)}
for(let [x,y,h] of [[28,149,53],[16,149,39],[42,153,37],[219,146,72],[233,148,102],[211,145,50],[241,148,83]])pine(x,y,h,ink,dark)
for(let j=0;j<85;j++){
 let x=random(245);if(x>71&&x<170)continue
 let y=(x<71?146:150)+random(11)-Math.max(0,Math.floor((x-180)*.27))
 bush(x,y,random(6)+2)
 if(random(3)==0)rect(x,y-5,2,2,random(2)?gold:red)
}
png('lake')
