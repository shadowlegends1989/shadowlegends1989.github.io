/* ===========================================================
   組裝皮影戲偶小遊戲 — game.js（多角色版）
   -----------------------------------------------------------
   【這個遊戲怎麼運作】
   玩家先選一個角色，再把右邊零件盤的零件，拖到戲偶身上「對的位置」，
   一層一層疊起來。全部放好後可以「點燈」，戲偶的關節會各自擺動。

   【檔案結構（要改角色時看這裡）】
   CHARS 裡每個角色是一個物件：
     viewBox  畫布大小 [寬, 高]
     mirror   true = 下面的圖原本畫成面向「右」，程式會自動翻成面向「左」
              （之後換成劇團真正的圖，如果圖本身就面向左，把它改成 false）
     base     不屬於零件的底圖（例如撐戲偶的竹竿）
     parts    零件陣列。每個零件：
                id    代號（不要重複）
                key   名稱的翻譯鍵（在 game.html 的 PAGE_I18N 裡）
                sfx   名稱後面加的文字（例如第幾節），可省略
                slot  零件在畫布上的位置大小 { x, y, w, h }
                ghost 還沒放時的虛線提示形狀
                svg   零件本身的圖形
     tree     「由下往上疊」的順序，也是關節的連動關係。
              陣列裡越後面的越在上面；children 裡的零件會跟著父零件一起轉動。
              pivot = 旋轉中心座標、amp = 擺動角度、delay = 延遲秒數（點燈後才會動）

   【想把零件換成真實去背圖片】
     把該零件的 svg 改成 '<image href="images/遊戲/頭.png" x="100" y="18" width="100" height="135"/>'
     x、y、width、height 要跟 slot 一致。
   =========================================================== */
