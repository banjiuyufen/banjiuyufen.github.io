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
const lakePixels=buf

// Independent margin tiles. Keep the inner edges transparent around the text.
function slope(points,colour){
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[u,v]=points[i]
  for(let j=x;j<u;j++){
   const t=Math.round(y+(v-y)*(j-x)/(u-x))+(random(3)===0?1:0)
   rect(j,t,1,H-t,colour)
  }
 }
}
function stone(x,y){
 rect(x-4,y,9,4,'65837a');rect(x-3,y-1,7,2,'9eaf91')
 rect(x+1,y+1,4,2,'526f68')
}
function observatory(x,y){
 rect(x-12,y-2,25,3,'586e68')
 disk(x,y-12,10,'547673');disk(x-1,y-12,9,'74998a')
 rect(x-11,y-12,23,3,'446460')
 rect(x+3,y-17,4,5,'52726a')
 for(let j=0;j<15;j++)rect(x-2-j,y-16-Math.floor(j*.7),3,4,'38575b')
 for(let j=0;j<14;j++)dot(x-2-j,y-16-Math.floor(j*.7),'abc0a4')
 rect(x-18,y-27,4,5,'3e6164');rect(x-18,y-27,2,3,'d8a36b')
 rect(x-11,y-10,23,8,'b07b54');rect(x-10,y-9,13,7,'e4bd84')
 for(let z=-8;z<=10;z+=5){
  rect(x+z,y-8,3,5,'775b4f');rect(x+z,y-8,2,4,light)
 }
}
start(112,168)
slope([[0,31],[13,42],[21,41],[32,55],[39,51],[51,71],[67,89],[74,85],[98,118],[111,131]],'e7e2ca')
slope([[0,51],[22,67],[32,63],[51,96],[66,103],[84,132],[112,142]],'cad4bd')
for(let j=0;j<18;j++)rect(random(81),92+random(34),6+random(20),1,'eaead6')
slope([[0,84],[24,96],[46,91],[62,114],[83,128],[112,148]],'a7bcaa')
for(let i=0;i<27;i++){let x=random(68);pine(x,114+Math.floor(x*.5),12+random(35),'779c8e','93af94')}
slope([[0,104],[36,122],[54,116],[78,144],[112,155]],'70998b')
for(const [x,y,h] of [[5,134,98],[20,145,89],[41,136,62],[29,143,56],[60,145,36],[51,139,32],[72,155,26]])pine(x,y,h,'385d59','4e796a')
slope([[0,124],[25,130],[52,137],[80,153],[111,162]],'385d59')
for(let i=0;i<35;i++){
 let x=random(94),y=130+Math.floor(x*.35)+random(17)
 bush(x,y,random(5)+2)
 if(i%3===0)rect(x,y-5,2,2,i%2?gold:red)
}
png('pines')
start(112,168)
slope([[0,140],[17,121],[34,117],[50,87],[64,76],[76,85],[91,55],[112,39]],'e4e2cb')
slope([[0,147],[24,132],[52,109],[72,104],[86,86],[93,88],[112,72]],'c3d2bc')
for(let i=0;i<20;i++)rect(random(90),104+random(22),8+random(16),1,'e7e9d2')
slope([[0,151],[22,138],[42,130],[63,117],[78,122],[112,99]],'94b4a2')
for(let i=0;i<30;i++)pine(82+random(31),131,12+random(34),'618c7f','7ba08d')
slope([[0,164],[20,150],[42,146],[56,127],[94,126],[112,132]],'52776a')
observatory(76,127)
for(let i=0;i<4;i++)stone(64-i*5,129+i*5)
for(let j=0;j<35;j++){
 let x=15+random(98),y=Math.max(131,170-x*.6)+random(11)
 bush(x,y,2+random(5))
}
pine(107,158,86,dark,leaf);pine(99,158,49,dark,leaf)
slope([[0,169],[38,157],[67,152],[91,146],[112,139]],dark)
for(let i=0;i<18;i++)rect(20+random(90),148+random(21),2,2,random(2)?gold:pale)
png('observatory')
start(96,90)
cloud(0,26,53,'eee0bd');cloud(46,46,35,'f1e6cc')
for(let [x,y] of [[26,51],[38,59],[53,54]]){
 rect(x,y,2,1,'7e9b8e');rect(x+4,y-1,2,1,'7e9b8e');dot(x+3,y,'7e9b8e');dot(x+2,y+1,'7e9b8e')
}
png('clouds')
start(96,92)
cloud(49,64,48,'eee0bd');cloud(25,72,20,'f2e7cb')
for(let [x,y,r] of [[26,31,3],[56,20,2],[72,39,4],[49,46,1],[85,13,1]]){
 rect(x-r,y,r*2+1,1,'ddb775');rect(x,y-r,1,r*2+1,'ddb775')
 if(r>2)rect(x-1,y-1,3,3,'e9c17b')
}
png('stars')

