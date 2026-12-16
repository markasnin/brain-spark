// Small landscape illustrations share a 240 × 112 frame and chunky silhouettes.
const arcadeArt = (() => {
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const gold='#ffcb45', cream='#fff6d7', navy='#263652', coral='#ff7858', aqua='#62ead4';
  const eye=(x,y)=>circle(x,y,5,navy)+circle(x+1,y-2,1.6,'white');
  const hills=(c,d)=>path('M0 77Q43 28 120 81Q200 25 240 68V112H0Z',c)+path('M0 85Q60 57 124 98Q197 60 240 82V112H0Z',d);
  const shine=(x,y)=>`<g transform="translate(${x} ${y})">${path('M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8',cream)}</g>`;
  const scenes={
    fishing:b=>hills('#248db5','#13678c')+repeat(8,i=>circle(16+i*30,12+(i*37)%76,2+i%4,'#ffffff66'))+
      path('M100 57L58 32Q50 60 61 85Z',coral)+path('M97 42Q113 7 137 29L138 43M117 70Q133 104 142 74',gold)+
      path('M78 58Q104 16 150 32Q173 39 177 60Q167 87 126 83Q96 81 78 58',coral)+
      path('M104 35Q93 55 102 77L116 82Q107 57 119 31M136 30Q120 58 135 83L145 81Q133 54 148 32',cream)+eye(157,51)+circle(160,64,4,'#ffad84')+shine(190,36)+repeat((b?.caught.size||0)/2,i=>circle(36+i*42,97,6,gold)),
    rocket:b=>circle(34,93,38,'#7368bc')+circle(20,81,9,'#594997')+circle(49,99,6,'#594997')+circle(202,28,15,'#ffaf70')+
      '<ellipse cx="202" cy="28" rx="25" ry="5" fill="none" stroke="#ffe2a9" stroke-width="3" transform="rotate(-20 202 28)"/>'+
      `<g transform="translate(${b?Math.round((b.moves.length/b.lanes.length-.5)*110):0} 0) rotate(39 120 56)">`+path('M103 73L120 110L137 73',coral)+path('M112 76L120 97L128 76',gold)+
      path('M105 49Q81 55 87 89L110 73H130L153 89Q159 55 135 49',coral)+path('M120 2Q90 29 103 77H137Q150 29 120 2',cream)+
      path('M120 2Q109 11 105 24H135Q131 11 120 2',coral)+circle(120,45,14,navy)+circle(120,45,10,'#55cce2')+circle(117,42,3,'white')+'</g>'+shine(65,25)+shine(164,84),
    dungeon:b=>hills('#614d86','#40365f')+circle(56,27,16,cream)+repeat(2,i=>box(69+i*76,38,26,62,3,'#9187b8')+path(`M${63+i*76} 39l19-30 19 30Z`,coral)+box(79+76*i,48,6,15,3,navy))+
      box(92,46,56,58,3,'#c6b8de')+repeat(4,i=>box(92+15*i,36,11,16,2,'#c6b8de'))+path('M104 104V75A16 16 0 0 1 136 75V104',navy)+circle(120,76,7,gold)+box(117,76,6,14,1,gold)+shine(188,52)+repeat(b?.route.length||0,i=>circle(40+i*24,103,5,gold)),
    chef:b=>repeat(12,i=>box(i*22-12,-8,22,34,11,i%2?cream:'#ed656b'))+box(0,91,240,24,0,'#bd6851')+
      box(63,88,114,10,5,cream)+path('M81 59H159L150 88H90Z',navy)+repeat(5,i=>box(95+11*i,64,5,19,2,'#8ca8da'))+
      box(76,45,88,22,11,'#fff4df')+box(88,33,64,20,10,'#ffd8e1')+box(101,22,38,19,10,'#fff4df')+circle(120,20,10,'#d33152')+circle(117,17,3,'#ffa99c')+eye(104,54)+eye(136,54)+path('M114 55Q120 64 126 55',navy)+shine(51,56)+shine(192,73)+repeat(b?.served.length||0,i=>circle(96+i*24,42,5,coral)),
    builder:b=>circle(184,30,17,cream)+repeat(9,i=>box(i*30-8,46+i*17%38,26,82,3,'#5c91aa'))+
      repeat(3,i=>box(66+i*37,[49,14,34][i],34,100,4,[coral,navy,gold][i])+repeat(8,j=>box(72+i*37+j%2*13,[57,22,42][i]+Math.floor(j/2)*18,9,11,2,b?(j/8<b.built[i]/b.heights[i]?gold:"#64798f"):(j%3?cream:aqua))))+box(0,101,240,11,0,'#428279'),
    trail:b=>circle(171,30,19,cream)+hills('#5aa883','#347e69')+path('M86 112Q204 87 121 82Q62 76 125 57Q95 72 138 74Q238 83 144 112', '#ffda91')+
      repeat(4,i=>path(`M${[12,45,172,200][i]} ${[93,75,93,77][i]}l16-46 16 46Z`,'#225966'))+
      box(114,18,5,46,2,navy)+path('M119 18L156 30L119 44Z',coral)+shine(90,36)+repeat(b?.path.length||0,i=>circle(95+Math.sin(i)*22+7*i,108-7*i,4,gold)),
    vault:b=>repeat(3,i=>circle(120,56,103-i*16,'#ffffff10'))+box(72,13,96,90,12,navy)+box(78,18,84,77,9,'#a4c8de')+box(85,24,70,64,7,'#47618a')+circle(120,56,26,navy)+circle(120,56,21,gold)+repeat(8,i=>`<g transform="rotate(${45*i+(b?.guesses.length||0)*17} 120 56)">${box(118,37,4,7,2,navy)}</g>`)+circle(120,56,9,'#fff0b8')+shine(52,32)+shine(188,80),
    lights:b=>circle(120,74,71,'#ffffff0e')+circle(120,74,53,'#ffffff12')+box(51,76,138,7,4,gold)+box(115,66,10,34,4,gold)+box(92,97,56,6,3,gold)+repeat(9,i=>{
      const x=56+i*16,y=i===4?28:46;
      return box(x-5,y,10,78-y,3,i%2?aqua:cream)+(b&&i!==4&&!b.on[i>4?i-1:i]?'':circle(x,y-9,12,'#ffda5833')+path(`M${x+4} ${y-20}q-16 16-4 18q9-1 4-18`,gold));
    })+shine(31,53)+shine(197,22),
  };
  return (id,board)=>`<svg class="spark-art" aria-hidden="true" viewBox="0 0 240 112" xmlns="http://www.w3.org/2000/svg">${scenes[id](board)}</svg>`;
})();