(function(){
  var OL = '#2b1a12';        /* 輪廓線 */
  var HOLE = '#fff3d6';      /* 皮影鏤空透光的小洞 */
  var SKIN = '#f2d4b0';
  var SLEEVE = '#e6a23c';

  function $(id){ return document.getElementById(id); }

  /* ---------------------------------------------------------
     角色一：人物（側面，原圖面向右，程式自動翻成面向左）
     疊放順序（由下到上）：頭 → 裝飾手 → 後腳 → 身體 → 前腳 → 上手臂 → 前手臂 → 手掌
     --------------------------------------------------------- */
  /* 棍子造型：一端是「三角形鉤子＋小圓環」勾住戲偶，另一端是越來越粗的木棍 */
  var STICK = '#a9794a';
  function stickRod(x1,y1,x2,y2,w1,w2){      /* 漸粗的棍身：起點寬 w1、終點寬 w2 */
    var dx=x2-x1, dy=y2-y1, l=Math.hypot(dx,dy), nx=-dy/l, ny=dx/l;
    var P=[[x1+nx*w1/2,y1+ny*w1/2],[x2+nx*w2/2,y2+ny*w2/2],[x2-nx*w2/2,y2-ny*w2/2],[x1-nx*w1/2,y1-ny*w1/2]].map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' ');
    return '<polygon points="'+P+'" fill="'+STICK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>';
  }
  function stickHook(tx,ty,bx,by,half){      /* 三角形鉤子：尖端 (tx,ty) 勾住戲偶，底邊在 (bx,by) 與棍子相接；再加一個小圓環 */
    var dx=bx-tx, dy=by-ty, l=Math.hypot(dx,dy), nx=-dy/l*half, ny=dx/l*half;
    return '<polygon points="'+tx+','+ty+' '+(bx+nx).toFixed(1)+','+(by+ny).toFixed(1)+' '+(bx-nx).toFixed(1)+','+(by-ny).toFixed(1)+'" fill="'+STICK+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'
      + '<circle cx="'+tx+'" cy="'+ty+'" r="6" fill="none" stroke="'+OL+'" stroke-width="5"/><circle cx="'+tx+'" cy="'+ty+'" r="6" fill="none" stroke="'+STICK+'" stroke-width="2"/>';
  }
  var STICKS = {
    headRod: stickRod(114,35,-40,46,6,12),
    headHook: stickHook(130,34,114,35,7),
    handStick: stickRod(272,198,345,182,6,12) + stickHook(257,198,272,198,7)
  };
  var HUMAN = {
    id:'human', nameKey:'char_human', viewBox:[300,460], mirror:true,
    /* 棍子（劇團專利：鉤子＋棍子）。座標用「原圖面向右」的位置寫，程式會自動左右翻面（實際畫面：頭部棍子往右、手掌棍子往左，伸出到舞台邊緣）。
       頭部棍子的棍身寫在這個 base（固定不動），它的鉤子在 tree 裡 head 的 extra；
       手掌的鉤子與棍子都寫在 tree 裡 hand 的 extra（會跟著手掌擺動）。
       要改位置、角度、粗細：改 STICKS 裡的數字；要拿掉就把對應的字串刪掉。 */
    base:'',   /* 棍子已拿掉；想加回來：base 改成 STICKS.headRod，並把 head 與 hand 的 extra 加回去 */
    parts:[
      { id:'head', key:'p_head', slot:{x:100,y:18,w:100,h:135},
        ghost:'<ellipse cx="152" cy="84" rx="42" ry="48"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'
          + '<polygon points="138,110 162,110 166,150 134,150" fill="'+SKIN+'"/>'
          + '<circle cx="130" cy="34" r="13" fill="#1d1a24"/>'
          + '<path d="M120,92 C112,66 124,44 152,42 C172,42 184,56 184,76 L184,84 L195,94 L186,100 L187,109 C185,119 174,125 160,127 C138,129 124,114 120,92 Z" fill="'+SKIN+'"/>'
          + '<path d="M118,98 C106,62 124,38 154,40 C176,40 187,56 184,70 C170,60 150,58 138,70 C132,80 130,92 129,106 C124,104 120,102 118,98 Z" fill="#1d1a24"/>'
          + '<rect x="122" y="42" width="16" height="7" rx="2" fill="#c0392b"/>'
          + '<path d="M132,52 L183,67" fill="none" stroke="#c0392b" stroke-width="6"/>'
          + '<ellipse cx="141" cy="93" rx="6" ry="9" fill="'+SKIN+'"/></g>'
          + '<ellipse cx="172" cy="81" rx="5.5" ry="3.8" fill="#fff" stroke="'+OL+'" stroke-width="1.8"/><circle cx="174.5" cy="81" r="2.2" fill="'+OL+'"/>'
          + '<path d="M163,73 L183,71" fill="none" stroke="'+OL+'" stroke-width="3.5" stroke-linecap="round"/>'
          + '<path d="M181,109 L189,107" fill="none" stroke="'+OL+'" stroke-width="3" stroke-linecap="round"/>'
          + '<circle cx="165" cy="99" r="5" fill="#f4a3a0" opacity=".7"/>' },

      { id:'deco', key:'p_deco', slot:{x:82,y:150,w:72,h:158},
        ghost:'<path d="M144,162 Q118,206 108,258" stroke-dasharray="7 6"/><rect x="92" y="262" width="22" height="42" rx="4"/>',
        svg:'<path d="M144,162 Q118,206 108,258" fill="none" stroke="'+OL+'" stroke-width="24" stroke-linecap="round"/>'
          + '<path d="M144,162 Q118,206 108,258" fill="none" stroke="#c9822a" stroke-width="17" stroke-linecap="round"/>'
          + '<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"><polygon points="97,262 113,262 120,304 90,304" fill="#c0392b"/>'
          + '<circle cx="106" cy="262" r="10" fill="'+SKIN+'"/></g>'
          + '<g stroke="'+HOLE+'" stroke-width="2.5" stroke-linecap="round"><path d="M103,274 L101,298 M108,274 L108,298 M113,274 L115,298"/></g>' },

      { id:'legb', key:'p_legb', slot:{x:112,y:254,w:62,h:186},
        ghost:'<path d="M128,258 L152,258 L148,412 L126,412 Z"/><path d="M120,408 L150,408 C158,408 166,418 168,428 L168,434 L116,434 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<polygon points="128,258 152,258 148,412 126,412" fill="#2f5aa8"/>'
          + '<path d="M120,408 L150,408 C158,408 166,418 168,428 L168,434 L116,434 Z" fill="'+OL+'"/>'
          + '<rect x="127" y="398" width="22" height="8" fill="#e6b422"/></g>'
          + '<g fill="'+HOLE+'"><circle cx="139" cy="330" r="3.5"/><circle cx="138" cy="372" r="3.5"/></g>' },

      { id:'body', key:'p_body', slot:{x:115,y:135,w:75,h:175},
        ghost:'<path d="M130,142 L160,142 C170,150 174,170 172,190 L174,230 L180,300 L124,300 L128,230 C126,200 126,170 130,142 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<path d="M130,142 L160,142 C170,150 174,170 172,190 L174,230 L180,300 L124,300 L128,230 C126,200 126,170 130,142 Z" fill="#1f8a8a"/>'
          + '<path d="M125,284 L181,284 L182,300 L124,300 Z" fill="#e6b422"/>'
          + '<path d="M126,230 L175,230 L175,246 L126,246 Z" fill="#b83a2e"/>'
          + '<circle cx="171" cy="238" r="8" fill="#e6b422"/></g>'
          + '<path d="M137,143 L168,180" fill="none" stroke="'+HOLE+'" stroke-width="5" stroke-linecap="round"/>'
          + '<g fill="'+HOLE+'"><circle cx="146" cy="200" r="4"/><circle cx="158" cy="214" r="3.5"/><circle cx="142" cy="264" r="4"/><circle cx="160" cy="268" r="3.5"/><circle cx="150" cy="184" r="3"/></g>' },

      { id:'legf', key:'p_legf', slot:{x:142,y:260,w:70,h:180},
        ghost:'<path d="M154,268 L180,268 L182,412 L156,412 Z"/><path d="M150,404 L186,404 C198,404 206,414 208,424 L208,434 L146,434 L146,414 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<polygon points="154,268 180,268 182,412 156,412" fill="#2f5aa8"/>'
          + '<rect x="152" y="266" width="30" height="11" fill="#e6b422"/>'
          + '<path d="M150,404 L186,404 C198,404 206,414 208,424 L208,434 L146,434 L146,414 Z" fill="'+OL+'"/>'
          + '<rect x="156" y="396" width="26" height="8" fill="#e6b422"/></g>'
          + '<g fill="'+HOLE+'"><circle cx="167" cy="304" r="3.5"/><circle cx="168" cy="340" r="3.5"/><circle cx="168" cy="376" r="3.5"/></g>' },

      { id:'upper', key:'p_upper', slot:{x:134,y:148,w:56,h:96},
        ghost:'<path d="M150,162 L176,224" stroke-dasharray="7 6"/><circle cx="150" cy="162" r="9"/>',
        svg:'<path d="M150,162 L176,224" fill="none" stroke="'+OL+'" stroke-width="27" stroke-linecap="round"/>'
          + '<path d="M150,162 L176,224" fill="none" stroke="'+SLEEVE+'" stroke-width="20" stroke-linecap="round"/>'
          + '<circle cx="150" cy="162" r="4" fill="'+HOLE+'" stroke="'+OL+'" stroke-width="2"/>' },

      { id:'fore', key:'p_fore', slot:{x:160,y:186,w:76,h:56},
        ghost:'<polygon points="171.8,213.8 218.2,190.2 229.8,217.8 180.2,234.2"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
          + '<polygon points="171.8,213.8 218.2,190.2 229.8,217.8 180.2,234.2" fill="'+SLEEVE+'"/>'
          + '<circle cx="176" cy="224" r="11" fill="'+SLEEVE+'" stroke="none"/>'
          + '<path d="M218.2,190.2 L229.8,217.8" fill="none" stroke="#e6b422" stroke-width="8"/></g>'
          + '<g fill="'+HOLE+'"><circle cx="196" cy="215" r="3"/><circle cx="208" cy="209" r="3"/></g>' },

      { id:'hand', key:'p_hand', slot:{x:214,y:180,w:50,h:42},
        ghost:'<path d="M222,196 L244,190 Q258,190 258,198 Q258,206 246,208 L226,214 Z"/>',
        svg:'<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'
          + '<path d="M222,196 L244,190 Q258,190 258,198 Q258,206 246,208 L226,214 Z" fill="'+SKIN+'"/>'
          + '<path d="M238,197 Q247,201 252,199" fill="none" stroke-width="2"/></g>' }
    ],
    tree:[
      {id:'head'}, {id:'deco'}, {id:'legb'}, {id:'body'}, {id:'legf'},
      {id:'upper', pivot:[150,162], amp:6, delay:0, children:[
        {id:'fore', pivot:[176,224], amp:9, delay:.15, children:[
          {id:'hand', pivot:[224,204], amp:14, delay:.3}
        ]}
      ]}
    ]
  };

  /* ---------------------------------------------------------
     角色二：傳統風格的龍（原圖就是面向左）
     疊放順序（由下到上）：頭 → 身體第1節 → 第2節 → 第3節 → 第4節（尾）
     兩隻手不分節：前手畫在第1節裡、後手畫在第3節裡，跟著該節一起動。
     身體曲線用「貝茲曲線」自動畫出，要改龍的彎度就改 DRAGON_CURVES 的座標。
     --------------------------------------------------------- */
  var G1='#2e9d6a', G2='#27885a', RED='#d9482b', GOLD='#e6b422';
  /* 每一節：[起點, 控制點1, 控制點2, 終點]、起始寬度、結束寬度 */
  var DRAGON_CURVES = [
    { b:[[160,125],[192,125],[205,190],[235,190]], w0:54, w1:48 },
    { b:[[235,190],[265,190],[275,132],[305,132]], w0:48, w1:42 },
    { b:[[305,132],[335,132],[345,192],[375,192]], w0:42, w1:34 },
    { b:[[375,192],[405,192],[415,112],[442,112]], w0:34, w1:6 }
  ];
  function bz(b,t){
    var m=1-t, a=m*m*m, c=3*m*m*t, d=3*m*t*t, e=t*t*t;
    var x=a*b[0][0]+c*b[1][0]+d*b[2][0]+e*b[3][0], y=a*b[0][1]+c*b[1][1]+d*b[2][1]+e*b[3][1];
    var tx=3*(m*m*(b[1][0]-b[0][0])+2*m*t*(b[2][0]-b[1][0])+t*t*(b[3][0]-b[2][0]));
    var ty=3*(m*m*(b[1][1]-b[0][1])+2*m*t*(b[2][1]-b[1][1])+t*t*(b[3][1]-b[2][1]));
    var l=Math.hypot(tx,ty)||1; tx/=l; ty/=l;
    return {x:x,y:y,tx:tx,ty:ty,nx:-ty,ny:tx};   /* n = 往身體「下方」的法線 */
  }
  function r1(v){ return Math.round(v*10)/10; }
  function dragonSeg(c, idx){
    var n=18, pts=[], i, p, w, svg='', g='', minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
    for(i=0;i<=n;i++){ var t=i/n; p=bz(c.b,t); p.w=c.w0+(c.w1-c.w0)*t; pts.push(p);
      var pad=p.w/2+16; minx=Math.min(minx,p.x-pad); maxx=Math.max(maxx,p.x+pad); miny=Math.min(miny,p.y-pad); maxy=Math.max(maxy,p.y+pad); }
    /* 背鰭（紅色小三角，畫在身體後面） */
    for(i=2;i<n;i+=4){ p=pts[i]; var hw=p.w/2;
      var cx=p.x-p.nx*hw*.85, cy=p.y-p.ny*hw*.85, tx=p.x-p.nx*(hw+14)+p.tx*4, ty=p.y-p.ny*(hw+14)+p.ty*4;
      svg+='<polygon points="'+r1(cx-p.tx*7)+','+r1(cy-p.ty*7)+' '+r1(tx)+','+r1(ty)+' '+r1(cx+p.tx*7)+','+r1(cy+p.ty*7)+'" fill="'+RED+'" stroke="'+OL+'" stroke-width="2.5" stroke-linejoin="round"/>'; }
    /* 輪廓、身體 */
    for(i=0;i<n;i++){ svg+='<line x1="'+r1(pts[i].x)+'" y1="'+r1(pts[i].y)+'" x2="'+r1(pts[i+1].x)+'" y2="'+r1(pts[i+1].y)+'" stroke="'+OL+'" stroke-width="'+r1(pts[i].w+7)+'" stroke-linecap="round"/>'; }
    for(i=0;i<n;i++){ svg+='<line x1="'+r1(pts[i].x)+'" y1="'+r1(pts[i].y)+'" x2="'+r1(pts[i+1].x)+'" y2="'+r1(pts[i+1].y)+'" stroke="'+G1+'" stroke-width="'+r1(pts[i].w)+'" stroke-linecap="round"/>'; }
    /* 腹部淡黃條紋與鱗片 */
    for(i=0;i<n;i++){ var a=pts[i], b=pts[i+1], o=.3;
      svg+='<line x1="'+r1(a.x+a.nx*a.w*o)+'" y1="'+r1(a.y+a.ny*a.w*o)+'" x2="'+r1(b.x+b.nx*b.w*o)+'" y2="'+r1(b.y+b.ny*b.w*o)+'" stroke="#f2d58a" stroke-width="'+r1(a.w*.26)+'" stroke-linecap="round"/>'; }
    for(i=1;i<n;i+=2){ p=pts[i]; var k=(i%4===1)?-.12:.02;
      svg+='<circle cx="'+r1(p.x+p.nx*p.w*k)+'" cy="'+r1(p.y+p.ny*p.w*k)+'" r="'+r1(Math.max(1.6,p.w*.075))+'" fill="none" stroke="#1f6e4a" stroke-width="1.8"/>'; }
    /* 虛線提示：沿著這一節的外框 */
    var L=[],R=[]; for(i=0;i<=n;i++){ p=pts[i]; L.push(r1(p.x+p.nx*p.w/2)+','+r1(p.y+p.ny*p.w/2)); R.unshift(r1(p.x-p.nx*p.w/2)+','+r1(p.y-p.ny*p.w/2)); }
    g='<polygon points="'+L.join(' ')+' '+R.join(' ')+'"/>';
    return { id:'seg'+(idx+1), key:'p_seg', sfx:' '+(idx+1),
      slot:{x:Math.floor(minx),y:Math.floor(miny),w:Math.ceil(maxx-minx),h:Math.ceil(maxy-miny)}, ghost:g, svg:svg };
  }
  function claws(x,y,dir){   /* 三根小爪子，dir=-1 往左下、+1 往右下 */
    var s='';
    [[-9,0],[0,3],[9,0]].forEach(function(o){
      s+='<path d="M'+(x+o[0]-3)+','+(y+o[1])+' Q'+(x+o[0]+dir*2)+','+(y+o[1]+12)+' '+(x+o[0]+dir*6)+','+(y+o[1]+15)+' Q'+(x+o[0]+3)+','+(y+o[1]+6)+' '+(x+o[0]+3)+','+(y+o[1])+' Z" fill="#fff3d6" stroke="'+OL+'" stroke-width="2" stroke-linejoin="round"/>'; });
    return s;
  }
  function limb(sx,sy,mx,my,ex,ey,name,slot){
    var d='M'+sx+','+sy+' Q'+mx+','+my+' '+ex+','+ey;
    return { id:name, key:name==='dfront'?'p_dfront':'p_drear', slot:slot,
      ghost:'<path d="'+d+'" stroke-dasharray="7 6"/><ellipse cx="'+ex+'" cy="'+(ey+4)+'" rx="14" ry="9"/>',
      svg:'<path d="'+d+'" fill="none" stroke="'+OL+'" stroke-width="21" stroke-linecap="round"/>'
        + '<path d="'+d+'" fill="none" stroke="'+G1+'" stroke-width="14" stroke-linecap="round"/>'
        + claws(ex,ey+8,-1)
        + '<ellipse cx="'+ex+'" cy="'+(ey+4)+'" rx="13" ry="8.5" fill="'+G2+'" stroke="'+OL+'" stroke-width="3"/>'
        + '<g fill="'+GOLD+'"><circle cx="'+(sx+2)+'" cy="'+(sy+8)+'" r="3"/></g>' };
  }
  var DRAGON_HEAD = { id:'dhead', key:'p_head', slot:{x:4,y:20,w:196,h:176},
    ghost:'<path d="M45,105 C55,80 85,66 120,70 C146,76 158,95 156,118 C152,144 130,158 104,158 C82,158 68,146 58,136 C48,128 43,117 45,105 Z"/>',
    svg:'<path d="M150,70 C170,55 185,75 172,88 C190,92 182,110 168,112 C184,122 172,140 156,138 C150,120 150,90 150,70 Z" fill="'+RED+'" stroke="'+OL+'" stroke-width="3" stroke-linejoin="round"/>'
      + '<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'
      + '<path d="M120,72 C128,50 140,36 160,28" fill="none" stroke-width="12"/><path d="M138,50 C142,38 150,32 158,34" fill="none" stroke-width="10"/></g>'
      + '<path d="M120,72 C128,50 140,36 160,28" fill="none" stroke="#e6c27a" stroke-width="6" stroke-linecap="round"/><path d="M138,50 C142,38 150,32 158,34" fill="none" stroke="#e6c27a" stroke-width="4.5" stroke-linecap="round"/>'
      + '<path d="M48,108 C30,100 18,106 8,120 M52,116 C34,122 22,134 14,146" fill="none" stroke="'+GOLD+'" stroke-width="3" stroke-linecap="round"/>'
      + '<g stroke="'+OL+'" stroke-width="3" stroke-linejoin="round">'
      + '<path d="M70,152 C62,170 54,176 46,186 C60,184 70,178 80,160 Z" fill="'+GOLD+'"/>'
      + '<path d="M60,132 C74,146 100,152 124,146 C132,150 128,158 112,162 C90,166 66,156 54,142 Z" fill="'+G2+'"/>'
      + '<path d="M45,105 C55,80 85,66 120,70 C146,76 158,95 156,118 C152,144 130,158 104,158 C82,158 68,146 58,136 C48,128 43,117 45,105 Z" fill="'+G1+'"/>'
      + '<ellipse cx="58" cy="104" rx="17" ry="13" fill="'+G1+'"/></g>'
      + '<path d="M46,116 C64,128 92,128 120,120" fill="none" stroke="'+OL+'" stroke-width="3" stroke-linecap="round"/>'
      + '<g fill="#fff" stroke="'+OL+'" stroke-width="1.5" stroke-linejoin="round"><polygon points="60,124 66,124 63,132"/><polygon points="74,127 80,127 77,135"/><polygon points="88,128 94,127 91,135"/></g>'
      + '<circle cx="50" cy="100" r="3.5" fill="'+OL+'"/>'
      + '<ellipse cx="100" cy="92" rx="10" ry="7" fill="#fff" stroke="'+OL+'" stroke-width="2.5"/><circle cx="97" cy="92" r="4.5" fill="#c0392b" stroke="'+OL+'" stroke-width="1.5"/>'
      + '<path d="M86,81 Q100,73 116,84" fill="none" stroke="'+OL+'" stroke-width="5" stroke-linecap="round"/>'
      + '<g fill="'+HOLE+'"><circle cx="128" cy="104" r="3.5"/><circle cx="138" cy="120" r="3.5"/><circle cx="118" cy="132" r="3"/></g>' };

  var DRAGON = {
    id:'dragon', nameKey:'char_dragon', viewBox:[460,300], mirror:false,
    base:'',
    parts:(function(){
      var segs = DRAGON_CURVES.map(dragonSeg);
      /* 手不分節：前手併入身體第1節、後手併入身體第3節 */
      function merge(seg, l){
        var a=seg.slot, b=l.slot, x=Math.min(a.x,b.x), y=Math.min(a.y,b.y);
        seg.slot={x:x,y:y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y};
        seg.ghost+='<g>'+l.ghost+'</g>'; seg.svg+=l.svg;
      }
      merge(segs[0], limb(214,184,204,214,196,240,'dfront',{x:176,y:166,w:50,h:98}));
      merge(segs[2], limb(354,190,348,222,342,248,'drear',{x:322,y:172,w:50,h:96}));
      return [DRAGON_HEAD].concat(segs);
    })(),
    tree:[
      {id:'dhead', pivot:[150,115], amp:2, delay:0},
      {id:'seg1', pivot:[160,125], amp:2.5, delay:0, children:[
        {id:'seg2', pivot:[235,190], amp:3.5, delay:.2, children:[
          {id:'seg3', pivot:[305,132], amp:4.5, delay:.4, children:[
            {id:'seg4', pivot:[375,192], amp:6, delay:.6}
          ]}
        ]}
      ]}
    ]
  };


  /* ---------------------------------------------------------
     角色三：羊哥哥（側面，原圖就是面向左）。零件是劇團提供的封閉線稿 PNG（images/game/lamb/，縮小後嵌在 js/lamb-data.js）。
     【位置怎麼算的】每個零件上的「黑點」就是關節點。相鄰兩個零件的黑點疊在一起就是接合處：
        頭脖子的點 ＝ 身體最上面的點；上手臂、裝飾手的上端點 ＝ 身體中間的點（肩膀）；
        上手臂（長條）胖的那端的點 ＝ 身體中間點（肩膀），另一端的點 ＝ 前手臂（細長橢圓）上端點（手肘）；前手臂下端點 ＝ 手掌的點（手腕）；
        前腳、後腳的上端點 ＝ 身體最下面的點（兩隻腳一樣，後腳往後挪一點，才看得出有兩隻）。
     畫面座標 ＝（原圖像素＋位移）× 0.1648，再置中到 300×460 的畫布。手臂三個零件（上手臂、前手臂、手掌）的圖已預先旋轉成「手臂自然下垂、手掌朝前」的姿勢（旋轉後黑點照樣對齊）。要微調位置就改 slot（x、y）、ghost、svg 裡的 x、y 與 tree 的 pivot。
     auto = 「一鍵自動著色」用的顏色：大塊區域用 base，很小的區塊（眼睛、釦子）留白。
     疊放順序（由下到上）：頭 → 裝飾手 → 後腳 → 身體 → 前腳 → 上手臂 → 前手臂 → 手掌（兩隻腳把身體夾在中間）
     --------------------------------------------------------- */
  var AUTO_HEAD = {base:'#f5e6c8'}, AUTO_BODY = {base:'#4aa564'}, AUTO_UPPER_ARM = {base:'#f2c230'}, AUTO_FOREARM = {base:'#f2c230'},
      AUTO_HAND = {base:'#f5e6c8'}, AUTO_DECO_ARM = {base:'#f08a24'}, AUTO_LEGF = {base:'#3b82c4'}, AUTO_LEGB = {base:'#2f4a9c'};
  var LAMB = {
    id:'lamb', nameKey:'char_lamb', viewBox:[300,460], mirror:false, base:'',
    parts:[
      { id:'head', key:'p_head', slot:{x:82.4,y:6.0,w:154.7,h:162.5},
        ghost:'<rect x="82.4" y="6.0" width="154.7" height="162.5" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['head']+'" x="82.4" y="6.0" width="154.7" height="162.5"/>',
        auto:AUTO_HEAD },

      { id:'deco-arm', key:'p_deco', slot:{x:62.8,y:168.9,w:116.8,h:96.2},
        ghost:'<rect x="62.8" y="168.9" width="116.8" height="96.2" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['deco-arm']+'" x="62.8" y="168.9" width="116.8" height="96.2"/>',
        auto:AUTO_DECO_ARM },

      { id:'legb', key:'p_legb', slot:{x:132.4,y:268.9,w:79.6,h:185.1},
        ghost:'<rect x="132.4" y="268.9" width="79.6" height="185.1" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['leg']+'" x="132.4" y="268.9" width="79.6" height="185.1"/>',
        auto:AUTO_LEGB },

      { id:'body', key:'p_body', slot:{x:95.5,y:137.7,w:140.4,h:184.6},
        ghost:'<rect x="95.5" y="137.7" width="140.4" height="184.6" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['body']+'" x="95.5" y="137.7" width="140.4" height="184.6"/>',
        auto:AUTO_BODY },

      { id:'legf', key:'p_legf', slot:{x:114.2,y:268.9,w:79.6,h:185.1},
        ghost:'<rect x="114.2" y="268.9" width="79.6" height="185.1" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['leg']+'" x="114.2" y="268.9" width="79.6" height="185.1"/>',
        auto:AUTO_LEGF },

      { id:'upper-arm', key:'p_upper', slot:{x:103.1,y:167.9,w:101.7,h:106.8},
        ghost:'<rect x="103.1" y="167.9" width="101.7" height="106.8" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['upper-arm']+'" x="103.1" y="167.9" width="101.7" height="106.8"/>',
        auto:AUTO_UPPER_ARM },

      { id:'forearm', key:'p_fore', slot:{x:111.5,y:243.6,w:51.7,h:83.9},
        ghost:'<rect x="111.5" y="243.6" width="51.7" height="83.9" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['forearm']+'" x="111.5" y="243.6" width="51.7" height="83.9"/>',
        auto:AUTO_FOREARM },

      { id:'hand', key:'p_hand', slot:{x:90.3,y:299.1,w:63.3,h:62.5},
        ghost:'<rect x="90.3" y="299.1" width="63.3" height="62.5" rx="10"/>',
        svg:'<image href="'+LAMB_IMG['hand']+'" x="90.3" y="299.1" width="63.3" height="62.5"/>',
        auto:AUTO_HAND }
    ],
    tree:[
      {id:'head', pivot:[161.4, 154.0], amp:3, delay:0}, {id:'deco-arm', pivot:[160.2, 189.3], amp:7, delay:.1},
      {id:'legb', pivot:[172.7, 290.0], amp:5, delay:.2},                       /* 後腳：在身體下面（被身體蓋住） */
      {id:'body'},
      {id:'legf', pivot:[154.6, 290.0], amp:5, delay:0},                       /* 前腳：在身體上面（蓋住身體），這樣身體被兩隻腳夾在中間 */
      {id:'upper-arm', pivot:[160.2, 189.3], amp:6, delay:0, children:[
        {id:'forearm', pivot:[142.6, 257.5], amp:9, delay:.15, children:[
          {id:'hand', pivot:[130.6, 316.5], amp:14, delay:.3}
        ]}
      ]}
    ]
  };

  /* ---------------------------------------------------------
     角色：新年羊咩咩（側面，原圖就是面向左）。零件是劇團提供的線稿（images/game/newyear/，縮小後嵌在 js/ny-data.js）。
     原圖只有「剪紙裁切線」沒有完整的黑色外框，所以程式把裁切線轉成黑色外框，讓每個零件變成封閉的可填色圖形。
     【位置怎麼算的】零件上的黑點是關節點，相鄰零件的黑點疊在一起就是接合處：
        頭的脖子點 ＝ 身體左上的點；前腳（兩隻）上端點 ＝ 身體下方偏左的點；後腳（那張橫放的零件，已轉 90 度蹄朝下）的點 ＝ 身體下方偏右的點。
        身體最上方、頭最上方的黑點是裝棍子用的，已移除。第二隻前腳與後腳各挪一點點，才看得出是不同的腳。
     畫面座標 ＝（原圖像素 − 範圍左上角）× 0.1575，再置中到 340×300 的畫布。
     疊放順序（由下到上）：頭 → 後腳 → 另一隻前腳 → 前腳 → 身體（身體蓋住所有腳與頭的下半部）
     --------------------------------------------------------- */
  var AUTO_NY_HEAD = {base:'#f4e8cf'}, AUTO_NY_BODY = {base:'#f6efe0'}, AUTO_NY_HIND = {base:'#8a5a36'}, AUTO_NY_LEGA = {base:'#a56d3f'}, AUTO_NY_LEGB = {base:'#8a5a36'};
  var NEWYEAR = {
    id:'newyear', nameKey:'char_ny', viewBox:[340,300], mirror:false, base:'',
    parts:[
      { id:'head', key:'p_head', slot:{x:25.3,y:12.0,w:159.7,h:145.7},
        ghost:'<rect x="25.3" y="12.0" width="159.7" height="145.7" rx="10"/>',
        svg:'<image href="'+NY_IMG['head']+'" x="25.3" y="12.0" width="159.7" height="145.7"/>',
        auto:AUTO_NY_HEAD },

      { id:'legb', key:'p_legf2', slot:{x:108.0,y:187.8,w:50.2,h:100.2},
        ghost:'<rect x="108.0" y="187.8" width="50.2" height="100.2" rx="10"/>',
        svg:'<image href="'+NY_IMG['legb']+'" x="108.0" y="187.8" width="50.2" height="100.2"/>',
        auto:AUTO_NY_LEGB },

      { id:'body', key:'p_body', slot:{x:69.0,y:94.8,w:245.7,h:192.0},
        ghost:'<rect x="69.0" y="94.8" width="245.7" height="192.0" rx="10"/>',
        svg:'<image href="'+NY_IMG['body']+'" x="69.0" y="94.8" width="245.7" height="192.0"/>',
        auto:AUTO_NY_BODY },

      { id:'lega', key:'p_legf', slot:{x:114.1,y:185.5,w:48.2,h:97.3},
        ghost:'<rect x="114.1" y="185.5" width="48.2" height="97.3" rx="10"/>',
        svg:'<image href="'+NY_IMG['lega']+'" x="114.1" y="185.5" width="48.2" height="97.3"/>',
        auto:AUTO_NY_LEGA },

      { id:'hind', key:'p_legb', slot:{x:214.1,y:170.1,w:77.8,h:107.2},
        ghost:'<rect x="214.1" y="170.1" width="77.8" height="107.2" rx="10"/>',
        svg:'<image href="'+NY_IMG['hind']+'" x="214.1" y="170.1" width="77.8" height="107.2"/>',
        auto:AUTO_NY_HIND }
    ],
    tree:[
      {id:'head', pivot:[121.3, 130.1], amp:3, delay:0},
      {id:'legb', pivot:[129.3, 198.8], amp:7, delay:-1.4},
      {id:'body'},
      {id:'lega', pivot:[141.7, 198.8], amp:7, delay:0},
      {id:'hind', pivot:[252.0, 194.1], amp:5, delay:.2}
    ]
  };

  var CHARS = [NEWYEAR, LAMB, HUMAN, DRAGON];

  /* ---------- 角色載入：需要時自動左右翻轉 ---------- */
  function prep(ch){
    var W = ch.viewBox[0], flip = 'translate('+W+',0) scale(-1,1)';
    ch.byId = {};
    ch.parts.forEach(function(p){
      if(ch.mirror && !p._m){
        p.svg = '<g transform="'+flip+'">'+p.svg+'</g>';
        p.ghost = '<g transform="'+flip+'">'+p.ghost+'</g>';
        p.slot = { x:W-p.slot.x-p.slot.w, y:p.slot.y, w:p.slot.w, h:p.slot.h };
        p._m = true;
      }
      ch.byId[p.id] = p;
    });
    if(ch.mirror && !ch._baseM){ ch.base = '<g transform="'+flip+'">'+ch.base+'</g>'; ch._baseM = true; }
    (function walk(list){ list.forEach(function(n){
      if(ch.mirror && !n._m){ if(n.pivot) n.pivot = [W-n.pivot[0], n.pivot[1]]; n._m = true;
        if(n.extra) n.extra = '<g transform="'+flip+'">'+n.extra+'</g>'; }
      if(n.children) walk(n.children);
    }); })(ch.tree);
  }
  CHARS.forEach(prep);
  CHARS.forEach(function(ch){ ch.parts.forEach(function(p){ p.svg0 = p.svg; }); });   /* svg0 = 原本的預設樣子；上色後 svg 會換成上色結果 */

  var cur = CHARS[0], placed = {}, lit = false, selected = null;   /* selected = 目前「點選」的零件（點選後再點舞台也能放） */


  /* =====================================================================
     上色引擎（油漆桶）
     ---------------------------------------------------------------------
     做法：把零件的線稿畫成圖片 → 找出每一塊「被線圍起來的封閉區域」並編號 →
           使用者點哪裡，就把那一整塊填滿顏色。顏色畫在下層、黑線稿壓在上層，
           所以顏色不會跑出線外。
     之後換成真實線稿：把 rasterize() 裡「由 svg 產生線稿」的部分，
     改成載入你的 PNG（黑線、背景透明或純白）即可，其他程式不用動。
     ===================================================================== */
  var PALETTE = ['#d9482b','#f08a24','#f2c230','#4aa564','#1f8a8a','#3b82c4','#2f4a9c','#8a4fa8','#f08fb0','#f2d4b0','#8a5a36','#2b1a12'];
  var step = 'paint';
  var paint = { color:PALETTE[0], eraser:false, byChar:{}, partId:null, token:0 };

  function langRefresh(){ if(window.setSiteLang) window.setSiteLang(localStorage.getItem('site-lang') || 'zh'); }

  /* 把彩色圖形轉成線稿：深色輪廓保留成黑線，其他顏色全部變白（變成可填色的區域） */
  function toLine(svg){
    return svg.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, function(m, attr, c){
      return attr + '="' + (c.toLowerCase() === OL ? '#000' : '#fff') + '"';
    });
  }
  function rasterize(p, cb, colored){
    var s = p.slot, w = s.w+8, h = s.h+8, K = Math.max(2.5, Math.min(5, 760/Math.max(w,h)));
    var W = Math.round(w*K), H = Math.round(h*K);
    var src = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(s.x-4)+' '+(s.y-4)+' '+w+' '+h+'" width="'+W+'" height="'+H+'">'+(colored ? p.svg0 : toLine(p.svg0))+'</svg>';
    var img = new Image();
    img.onload = function(){
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
      cb(c, x.getImageData(0, 0, W, H));
    };
    img.onerror = function(){ cb(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  }
  function hexRgb(h){ return [parseInt(h.substr(1,2),16), parseInt(h.substr(3,2),16), parseInt(h.substr(5,2),16)]; }

  function makePainter(p, done){
    rasterize(p, function(c0, id){
      if(!c0){ done(null); return; }
      var W = c0.width, H = c0.height, n = W*H, d = id.data, i, x, y;
      var lab = new Int32Array(n), kind = new Uint8Array(n);       /* kind: 0=可填色 1=線 2=圖外透明 */
      var lineData = new ImageData(W, H), ld = lineData.data;
      for(i=0;i<n;i++){
        var a = d[i*4+3];
        if(a < 24){ kind[i] = 2; continue; }
        var lum = 0.299*d[i*4] + 0.587*d[i*4+1] + 0.114*d[i*4+2];
        if(lum < 150) kind[i] = 1;
        ld[i*4+3] = Math.round(a * (255-lum) / 255);                 /* 線稿層：黑色，越暗越不透明；白色區域完全透明 */
      }
      /* 找封閉區域（4 方向連通） */
      var stack = new Int32Array(n), nreg = 0, counts = [0], sp, cnt, q;
      for(i=0;i<n;i++){
        if(kind[i] !== 0 || lab[i] !== 0) continue;
        nreg++; sp = 0; cnt = 0; stack[sp++] = i; lab[i] = nreg;
        while(sp){
          q = stack[--sp]; cnt++; x = q % W;
          if(x > 0   && kind[q-1] === 0 && !lab[q-1]){ lab[q-1] = nreg; stack[sp++] = q-1; }
          if(x < W-1 && kind[q+1] === 0 && !lab[q+1]){ lab[q+1] = nreg; stack[sp++] = q+1; }
          if(q >= W  && kind[q-W] === 0 && !lab[q-W]){ lab[q-W] = nreg; stack[sp++] = q-W; }
          if(q < n-W && kind[q+W] === 0 && !lab[q+W]){ lab[q+W] = nreg; stack[sp++] = q+W; }
        }
        counts[nreg] = cnt;
      }
      for(i=0;i<n;i++){ if(lab[i] > 0 && counts[lab[i]] < 20){ lab[i] = 0; kind[i] = 1; } }   /* 太小的碎點當成線 */
      /* 讓顏色往線底下多延伸 3 像素，線邊緣就不會露出白邊 */
      var lab2 = new Int32Array(lab), v;
      for(var it=0; it<3; it++){
        for(i=0;i<n;i++){
          if(lab[i] > 0 || kind[i] === 2) continue;
          x = i % W; v = 0;
          if(x > 0 && lab[i-1] > 0) v = lab[i-1];
          else if(x < W-1 && lab[i+1] > 0) v = lab[i+1];
          else if(i >= W && lab[i-W] > 0) v = lab[i-W];
          else if(i < n-W && lab[i+W] > 0) v = lab[i+W];
          lab2[i] = v;
        }
        lab.set(lab2);
      }
      /* 每個區域的像素清單 */
      var start = new Int32Array(nreg+2);
      for(i=0;i<n;i++){ if(lab[i] > 0) start[lab[i]+1]++; }
      for(i=1;i<=nreg+1;i++){ start[i] += start[i-1]; }
      var fillPos = start.slice(), idx = new Int32Array(start[nreg+1]);
      for(i=0;i<n;i++){ if(lab[i] > 0) idx[fillPos[lab[i]]++] = i; }

      var colorCv = document.createElement('canvas'); colorCv.width = W; colorCv.height = H;
      var lineCv = document.createElement('canvas'); lineCv.width = W; lineCv.height = H;
      lineCv.getContext('2d').putImageData(lineData, 0, 0);
      var cdata = new ImageData(W, H), cd = cdata.data;
      for(i=0;i<idx.length;i++){ q = idx[i]*4; cd[q] = cd[q+1] = cd[q+2] = cd[q+3] = 255; }
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'paint-canvas';
      var pt = { part:p, W:W, H:H, lab:lab, start:start, idx:idx, nreg:nreg, colors:[], hist:[], redo:[],
                 cv:cv, cctx:cv.getContext('2d'), colorCv:colorCv, lineCv:lineCv, cdata:cdata, thumb:null };
      colorCv.getContext('2d').putImageData(cdata, 0, 0);
      compose(pt);
      cv.addEventListener('click', function(e){ onPaintClick(pt, e); });
      done(pt);
    });
  }
  function compose(pt){
    pt.cctx.clearRect(0, 0, pt.W, pt.H);
    pt.cctx.drawImage(pt.colorCv, 0, 0);
    pt.cctx.drawImage(pt.lineCv, 0, 0);
  }
  function paintRegion(pt, r, col){
    var rgb = col ? hexRgb(col) : [255,255,255], cd = pt.cdata.data, k, q;
    for(k=pt.start[r]; k<pt.start[r+1]; k++){ q = pt.idx[k]*4; cd[q] = rgb[0]; cd[q+1] = rgb[1]; cd[q+2] = rgb[2]; }
    pt.colors[r] = col || null;
  }
  function flush(pt){ pt.colorCv.getContext('2d').putImageData(pt.cdata, 0, 0); compose(pt); drawThumb(pt); updateTools(); }
  function regionAt(pt, x, y){
    if(x < 0 || y < 0 || x >= pt.W || y >= pt.H) return 0;
    var r = pt.lab[y*pt.W + x]; if(r > 0) return r;
    for(var rad=1; rad<=8; rad++){                                   /* 點到線上時，找附近最近的區域 */
      for(var dy=-rad; dy<=rad; dy++){ for(var dx=-rad; dx<=rad; dx++){
        if(Math.max(Math.abs(dx), Math.abs(dy)) !== rad) continue;
        var xx = x+dx, yy = y+dy; if(xx < 0 || yy < 0 || xx >= pt.W || yy >= pt.H) continue;
        r = pt.lab[yy*pt.W + xx]; if(r > 0) return r;
      } }
    }
    return 0;
  }
  function onPaintClick(pt, e){
    var rc = pt.cv.getBoundingClientRect();
    var x = Math.floor((e.clientX - rc.left) * pt.W / rc.width), y = Math.floor((e.clientY - rc.top) * pt.H / rc.height);
    var r = regionAt(pt, x, y); if(!r) return;
    var next = paint.eraser ? null : paint.color, prev = pt.colors[r] || null;
    if(prev === next) return;
    var cdp = pt.cdata.data, cnt = pt.start[r+1]-pt.start[r], pix = new Uint8ClampedArray(cnt*4), z, qq;
    for(z=0; z<cnt; z++){ qq = pt.idx[pt.start[r]+z]*4; pix[z*4] = cdp[qq]; pix[z*4+1] = cdp[qq+1]; pix[z*4+2] = cdp[qq+2]; pix[z*4+3] = cdp[qq+3]; }   /* 備份這一塊原本的像素，復原才會還原得準 */
    pt.hist.push({t:'f', r:r, prev:prev, next:next, pix:pix}); pt.redo.length = 0;
    paintRegion(pt, r, next); flush(pt);
  }
  function isPainted(pt){ for(var r=1; r<=pt.nreg; r++){ if(pt.colors[r]) return true; } return false; }
  function applyEntry(pt, en, undo){
    if(en.t === 'f'){
      if(undo){
        var cdp = pt.cdata.data, cnt = pt.start[en.r+1]-pt.start[en.r], z, qq;
        for(z=0; z<cnt; z++){ qq = pt.idx[pt.start[en.r]+z]*4; cdp[qq] = en.pix[z*4]; cdp[qq+1] = en.pix[z*4+1]; cdp[qq+2] = en.pix[z*4+2]; cdp[qq+3] = en.pix[z*4+3]; }
        pt.colors[en.r] = en.prev;
      } else { paintRegion(pt, en.r, en.next); }
    }
    else if(en.t === 'a'){ pt.cdata.data.set(undo ? en.prevD : en.nextD); pt.colors = (undo ? en.prevC : en.nextC).slice(); }
    else {                                                              /* 清除整個零件 */
      if(undo){ pt.cdata.data.set(en.prevD); pt.colors = en.prev.slice(); }
      else { for(var r=1; r<=pt.nreg; r++){ paintRegion(pt, r, null); } }
    }
  }

  /* ---------- 一鍵自動著色：用零件原本的預設顏色，替每個封閉區域上色 ---------- */
  function autoColorPart(pt, cb){
    if(pt.part.auto){                                                  /* 線稿零件（羊哥哥）：用 auto 指定的顏色填大區塊，小區塊留白 */
      var cd2 = pt.cdata.data, prevD2 = new Uint8ClampedArray(cd2), prevC2 = pt.colors.slice(), tot = 0, r2, k2, q2, rgb = pt.part.auto.base;
      var hx = parseInt(rgb.slice(1), 16), R = hx>>16 & 255, G = hx>>8 & 255, B = hx & 255;
      for(r2=1; r2<=pt.nreg; r2++){ tot = Math.max(tot, pt.start[r2+1]-pt.start[r2]); }
      for(r2=1; r2<=pt.nreg; r2++){
        var small = (pt.start[r2+1]-pt.start[r2]) < tot*0.02;           /* 面積小於最大塊的 2%％：眼睛、釦子之類，留白 */
        for(k2=pt.start[r2]; k2<pt.start[r2+1]; k2++){
          q2 = pt.idx[k2]*4; cd2[q2] = small ? 255 : R; cd2[q2+1] = small ? 255 : G; cd2[q2+2] = small ? 255 : B; cd2[q2+3] = 255;
        }
        pt.colors[r2] = small ? '#ffffff' : rgb;
      }
      pt.hist.push({t:'a', prevD:prevD2, prevC:prevC2, nextD:new Uint8ClampedArray(cd2), nextC:pt.colors.slice()}); pt.redo.length = 0;
      flush(pt); cb(); return;
    }
    rasterize(pt.part, function(c, id){
      if(!c){ cb(); return; }
      var d = id.data, cd = pt.cdata.data, k, q, r;
      var prevD = new Uint8ClampedArray(cd), prevC = pt.colors.slice();
      for(k=0; k<pt.idx.length; k++){                                  /* 每個像素直接用原本的顏色，頭髮這種沒完全封閉的地方也不會錯 */
        q = pt.idx[k]*4;
        if(d[q+3] >= 200){ cd[q] = d[q]; cd[q+1] = d[q+1]; cd[q+2] = d[q+2]; } else { cd[q] = cd[q+1] = cd[q+2] = 255; }
        cd[q+3] = 255;
      }
      for(r=1; r<=pt.nreg; r++){ pt.colors[r] = '#auto'; }             /* 標記為「已上色」（復原／清除會用到） */
      pt.hist.push({t:'a', prevD:prevD, prevC:prevC, nextD:new Uint8ClampedArray(cd), nextC:pt.colors.slice()}); pt.redo.length = 0;
      flush(pt); cb();
    }, true);
  }
  function autoColorAll(){
    var m = painters(); if(!m) return;
    var list = cur.parts.map(function(p){ return m[p.id]; }).filter(Boolean), left = list.length;
    if(!left) return;
    $('btnAuto2').disabled = true;
    list.forEach(function(pt){ autoColorPart(pt, function(){ if(--left === 0){ $('btnAuto2').disabled = false; updateTools(); } }); });
  }
  function undo(){ var pt = curPainter(); if(!pt || !pt.hist.length) return; var en = pt.hist.pop(); pt.redo.push(en); applyEntry(pt, en, true); flush(pt); }
  function redo(){ var pt = curPainter(); if(!pt || !pt.redo.length) return; var en = pt.redo.pop(); pt.hist.push(en); applyEntry(pt, en, false); flush(pt); }
  function clearPart(){
    var pt = curPainter(); if(!pt || !isPainted(pt)) return;
    var prev = pt.colors.slice(), en = {t:'c', prev:prev, prevD:new Uint8ClampedArray(pt.cdata.data)}; pt.hist.push(en); pt.redo.length = 0;
    applyEntry(pt, en, false); flush(pt);
  }

  function painters(){ return paint.byChar[cur.id] || null; }
  function curPainter(){ var m = painters(); return m ? m[paint.partId] : null; }

  function drawThumb(pt){
    if(!pt.thumb) return;
    var t = pt.thumb, c = t.getContext('2d'), k = Math.min(t.width/pt.W, t.height/pt.H), w = pt.W*k, h = pt.H*k;
    c.clearRect(0, 0, t.width, t.height); c.drawImage(pt.cv, (t.width-w)/2, (t.height-h)/2, w, h);
  }
  function updateTools(){
    var pt = curPainter();
    $('btnUndo').disabled = !pt || !pt.hist.length;
    $('btnRedo').disabled = !pt || !pt.redo.length;
    $('btnClearPart').disabled = !pt || !isPainted(pt);
    $('btnEraser').setAttribute('aria-pressed', paint.eraser ? 'true' : 'false');
  }
  function showPart(id){
    paint.partId = id;
    var m = painters(), pt = m && m[id], box = $('paintStage');
    box.innerHTML = '';
    if(pt) box.appendChild(pt.cv);
    document.querySelectorAll('.strip-btn').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-id') === id ? 'true' : 'false'); });
    updateTools();
  }
  function buildPalette(){
    var box = $('palette'); box.innerHTML = '';
    PALETTE.forEach(function(c){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'swatch'; b.style.background = c; b.setAttribute('data-color', c); b.setAttribute('aria-label', c);
      b.setAttribute('aria-pressed', c === paint.color && !paint.eraser ? 'true' : 'false');
      b.addEventListener('click', function(){ pickColor(c); });
      box.appendChild(b);
    });
    var lab = document.createElement('label'); lab.className = 'swatch custom'; lab.title = '自訂顏色';
    lab.innerHTML = '<span aria-hidden="true">🎨</span><input type="color" id="customColor" value="'+paint.color+'" aria-label="custom color">';
    box.appendChild(lab);
    lab.querySelector('input').addEventListener('input', function(e){ pickColor(e.target.value, true); });
  }
  function pickColor(c, custom){
    paint.color = c; paint.eraser = false;
    document.querySelectorAll('.swatch').forEach(function(s){
      s.setAttribute('aria-pressed', (!custom && s.getAttribute('data-color') === c) ? 'true' : 'false');
    });
    updateTools();
  }
  function buildPaintUI(){
    var m = painters(), strip = $('partStrip'); strip.innerHTML = '';
    cur.parts.forEach(function(p){
      var pt = m[p.id], b = document.createElement('button');
      b.type = 'button'; b.className = 'strip-btn'; b.setAttribute('data-id', p.id);
      b.innerHTML = '<canvas width="84" height="84"></canvas><span class="cap"><span data-i18n="'+p.key+'"></span>'+(p.sfx||'')+'</span>';
      if(pt){ pt.thumb = b.querySelector('canvas'); drawThumb(pt); }
      b.addEventListener('click', function(){ showPart(p.id); });
      strip.appendChild(b);
    });
    showPart(cur.parts[0].id);
    langRefresh();
  }
  function loadPainters(cb){
    if(paint.byChar[cur.id]){ cb(); return; }
    var token = ++paint.token, ch = cur, m = {}, left = ch.parts.length;
    $('paintStage').innerHTML = '<p class="paint-loading" data-i18n="paint_loading">…</p>'; langRefresh();
    ch.parts.forEach(function(p){
      makePainter(p, function(pt){
        m[p.id] = pt; left--;
        if(left === 0 && token === paint.token){ paint.byChar[ch.id] = m; cb(); }
      });
    });
  }
  function setStep(s){
    step = s;
    $('paintView').hidden = (s !== 'paint'); $('assembleView').hidden = (s !== 'assemble');
    document.querySelectorAll('.step-btn').forEach(function(b){ b.setAttribute('aria-current', b.getAttribute('data-step') === s ? 'step' : 'false'); });
  }
  function enterPaint(){
    setStep('paint');
    loadPainters(buildPaintUI);
  }
  function enterAssemble(){
    var m = painters();
    cur.parts.forEach(function(p){
      var pt = m && m[p.id];
      if(pt && isPainted(pt)){
        var s = p.slot;
        p.svg = '<image href="'+pt.cv.toDataURL('image/png')+'" x="'+(s.x-4)+'" y="'+(s.y-4)+'" width="'+(s.w+8)+'" height="'+(s.h+8)+'"/>';
      } else { p.svg = toLine(p.svg0); }   /* 沒上色的零件＝白色（只留黑線） */
    });
    placed = {}; selected = null;
    setStep('assemble');
    buildStage(); buildTray(); setLight(false); refresh();
  }

  function thumb(p){
    var s = p.slot;
    return '<svg viewBox="'+(s.x-4)+' '+(s.y-4)+' '+(s.w+8)+' '+(s.h+8)+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+p.svg+'</svg>';
  }
  function count(){ return Object.keys(placed).length; }
  function shuffle(a){ for(var i=a.length-1;i>0;i--){ var k=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[k]; a[k]=t; } return a; }

  /* ---------- 舞台 ---------- */
  function layerHtml(id){
    return '<g class="slot-layer" id="layer-'+id+'"><g class="ghost">'+cur.byId[id].ghost+'</g><g class="part"></g></g>';
  }
  function nodeHtml(n){
    var inner = layerHtml(n.id) + (n.children ? n.children.map(nodeHtml).join('') : '') + (n.extra || '');   /* extra = 不是零件的固定裝飾（例如鉤子） */
    if(!n.pivot) return inner;
    return '<g class="joint" style="transform-origin:'+n.pivot[0]+'px '+n.pivot[1]+'px;--amp:'+n.amp+';--delay:'+(n.delay||0)+'s">'+inner+'</g>';
  }
  function buildStage(){
    var W = cur.viewBox[0], H = cur.viewBox[1];
    $('stage').setAttribute('viewBox','0 0 '+W+' '+H);
    $('stageWrap').style.aspectRatio = W+' / '+H;
    $('stageWrap').style.setProperty('--ar', (W/H).toFixed(4));
    var html = '<g id="puppet">'+cur.base+cur.tree.map(nodeHtml).join('')+'</g>';
    cur.parts.forEach(function(p){
      var s = p.slot, pad = 32;
      html += '<rect class="slot-hit" data-slot="'+p.id+'" x="'+(s.x-pad)+'" y="'+(s.y-pad)+'" width="'+(s.w+pad*2)+'" height="'+(s.h+pad*2)+'" rx="8"/>';
    });
    $('stage').innerHTML = html;
  }

  function setStatus(key){
    var el = $('gameStatus');
    el.setAttribute('data-i18n', key);
    window.setSiteLang(localStorage.getItem('site-lang') || 'zh');
  }
  function refresh(){
    var n = count(), total = cur.parts.length;
    if(n === total){ setStatus(lit ? 'status_lit' : 'status_done'); }
    else if(n === 0){ setStatus('status_start'); }
    else { setStatus('status_partial'); }
    $('btnLight').disabled = (n < total);
    $('stageWrap').classList.toggle('complete', n === total);
  }
  function clearSel(){
    selected = null;
    document.querySelectorAll('.part-btn.selected').forEach(function(t){ t.classList.remove('selected'); });
    document.querySelectorAll('.slot-hit.target').forEach(function(h){ h.classList.remove('target'); });
  }
  function select(id){
    clearSel(); selected = id;
    var t = document.querySelector('.part-btn[data-id="'+id+'"]'); if(t) t.classList.add('selected');
    var h = document.querySelector('.slot-hit[data-slot="'+id+'"]'); if(h) h.classList.add('target');
    setStatus('status_hint');
  }
  function place(id){
    if(placed[id]) return;
    if(selected === id) clearSel();
    placed[id] = true;
    var l = $('layer-'+id);
    l.querySelector('.part').innerHTML = cur.byId[id].svg;
    l.classList.add('filled','pop');
    setTimeout(function(){ l.classList.remove('pop'); }, 350);
    var tile = document.querySelector('.part-btn[data-id="'+id+'"]');
    if(tile){ tile.classList.add('done'); tile.disabled = true; }
    refresh();
  }
  function setLight(on){
    lit = on;
    $('stageWrap').classList.toggle('lit', on);
    $('lightOn').hidden = on; $('lightOff').hidden = !on;
    refresh();
  }

  /* ---------- 零件盤 ---------- */
  function buildTray(){
    var tray = $('tray'); tray.innerHTML = '';
    shuffle(cur.parts.slice()).forEach(function(p){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'part-btn'; b.setAttribute('data-id', p.id);
      b.innerHTML = thumb(p) + '<span class="cap"><span data-i18n="'+p.key+'"></span>'+(p.sfx||'')+'</span>';
      b.addEventListener('pointerdown', function(e){ startDrag(e, p.id, b); });
      b.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); place(p.id); } });
      tray.appendChild(b);
    });
  }
  function reset(){
    placed = {}; selected = null;
    buildStage(); buildTray(); setLight(false); refresh();
  }
  function autoAssemble(){
    /* 依照「由下往上」的順序一個一個放，看得出疊放次序 */
    var order = [];
    (function walk(list){ list.forEach(function(n){ order.push(n.id); if(n.children) walk(n.children); }); })(cur.tree);
    order.filter(function(id){ return !placed[id]; }).forEach(function(id, k){ setTimeout(function(){ if(cur.byId[id]) place(id); }, k*170); });
  }

  /* ---------- 角色選擇 ---------- */
  function buildPicker(){
    var box = $('charPicker'); box.innerHTML = '';
    CHARS.forEach(function(ch){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'char-btn'; b.setAttribute('data-char', ch.id);
      b.setAttribute('aria-pressed', ch === cur ? 'true' : 'false');
      b.innerHTML = thumb(ch.parts[0]) + '<span data-i18n="'+ch.nameKey+'"></span>';
      b.addEventListener('click', function(){ if(ch !== cur){ selectChar(ch); } });
      box.appendChild(b);
    });
  }
  function selectChar(ch){
    cur = ch; placed = {}; selected = null; paint.partId = null;
    document.querySelectorAll('.char-btn').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-char')===ch.id ? 'true':'false'); });
    buildStage(); buildTray(); setLight(false); refresh();
    enterPaint();                                                       /* 換角色後回到上色步驟 */
  }

  /* ---------- 拖曳 ---------- */
  function svgPoint(ev){
    var svg = $('stage'), pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }
  /* 判定放對位置：只要「拖曳中的零件」和目標框有明顯重疊就算（不必精準對到中心）。
     手機上舞台縮小，所以用螢幕像素再把目標框多放寬 18px。 */
  function overSlot(ev, id, gw, gh){
    var r = document.querySelector('.slot-hit[data-slot="'+id+'"]').getBoundingClientRect();
    var m = 18, L=r.left-m, T=r.top-m, R=r.right+m, B=r.bottom+m;
    if(ev.clientX>=L && ev.clientX<=R && ev.clientY>=T && ev.clientY<=B) return true;
    if(!gw) return false;
    var gl=ev.clientX-gw/2, gt=ev.clientY-gh/2, gr=gl+gw, gb=gt+gh;
    var w=Math.min(gr,R)-Math.max(gl,L), h=Math.min(gb,B)-Math.max(gt,T);
    if(w<=0||h<=0) return false;
    return w*h >= 0.2*Math.min(gw*gh,(R-L)*(B-T));
  }
  function overStage(ev){
    var r = $('stageWrap').getBoundingClientRect();
    return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom;
  }
  function flashHit(id, ms){
    var hit = document.querySelector('.slot-hit[data-slot="'+id+'"]');
    if(!hit) return;
    hit.classList.add('target'); setTimeout(function(){ hit.classList.remove('target'); }, ms);
  }
  function startDrag(e, id, tile){
    if(tile.disabled) return;
    if(e.button !== undefined && e.button > 0) return;
    e.preventDefault();
    var sx = e.clientX, sy = e.clientY, moved = false;
    var ghost = document.createElement('div');
    ghost.className = 'drag-ghost'; ghost.innerHTML = thumb(cur.byId[id]);
    /* 拖曳中的零件大小 = 它放到舞台上的實際大小，並且中心對準手指／滑鼠，操作點與圖片不會有偏差 */
    var sc = $('stage').getBoundingClientRect().width / cur.viewBox[0], sl = cur.byId[id].slot;
    var gw = (sl.w+8)*sc, gh = (sl.h+8)*sc;
    ghost.style.width = gw+'px'; ghost.style.height = gh+'px';
    var hit = document.querySelector('.slot-hit[data-slot="'+id+'"]');
    function end(){
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', end);
      ghost.remove(); hit.classList.remove('target'); tile.classList.remove('dragging');
      $('stageWrap').classList.remove('drop-ready');
    }
    function move(ev){
      if(!moved && Math.hypot(ev.clientX-sx, ev.clientY-sy) > 6){
        moved = true; document.body.appendChild(ghost); hit.classList.add('target'); tile.classList.add('dragging');
      }
      if(moved){
        ghost.style.left = (ev.clientX-gw/2)+'px';
        ghost.style.top = (ev.clientY-gh/2)+'px';
        $('stageWrap').classList.toggle('drop-ready', overSlot(ev, id, gw, gh));
      }
    }
    function up(ev){
      var ok = moved && overSlot(ev, id, gw, gh), wasMoved = moved, inStage = overStage(ev);
      end();
      if(!wasMoved){ select(id); }
      else if(ok){ place(id); }
      else {
        tile.classList.add('shake'); setTimeout(function(){ tile.classList.remove('shake'); }, 450);
        if(inStage){ flashHit(id, 1400); setStatus('status_wrong'); }
      }
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', end);
  }

  /* ---------- 下載圖片 ---------- */
  function savePng(){
    var W = cur.viewBox[0], H = cur.viewBox[1], K = 3;
    var svg = $('stage').cloneNode(true);
    svg.querySelectorAll('.ghost, .slot-hit').forEach(function(n){ n.remove(); });
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
    svg.setAttribute('width', W*K); svg.setAttribute('height', H*K);
    svg.insertAdjacentHTML('afterbegin',
      '<defs><radialGradient id="g" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".55" stop-color="#f6e4b8"/><stop offset="1" stop-color="#e0b77a"/></radialGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#g)"/>');
    var img = new Image();
    img.onload = function(){
      var c = document.createElement('canvas'); c.width = W*K; c.height = H*K;
      c.getContext('2d').drawImage(img, 0, 0, W*K, H*K);
      c.toBlob(function(b){
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b); a.download = 'my-shadow-puppet-'+cur.id+'.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  }


  /* ---------- 下載動態 GIF（點燈後戲偶擺動的樣子） ----------
     做法：把舞台複製出來，依「擺動公式」算出每一格的關節角度，一格一格畫成圖，再用 js/gifenc.js 合成 GIF。
     擺動公式要跟 css/game.css 的 @keyframes swing 一致（週期 2.8 秒、每個關節有各自的角度 amp 與延遲 delay）。 */
  var GIF_PERIOD = 2.8, GIF_FRAMES = 24, gifBusy = false;
  function saveGif(){
    if(gifBusy) return;
    if(!window.gifenc){ savePng(); return; }                          /* 萬一 GIF 程式沒載入，退回下載靜態圖 */
    gifBusy = true; $('btnSave').disabled = true; setStatus('status_gif');
    var vbW = cur.viewBox[0], vbH = cur.viewBox[1], K = Math.min(2, 640/Math.max(vbW, vbH)*2), W = Math.round(vbW*K), H = Math.round(vbH*K);
    var base = $('stage').cloneNode(true);
    base.querySelectorAll('.ghost, .slot-hit').forEach(function(n){ n.remove(); });
    base.setAttribute('xmlns','http://www.w3.org/2000/svg'); base.setAttribute('width', W); base.setAttribute('height', H);
    var joints = [].slice.call(base.querySelectorAll('.joint')).map(function(el){
      var st = el.getAttribute('style') || '', o = /transform-origin:\s*([\d.\-]+)px\s+([\d.\-]+)px/.exec(st), a = /--amp:\s*([\d.\-]+)/.exec(st), d = /--delay:\s*([\d.\-]+)s/.exec(st);
      el.removeAttribute('style');
      return { el: el, ox: o ? +o[1] : 0, oy: o ? +o[2] : 0, amp: a ? +a[1] : 0, delay: d ? +d[1] : 0 };
    });
    var bg = '<defs><radialGradient id="gifbg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".55" stop-color="#f6e4b8"/><stop offset="1" stop-color="#e0b77a"/></radialGradient></defs><rect width="'+vbW+'" height="'+vbH+'" fill="url(#gifbg)"/>';
    var enc = window.gifenc.GIFEncoder(), cv = document.createElement('canvas'), ctx = cv.getContext('2d'), k = 0;
    cv.width = W; cv.height = H;
    function fail(){ gifBusy = false; $('btnSave').disabled = false; refresh(); }
    function next(){
      if(k >= GIF_FRAMES){
        enc.finish();
        var blob = new Blob([enc.bytes()], {type:'image/gif'}), a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'my-shadow-puppet-'+cur.id+'.gif';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
        gifBusy = false; $('btnSave').disabled = false; refresh(); return;
      }
      var t = k / GIF_FRAMES * GIF_PERIOD;
      joints.forEach(function(j){
        var ang = -j.amp * Math.cos(2*Math.PI*(t - j.delay)/GIF_PERIOD);
        j.el.setAttribute('transform', 'rotate('+ang.toFixed(3)+' '+j.ox+' '+j.oy+')');
      });
      var holder = base.querySelector('.gif-bg'); if(holder) holder.remove();
      base.insertAdjacentHTML('afterbegin', '<g class="gif-bg">'+bg+'</g>');
      var img = new Image();
      img.onload = function(){
        ctx.drawImage(img, 0, 0, W, H);
        var data = ctx.getImageData(0, 0, W, H).data, pal = window.gifenc.quantize(data, 256), idx = window.gifenc.applyPalette(data, pal);
        enc.writeFrame(idx, W, H, { palette: pal, delay: Math.round(GIF_PERIOD/GIF_FRAMES*1000) });
        k++; setTimeout(next, 0);
      };
      img.onerror = fail;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(base));
    }
    next();
  }

  function init(){
    buildPicker();
    buildStage(); buildTray();
    /* 點選零件後，直接點舞台上閃爍的框也能放進去（手機、LINE 內建瀏覽器拖曳不穩時用這個） */
    $('stageWrap').addEventListener('click', function(ev){
      if(!selected || placed[selected]) return;
      if(overSlot(ev, selected)){ place(selected); }
      else { setStatus('status_wrong'); }
    });
    $('btnAuto').addEventListener('click', autoAssemble);
    $('btnReset').addEventListener('click', reset);
    $('btnLight').addEventListener('click', function(){ setLight(!lit); });
    $('btnSave').addEventListener('click', function(){
      if(count() < cur.parts.length){ setStatus('status_partial'); return; }
      saveGif();
    });
    $('btnBack').addEventListener('click', enterPaint);
    $('btnToAssemble').addEventListener('click', enterAssemble);
    $('btnUndo').addEventListener('click', undo);
    $('btnRedo').addEventListener('click', redo);
    $('btnClearPart').addEventListener('click', clearPart);
    $('btnAuto2').addEventListener('click', autoColorAll);
    $('btnEraser').addEventListener('click', function(){ paint.eraser = !paint.eraser; document.querySelectorAll('.swatch').forEach(function(s){ s.setAttribute('aria-pressed','false'); if(!paint.eraser && s.getAttribute('data-color') === paint.color) s.setAttribute('aria-pressed','true'); }); updateTools(); });
    document.querySelectorAll('.step-btn').forEach(function(b){ b.addEventListener('click', function(){ if(b.getAttribute('data-step') === 'paint') enterPaint(); else enterAssemble(); }); });
    buildPalette();
    setLight(false); refresh();
    enterPaint();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
