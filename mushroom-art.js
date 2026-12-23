// Original pixel landscape. Draw in whole cells so the scenery also scales to the arcade tile.
const mushroomGrove = (stage=0) => {
  const palette=[
    ['#5acaff','#c3f5eb','#8bcfd5','#48b7a8','#197478','#fdd957'],
    ['#ff998a','#ffedb7','#dc9e9d','#a37994','#555581','#fff091'],
    ['#a99aff','#ffd6ed','#b5a1db','#8079bf','#49599b','#ffffad']
  ][stage];
  const [sky,mist,far,near,pine,sun]=palette;
  const cloud=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="var(--cloud)">
    <path d="M0 7h2V5h4V3h3V1h3V0h5v1h2v2h2v2h4v1h2v2h2v1H0Z"/>
    <path fill="var(--shadow)" d="M0 8h10V7h3V6h3V5h2V3h2v2h5v1h2v2h2v1H0Z"/>
  </g>`;
  const tree=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-1 0h2v3h1v2h1v2h1v2H2v2h2v2h1v2h1v2H4v2h2v2h1v2h1v3H1v4h-2v-4h-7v-3h1v-2h1v-2h2v-2h-2v-2h1v-2h1v-2h2V9h-2V7h1V5h1V3h1Z"/>
    <path fill="#072043" opacity=".22" d="M0 1h1v2h1v2h1v2h1v2H2v2h2v2h1v2h1v2H4v2h2v2h1v2h1v3H0Z"/>
  </g>`;
  const bloom=(x,y,i)=>`<path transform="translate(${x} ${y})" d="M0 -1h1v1h1v1H1v1H0V1h-1V0h1Z" fill="${['#fff1bb','#ff8c87','#ffca38'][i%3]}"/>`;
  return `<svg class="grove-art grove-art-${stage}" aria-hidden="true" focusable="false" viewBox="0 0 640 450" preserveAspectRatio="none" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
    <style>
      .grove-art{--cloud:#fffcf2;--shadow:#deedff;--bush:#178468;--leaf:#43b761;--grass:#8ddd65;--soil:#337a55}
      .grove-art .grove-night{display:none}
      [data-appearance=dark] .grove-art-${stage}{
        --sky:${['#10285a','#311b51','#192058'][stage]};--mist:${['#497fa8','#b76485','#7f74cf'][stage]};
        --far:#374779;--near:#253764;--pine:#122444;--sun:#ffedb2;--cloud:#635b99;--shadow:#454f8b;
        --bush:#143c4d;--leaf:#18606a;--grass:#50b594;--soil:#133952
      }
      [data-appearance=dark] .grove-art .grove-night{display:inline}
      [data-appearance=dark] .grove-art .grove-clouds{opacity:.28}
    </style>
    <g transform="scale(5)">
      <path fill="var(--sky,${sky})" d="M0 0h128v90H0Z"/>
      <g fill="var(--mist,${mist})">${Array.from({length:9},(_,i)=>`<path opacity="${(i+1)/10}" d="M0 ${5+i*8}h128v8H0Z"/>`).join('')}</g>
      <g fill="var(--sun,${sun})" transform="translate(98 4)">
        <path opacity=".24" d="M2 -2h8v2h3v3h2v7h-3v3H9v1H3v-1H0v-3h-2V3h1V0h3Z"/>
        <path d="M4 0h5v1h2v2h1v6h-1v2H9v1H4v-1H2V9H1V3h1V1h2Z"/>
        <path class="grove-night" fill="#242858" opacity=".24" d="M7 2h2v2H7ZM3 6h2v2H3Zm4 2h1v1H7Z"/>
      </g>
      <g class="grove-night" fill="#fff5c5">
        <path d="M14 6h1v2h1v1h-1v2h-1V9h-1V8h1ZM77 8h1v1h1v1h-1v1h-1v-1h-1V9h1ZM53 28h1v1h1v1h-1v1h-1v-1h-1v-1h1Z"/>
        <path d="${Array.from({length:36},(_,i)=>'M'+(2+(i*47)%124)+' '+(1+(i*i*13+7*i)%50)+'h1v1h-1Z').join('')}"/>
      </g>
      <g class="grove-clouds" opacity=".83">${cloud(-5,10)}${cloud(36,4,.6)}${cloud(107,13)}${cloud(64,29,.7)}</g>
      <g fill="var(--far,${far})">
        <path d="M0 28h6v3h5v5h4v4h4v5h4v3h4v5h5v4h7v5h5v5h6v4h10v-5h8v-4h8v-5h6v-4h5v-4h4v-5h4v-3h6v4h5v3h3v-6h3v-4h5v-5h5v-4h6v53H0Z"/>
        ${tree(30,51,.75)}${tree(78,56,.7)}
      </g>
      <path fill="var(--near,${near})" d="M0 49h8v4h5v5h7v5h9v4h11v3h8v3h7v2h11v-2h10v-3h13v-3h9v-4h9v-5h7v-4h6v-5h8v41H0Z"/>
      <g fill="var(--pine,${pine})">${tree(14,59,.85)}${tree(3,39,1.6)}${tree(111,61,.85)}${tree(125,44,1.5)}</g>
      <path fill="var(--bush)" d="M0 66h5v3h3v3h5v-2h6v2h3v5h6v-2h5v2h4v3h12v2h9v1h21v-2h9v-2h9v-4h7v2h4v-6h5v-2h6v4h3v-7h6v24H0Z"/>
      <path fill="var(--leaf)" d="M0 73h4v2h4v2h3v4h7v-2h7v2h3v2h12v2h57v-2h6v-3h9v2h4v-4h5v-3h7v15H0Z"/>
      <path fill="var(--soil)" d="M0 86h128v4H0Z"/>
      <path fill="var(--grass)" d="M0 84h128v3H0Z M5 83v-3h1v2h1v-1h1v3H5Z M45 84v-3h1v2h1v-1h1v2Z M117 84v-3h1v2h1v-1h1v2Z"/>
      ${[[3,79],[12,83],[19,81],[26,84],[36,83],[64,84],[76,83],[97,84],[108,82],[122,81],[126,79]].map(([x,y],i)=>bloom(x,y,i)).join('')}
    </g>
  </svg>`;
};
