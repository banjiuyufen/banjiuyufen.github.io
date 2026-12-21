// Small scenes in the same palette as the main lake. Run via scenery.cjs.
module.exports = ({start,rect,dot,disk,png,random,lakePixels,nightPixels}) => {
 const ink='151c30', deep='22283e', blue='364563', rim='647895', sky='9fc8c4',
       paper='fff2c4', gold='ffd578', amber='ef974d', copper='be613a',
       wood='844437', shade='512e33', coal='231c30', mint='66dda9'
 function view(buf,x,y,u,v,w,h){
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const c=buf.readUInt32BE((v+j)*977+(u+i)*4+1)
   if(c)dot(x+i,y+j,(c>>>8).toString(16).padStart(6,'0'))
  }
 }
 function sprite(x,y,rows){
  const palette={x:ink,o:copper,r:amber,w:paper,y:gold,b:rim,g:mint}
  rows.forEach((s,j)=>[...s].forEach((k,i)=>{if(palette[k])dot(x+i,y+j,palette[k])}))
 }
 const koi=['........xxx.....','.......xrrx.....','..x..xxyooxxx...','.xyxxryyyorrrx..','.xrooyoorrrxwrx.','..xrrrywwwwwwwx.','.xyoxxwwwwwwxx..','.xx...xxrrxx....','........xx......']
 const bird=['xx...........xx','.xx.........xx.','..xxxx...xxxx..','.....xxxxx.....','.......x.......']
 // Three successive exposures, with only the middle one catching the leap.
 start(312,94)
 rect(0,0,312,94,ink)
 for(let i=0;i<3;i++){
  const x=4+103*i
  rect(x,10,98,74,'fbe3b4')
  view(lakePixels,x,10,61,82,98,74)
  for(let j=0;j<10;j++)for(const y of [3,87])rect(x+1+10*j,y,6,4,'e4ce9e')
  for(let j=0;j<10;j++)rect(x+51+random(30),62+random(7),3+random(4),1,j%3?paper:'467f80')
 }
 sprite(60,24,bird)
 sprite(168,48,koi)
 for(const x of [164,170,184,187])rect(x,55+random(8),1,3,paper)
 sprite(272,21,bird)
 sprite(230,33,bird)
 png('film')
 start(176,102)
 rect(0,0,176,102,'2c4169')
 view(nightPixels,0,0,68,30,176,102)
 png('tower')
 // A late evening desk. Keep the small objects legible at 2x scale.
 function desk(lit){
  let state=1294
  function random(n){
   state=(Math.imul(state,1664525)+1013904223)>>>0
   return Math.floor(state/4294967296*n)
  }
  start(320,180)
  const wall=lit?'764332':'343146', edge=lit?'ab6340':'494159'
  rect(0,0,320,180,wall)
  for(let x=0;x<320;x+=10){
   rect(x,0,1,132,lit?'603436':'29273e')
   rect(x+1,0,1,130,edge)
  }
  rect(79,0,227,133,coal);rect(82,0,221,126,wood)
  rect(86,0,212,121,'202f50');view(nightPixels,86,0,27,24,212,121)
  for(const x of [86,292,152,238]){
   rect(x,0,6,122,ink);rect(x+5,0,1,122,blue)
  }
  rect(86,26,209,4,ink);rect(86,29,209,1,blue)
  rect(79,121,227,9,shade);rect(76,121,234,3,edge)
  rect(0,130,320,50,lit?'a95838':'533847')
  for(let i=0;i<70;i++)rect(random(320),131+random(48),6+random(40),1,lit?(i%2?'bf7040':wood):(i%2?'65404c':'462f40'))
  // Books, a pinned photo, and the anglepoise lamp.
  for(let x=2;x<78;x+=9){
   const h=19+random(15)
   rect(x,34-h,8,h,[wood,blue,shade,ink][random(4)])
   rect(x+1,36-h,5,2,lit?amber:rim);rect(x+1,30,6,1,rim)
  }
  rect(0,34,79,5,coal);rect(0,34,79,2,edge)
  rect(24,44,39,32,shade);rect(22,42,39,32,'e1c090')
  view(lakePixels,24,44,108,42,35,24);rect(37,40,9,4,'b7825f')
  if(lit){
   for(let y=74;y<154;y++){
    const w=12+(y-74)*.56
    for(let x=0;x<100;x++)if(Math.abs(x-41)<w&&((x+y)%2===0||Math.abs(x-41)<w*.65))
     dot(x,y,y<130?(x%10===0?'a95a35':'c2793d'):'e49343')
   }
  }
  rect(6,76,5,64,ink);rect(7,76,1,62,rim)
  for(let i=0;i<30;i++)rect(9+i,76-Math.floor(i*.61),2,5,ink)
  disk(9,77,5,coal);disk(9,77,2,edge)
  rect(37,55,8,10,ink)
  for(let i=0;i<13;i++)rect(34-i,61+i,15+i*2,1,i<10?'274349':ink)
  rect(22,74,39,3,ink);rect(25,75,33,2,lit?gold:rim);rect(36,77,10,2,lit?paper:rim)
  rect(0,138,27,5,ink)
  // Monitor with a miniature aquarium.
  rect(71,132,90,14,shade);rect(95,122,42,14,ink);rect(88,135,55,5,ink)
  rect(65,65,98,65,ink);rect(67,63,93,65,lit?'c18150':'756174')
  rect(68,64,90,61,lit?'edd19a':'96828b')
  rect(73,69,80,46,shade);rect(75,71,78,44,ink)
  rect(78,74,72,38,'164256')
  for(let i=0;i<7;i++)rect(78,75+i*5,72,1,'1c4e60')
  sprite(104,87,koi)
  for(const [x,y] of [[123,87],[125,81],[130,78]]){disk(x,y,2,sky);disk(x,y,1,'164256')}
  for(let i=0;i<72;i++){
   const h=2+Math.floor((1+Math.cos(i/6))*3)
   rect(78+i,112-h,1,h,'306767')
   if(i%5===0)rect(78+i,111-h,1,2,mint)
  }
  rect(78,118,15,3,shade);rect(137,119,7,2,mint)
  for(let i=0;i<4;i++)rect(98+3*i,117,1,6,wood)
  // Headphones on a stand.
  rect(185,96,5,45,ink);rect(174,140,28,4,ink)
  for(const [r,w,c] of [[19,3,ink],[20,1,rim]])
   for(let a=0;a<=Math.PI;a+=.025)
    disk(187+Math.round(r*Math.cos(a)),101-Math.round(r*Math.sin(a)),w,c)
  rect(184,96,6,45,ink)
  rect(174,98,26,3,ink)
  for(const x of [166,196]){
   rect(x,96,12,26,ink);rect(x+1,99,10,20,blue)
   rect(x+3,101,6,16,lit?copper:rim);rect(x+4,102,4,14,shade)
   rect(x+4,103,1,11,amber)
  }
  // Copper tube amplifier.
  rect(214,112,94,31,ink);rect(218,142,9,4,ink);rect(289,142,9,4,ink)
  rect(217,115,88,25,lit?copper:'76414a');rect(217,115,88,2,lit?gold:rim)
  for(const x of [226,244,262]){
   rect(x,93,12,20,ink);rect(x+2,91,8,2,ink)
   rect(x+1,95,10,15,lit?'773833':blue);rect(x+1,96,1,10,sky)
   rect(x+4,99,5,10,lit?'ed6a2d':shade);rect(x+6,101,1,8,lit?paper:rim)
   rect(x-1,109,14,4,ink)
  }
  rect(280,92,24,21,ink);rect(281,92,21,2,rim)
  for(const x of [221,244]){
   rect(x,121,21,14,ink);rect(x+2,123,17,10,lit?gold:rim)
   for(let j=0;j<8;j++)dot(x+3+2*j,125,wood)
   for(let j=0;j<7;j++)dot(x+9+Math.floor(j*.5),132-j,ink)
  }
  disk(287,128,10,ink);disk(287,128,8,blue);disk(286,127,6,deep);rect(288,120,2,5,paper)
  // Camera on two notebooks, keyboard and a striped mug.
  rect(10,149,56,14,coal);rect(12,151,54,4,'deb986');rect(13,157,52,4,'b58f71')
  rect(17,128,42,22,ink);rect(27,124,15,6,ink);rect(20,126,6,3,ink)
  rect(18,129,39,5,rim);rect(50,130,5,2,paper)
  disk(37,138,11,coal);disk(37,138,9,rim);disk(37,138,7,deep);disk(36,137,5,ink);disk(34,135,2,sky)
  rect(79,147,98,18,ink);rect(80,146,96,16,lit?'ddad74':'907682')
  for(let j=0;j<3;j++)for(let i=0;i<13;i++){
   rect(83+i*7,148+j*5,6,4,shade);rect(83+i*7,148+j*5,5,3,lit?paper:'bca594')
  }
  rect(110,158,32,3,lit?paper:'bca594')
  rect(207,155,11,10,ink);rect(209,157,7,5,edge)
  rect(188,148,22,22,ink);rect(189,150,20,18,lit?'dcc799':'9294a3')
  rect(189,151,20,3,shade);rect(189,162,20,3,'42706e')
  // A chromatic harmonica.
  rect(237,154,57,12,ink);rect(238,155,55,3,sky);rect(238,163,55,2,rim)
  for(let i=0;i<12;i++)rect(239+i*4,158,1,5,sky)
  rect(294,157,4,5,ink)
  png(lit?'study':'study-blue')
 }
 desk(true)
 desk(false)
}
