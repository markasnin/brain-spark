// Original, self-contained illustrations for the shop previews.
const SparkArt = (() => {
  let serial = 0;
  // Each illustration can appear in both the grid and its dialog.
  const svg = (view,body,cls='') => {
    const prefix = 'ss' + (++serial) + '-';
    return `<svg class="${cls}" aria-hidden="true" focusable="false" viewBox="${view}" xmlns="http://www.w3.org/2000/svg">${
      body.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
    }</svg>`;
  };
  const grad = (key,...colors) => `<linearGradient id="${key}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const shine = (x,y,r,c='#fff9c6') => `<path fill="${c}" transform="translate(${x} ${y}) scale(${r/10})" d="M0 -12 Q1 -2 10 0 Q1 2 0 12 Q-1 2 -10 0 Q-1 -2 0 -12"/>`;
  const star = (x,y,r,c='#ffd85c') => `<path fill="${c}" transform="translate(${x} ${y}) scale(${r/10})" d="M-2 -9 Q0 -13 2 -9 L4 -4 10 -3 Q12 -2 9 1 L6 4 7 9 Q7 12 4 10 L0 8 -5 10 Q-8 11 -7 8 L-6 4 -10 0 Q-12 -3 -9 -3 L-4 -4Z"/>`;
  const token = `<circle cx="20" cy="22" r="18" fill="#c96516"/>
    <circle cx="20" cy="19" r="18" fill="#ffb525" stroke="#ffde69" stroke-width="2"/>
    <circle cx="20" cy="19" r="13.7" fill="#f59713" stroke="#db7414" stroke-width="1.6"/>
    <path fill="#ffca30" d="M7 22A13.5 13.5 0 0 0 33 22Q29 12 7 22"/>
    <path d="M23 6 11 21h8l-2 11 12-16h-8z" fill="#fff6a3" stroke="#da7417" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5 13Q9 3 20 2" fill="none" stroke="#fff6bf" stroke-width="2.7" stroke-linecap="round"/>`;
  const coin = svg('0 -1 40 42',token,'ss-coin');
  function chest() {
    return svg('0 0 400 182',`
      ${grad('gem','#b39bff','#6847dd','#4424a4')}
      ${grad('gold','#fff5ac','#ffcb37','#f79021')}
      ${grad('planet','#ffcee1','#ef87cb','#a459d8')}
      <radialGradient id="halo"><stop stop-color="#ffe972"/><stop offset=".55" stop-color="#ffbce1" stop-opacity=".37"/><stop offset="1" stop-color="#f08eea" stop-opacity="0"/></radialGradient>
      <g fill="none" stroke="#d9c5ff" stroke-width="1.2" opacity=".5" transform="rotate(-17 200 106)">
        <ellipse cx="200" cy="106" rx="190" ry="50"/><ellipse cx="200" cy="106" rx="204" ry="57" stroke-dasharray="3 8"/></g>
      <g transform="rotate(-28 73 55)">
        <circle cx="73" cy="55" r="22" fill="url(#planet)"/>
        <path d="M54 44q16 13 40 4M53 61q18 8 37 6" fill="none" stroke="#ffe5df" opacity=".32" stroke-width="4"/>
        <ellipse cx="73" cy="55" rx="36" ry="7" fill="none" stroke="#ffc68f" stroke-width="4" stroke-dasharray="74 29 20 31"/>
      </g>
      <circle cx="225" cy="90" r="132" fill="url(#halo)"/>
      <ellipse cx="218" cy="164" rx="96" ry="10" fill="#2a126c" opacity=".42"/>
      <g transform="rotate(5 216 102)" stroke-linejoin="round">
        <path d="M137 92 128 66 Q125 34 157 31L253 24Q282 23 290 56L295 85Z" fill="url(#gem)" stroke="#422476" stroke-width="5"/>
        <path d="m140 90 -3 -26Q140 51 151 51L270 43Q284 43 286 57L290 87Z" fill="#573297" stroke="url(#gold)" stroke-width="8"/>
        <path d="M165 88 155 33 192 77 186 4 218 64 247 3 240 68 304 28 268 91Z" fill="#ffe493" opacity=".44"/>
        <ellipse cx="217" cy="88" rx="77" ry="24" fill="#ffdf5a"/>
        ${[[143,68,-17],[243,59,21],[178,60,32],[211,58,-8],[167,73,-4],[229,71,8]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a} 18 18)">${token}</g>`).join('')}
        <path d="m134 91 165 -10 -4 64Q295 155 285 156l-118 10 -23 -11Z" fill="url(#gem)" stroke="#48247e" stroke-width="5"/>
        <path d="m138 95 25 8 4 59 -23 -10Z" fill="#49299e"/>
        <path d="m133 88 29 9 137 -14 -1 15 -136 14 -29 -10Z" fill="url(#gold)" stroke="#bc5c26" stroke-width="2"/>
        <path d="M158 107 162 159 179 163 176 109 M273 99 274 156 289 153 291 97" fill="url(#gold)"/>
        <path d="m144 146 22 10 129 -11 -1 11 -129 12 -21 -11Z" fill="url(#gold)"/>
        <path d="m134 88 28 9 137 -14" stroke="#fff2a8" stroke-width="4" fill="none"/>
        <g transform="translate(201 83) rotate(-5 20 20) scale(1.24)">${token}</g>
        <circle cx="171" cy="138" r="3.5" fill="#c86c13"/><circle cx="281" cy="129" r="3.5" fill="#c86c13"/>
      </g>
      <g class="ss-float">
        <g transform="translate(191 13) rotate(-16 20 20) scale(.93)">${token}</g>
        <g transform="translate(312 76) rotate(18 20 20) scale(1.08)">${token}</g>
        <g transform="translate(76 119) rotate(-26 20 20) scale(.84)">${token}</g>
        ${star(124,35,11)}${shine(155,72,12)}${shine(267,44,10)}${shine(314,126,10)}${shine(51,119,7)}
        ${shine(298,20,6)}${star(363,37,10,'#ffb4c9')}${shine(100,90,6)}
      </g>`,'ss-chest');
  }
  function pet(bunny) {
    const fur=bunny?'#fff8f5':'#9975eb';
    return `${grad('fur',bunny?'#ffffff':'#c2a8ff',fur,bunny?'#ffcedd':'#8552d2')}
      <ellipse cx="110" cy="129" rx="44" ry="6" fill="#2b0f71" opacity=".19"/>
      <g class="ss-float">
        <path d="M139 106q40 0 28-23q-8-8-9 0" fill="none" stroke="${fur}" stroke-width="11" stroke-linecap="round"/>
        ${star(160,81,8)}
        <ellipse cx="110" cy="101" rx="31" ry="26" fill="url(#fur)"/>
        <ellipse cx="110" cy="104" rx="17" ry="19" fill="#fff6fc"/>
        <g fill="${fur}"><ellipse cx="90" cy="119" rx="11" ry="9"/><ellipse cx="130" cy="119" rx="11" ry="9"/></g>
        <path d="M83 87Q110 103 137 87" stroke="#4c369d" stroke-width="10" stroke-linecap="round" fill="none"/>
        ${bunny?`<g fill="url(#fur)" stroke="#f49abc" stroke-width="1.5">
          <ellipse cx="90" cy="36" rx="13" ry="31" transform="rotate(-16 90 36)"/>
          <ellipse cx="130" cy="36" rx="13" ry="31" transform="rotate(16 130 36)"/></g>
          <path d="m85 20 6 23m44-23 -6 23" stroke="#ffa4b8" stroke-width="9" stroke-linecap="round"/>`:
        `<path d="M66 60 68 21Q68 14 76 18L104 36 143 18Q151 14 152 23L155 61Z" fill="${fur}"/>
          <path d="m75 27 1 23 14 -11m55 -12 -1 23 -14 -11" fill="#ffb0d7"/>`}
        <ellipse cx="110" cy="63" rx="46" ry="34" fill="url(#fur)"/>
        ${[-1,1].map(n=>`<g transform="translate(${110+n*19} 65)">
          <ellipse rx="6.5" ry="8" fill="#281c4d"/><circle cx="-2" cy="-3" r="2.5" fill="white"/>
          <ellipse cx="${8*n}" cy="10" rx="7" ry="3.7" fill="#ff87ac"/></g>`).join('')}
        <path d="M103 73q4 6 7 0 3 6 7 0" fill="none" stroke="#38204e" stroke-linecap="round" stroke-width="2.4"/>
        <path d="M107 69h6l-3 4Z" fill="#3a274b"/>
        ${star(110,43,8)}${star(110,99,9)}${shine(62,87,8)}${shine(158,39,7)}
      </g>`;
  }
  function frame(solar) {
    const rim=solar?'#ffae23':'#47e9dc';
    return `<g fill="none"><circle cx="110" cy="72" r="47" stroke="#261955" stroke-width="15"/>
      <circle cx="110" cy="72" r="46" stroke="${rim}" stroke-width="10"/>
      <circle cx="110" cy="72" r="49" stroke="#fffee6" stroke-width="2.5"/>
      <circle cx="110" cy="72" r="39" fill="#382677" stroke="#fff7ec" stroke-width="2"/>
      <circle cx="110" cy="63" r="13" fill="#ebe5ff"/>
      <path d="M86 99Q88 78 110 78T134 99Q110 119 86 99Z" fill="#ebe5ff"/></g>
      ${solar?`${grad('crown','#fff893','#ffb72d','#f78025')}
        <path d="M86 41 78 12 98 24 110 5 122 24 142 12 134 41Z" stroke="#ffed91" stroke-width="2" stroke-linejoin="round" fill="url(#crown)"/>
        <path d="m110 20 -6 8 6 8 6 -8Z" fill="#fb658c"/>${star(110,117,12)}${shine(64,87,9)}${shine(159,49,9)}`:
        `<g transform="rotate(-25 110 72)">
          <path d="M61 60 C12 64 24 93 110 93S208 65 159 60" stroke="#a2faff" stroke-width="4" fill="none"/>
          <circle cx="160" cy="89" r="9" fill="#ffb357"/><circle cx="157" cy="86" r="3" fill="#fff1a1"/></g>
          ${star(77,39,11)}${shine(126,116,10)}${shine(137,29,7)}`}`;
  }
  function scene(sunset) {
    return `${grad('sky',...(sunset?['#ba75e4','#ff9f90','#ffe26d']:['#364994','#37bec8','#a7ffcd']))}
      <clipPath id="window"><rect x="39" y="22" width="142" height="98" rx="16"/></clipPath>
      <rect x="34" y="17" width="152" height="108" rx="21" fill="#22165c" opacity=".34"/>
      <g clip-path="url(#window)">
        <rect x="39" y="22" width="142" height="98" fill="url(#sky)"/>
        ${sunset?'<circle cx="112" cy="69" r="23" fill="#fffca9"/>':
          '<path fill="#75ffce" opacity=".62" d="M29 82Q77 82 106 50T197 30V15Q143 7 82 54T29 72Z"/><path fill="#fef4ff" d="M84 39A15 15 0 1 0 100 60Q78 61 84 39"/>'}
        <path d="M39 92 80 61 104 83 147 57 184 86V122H39Z" fill="${sunset?'#a35aa3':'#347692'}"/>
        <path d="M39 74 110 102 183 71V124H39Z" fill="${sunset?'#543572':'#223765'}"/>
        <path d="M109 100 127 100 90 120H48Z" fill="${sunset?'#ffab95':'#70cafd'}"/>
        ${shine(134,40,4)}${shine(66,51,3)}${shine(151,50,2)}
      </g>
      <rect x="39" y="22" width="142" height="98" rx="16" stroke="#fff9ef" stroke-width="4" fill="none"/>
      ${shine(41,98,11)}${shine(166,19,10)}`;
  }
  const label = (color) => `<path d="M20 59H200L190 77 200 95H20L30 77Z" fill="${color}"/>
    <rect x="32" y="49" width="156" height="45" rx="14" fill="#292454" stroke="${color}" stroke-width="3"/>
    ${star(110,43,16,color)}${star(85,44,7,color)}${star(135,44,7,color)}${shine(52,96,9)}`;
  function picture(id) {
    const drawings = {comet:()=>pet(false), luna:()=>pet(true), orbit:()=>frame(false), solar:()=>frame(true),
      aurora:()=>scene(false), sunset:()=>scene(true), captain:()=>label('#ffdb62'), explorer:()=>label('#92fff6')};
    return svg('0 0 220 142',`${shine(27,44,5)}${shine(178,108,6)}${shine(66,118,3)}${shine(194,56,4)}
      ${drawings[id]?.() || `${star(110,34,11,id==='nova'?'#ffc352':'#a3f9ff')}${shine(85,39,4)}${shine(135,39,4)}<path d="M44 93Q110 109 176 93Q110 120 44 93" fill="#fff" opacity=".6"/>`}`,'ss-art');
  }
  return {coin,chest,picture};
})();