// Moonrise. Reuse every ridge, window and ripple of the daytime drawing.
function moonrise(day){
 start(244,156)
 seed=7417
 const blues={
  '192f39':'152137','21434a':'20314b','336060':'255064','50826e':'376075','9db082':'698992',
  'd8c9a7':'93909c','e6d8b8':'c9b1a8','95b2a1':'576f90','b4c4a9':'80869a','62928a':'3e5574','86a895':'697a91',
  '78aaa0':'2a4967','bcc89c':'67869c','568985':'183656','9ac7ac':'517895','c0d2a8':'70959c','649e95':'345879',
  'f9bc65':'5f849f','ffdf95':'88acbf','fff6df':'c7e2d8','eea943':'ecd399','c15436':'984d46','863e30':'4d3546'
 }
 const sky=['202f50','293b64','354e75','45658a','71809e','a8939f','dfa58c']
 for(let x=0;x<W;x++){
  const t=(x-126)/112
  const top=Math.round(6+66*t*t+14*t**4+3*Math.cos(t*11))
  for(let y=Math.max(0,top);y<118;y++){
   const level=Math.min(6,Math.floor((y+(random(5)-2))/14))
   dot(x,y,sky[level])
   if(y<66&&random(108)===0)dot(x,y,random(3)?'8197b3':light)
  }
 }
 function star(x,y){
  rect(x-1,y,3,1,'96afb9');rect(x,y-1,1,3,'96afb9');dot(x,y,paper)
 }
 // Seven stars and a crescent
 for(let [x,y] of [[62,46],[71,41],[81,42],[90,38],[95,46],[107,43],[104,34],[172,32],[196,45]])star(x,y)
 disk(128,49,21,'516b8b');disk(128,49,18,'748ba0')
 for(let y=33;y<=65;y++)for(let x=112;x<=144;x++)
  if((x-128)**2+(y-49)**2<=235)dot(x,y,(x-134)**2+(y-44)**2>212?'fff1bf':'4f6689')
 cloud(147,59,35,'7489a0');cloud(49,66,49,'7b869d')
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const pixel=day.readUInt32BE(y*(W*4+1)+4*x+1)
  if(!pixel)continue
  const c=(pixel>>>8).toString(16).padStart(6,'0')
  if(y<86 && (!(c in blues)||c===paper||c===dark&&y<44))continue
  let tone=blues[c]||c
  if(x>=163&&x<=193&&y>=49&&y<=105){
   if(c===gold||c===light)tone=light
   if(c===green)tone='72989d'
  }
  if(y>=112&&y<145&&c===gold)tone='d2dbca'
  if(y>=115&&y<=125&&x>=101&&x<110&&c===paper)tone='ffdf95'
  dot(x,y,tone)
 }
 for(let i=0;i<15;i++)rect(169+random(15),126+random(13),2+random(4),1,random(3)?'d89960':'ffda89')
 for(let i=0;i<20;i++){
  const x=random(2)?12+random(62):185+random(54)
  dot(x,98+random(44),random(3)?'f9bf5e':'ffffad')
 }
 png('moon')
 return buf
}
const nightPixels=moonrise(lakePixels)

// Each lit tile represents one checked question and answer, in no particular order.
start(217,97)
let count=0
for(let y=0;y<24;y++)for(let x=0;x<54;x++){
 if((x===0&&y===0)||(x===53&&y===23))continue
 let c=['374f70','506889','8786a0','c69291','efa775','eac492'][Math.min(5,Math.floor(y/2))]
 if(y<6&&random(12)===1)c=paper
 if((x-29)**2+(y-9)**2<23)c=y<9?'fff2bf':'ffce60'
 if(y>12-Math.abs(x-28)*.28+Math.sin(.6*x)*2)c='736389'
 if(y>15-Math.abs(x-27)*.36+Math.cos(x*.55)*1.8)c='465675'
 if(y>15)c=Math.abs(x-29)<2+(y-15)*.32+random(3)?[gold,light,paper][random(3)]:['55888f','73a4a3','40747f'][random(3)]
 if(y>23-Math.abs(x-28)*.40+Math.cos(x*.4))c=y<16?'315961':'203f4d'
 rect(x*4+1,y*4+1,3,3,c)
 count++
}
if(count!==1294)throw Error('Unexpected question count')
png('questions')
require('./nightwatch.cjs')({start,rect,dot,disk,png,random,lakePixels,nightPixels})
