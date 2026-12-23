// Local WebGL desktop. Coordinates use X right, Y up, Z toward the keyboard.
// The monitor face is UV-mapped from the original isometric desktop image.
(() => {
  'use strict';
  const host = document.querySelector('#desktop');
  const image = host.querySelector('img');
  const canvas = host.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rad = Math.PI / 180;
  const clamp = (n, low, high) => Math.min(high, Math.max(n, low));

  // Orthographic projection keeps parallel edges parallel as in the reference.
  const vertexSource = `#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in float material;
    uniform vec4 camera;
    uniform vec2 scale;
    uniform vec3 lift;
    out vec3 p, n;
    out vec2 projected;
    flat out int surface;

    vec3 view(vec3 v) {
      float z = -camera.y*v.x + camera.x*v.z;
      return vec3(camera.x*v.x + camera.y*v.z,
                  camera.z*v.y - camera.w*z, camera.w*v.y + camera.z*z);
    }
    void main() {
      p = position;
      n = view(normal);
      surface = int(material);
      float height = surface == 0 ? 0. : surface < 10 ? lift.x : surface < 20 ? lift.y : lift.z;
      vec3 q = view(p - vec3(20.,213.,124.) + vec3(0.,height,0.));
      gl_Position = vec4((q.xy - vec2(0.,65.))*scale, -q.z/3500., 1.);
      projected=gl_Position.xy;
    }
  `;

  const fragmentSource = `#version 300 es
    precision highp float;
    in vec3 p, n;
    in vec2 projected;
    flat in int surface;
    uniform vec3 lift;
    uniform float travel;
    uniform sampler2D reference;
    out vec4 pixel;

    // Soft contact shadows in the ground plane stay under each device.
    float shade(vec2 d, vec2 size, float radius, float blur) {
      vec2 edge = abs(d) - size + radius;
      float dist = length(max(edge,0.)) + min(max(edge.x,edge.y),0.) - radius;
      float x = max(0., dist)/blur;
      return exp(-x*x);
    }
    vec4 shadow() {
      vec2 a = p.xz;
      vec2 b = a - vec2(-75.,287.);
      vec2 c = a - vec2(375.,287.);
      float base = .44*shade(a+vec2(0.,3.),vec2(155.,83.),20.,12.)
                 + .20*shade(a+vec2(15.,0.),vec2(162.,86.),22.,36.)
                 + .18*shade(a+vec2(31.,10.),vec2(370.,28.),26.,113.);
      float keys = .52*shade(b,vec2(322.,100.),15.,10.)
                 + .23*shade(b+vec2(10.,-5.),vec2(325.,102.),18.,36.);
      float mouse = .39*shade(c,vec2(55.,99.),49.,14.)
                  + .21*shade(c+vec2(10.,-7.),vec2(60.,104.),48.,30.);
      float edge=1.-smoothstep(.82,1.,max(abs(projected.x),abs(projected.y)));
      float alpha = dot(vec3(base,keys,mouse),exp(-(lift+travel)/65.));
      return vec4(.057,.057,.145,min(alpha,.72)*edge);
    }
    vec3 photo(vec2 xy) {
      return texture(reference,xy/vec2(1536.,1024.)).rgb;
    }
    // Sample the small dark emblem from the silver chin of the supplied monitor.
    float emblem(vec2 d) {
      if(abs(d.x)>23. || abs(d.y)>25.) return 0.;
      float tone = photo(vec2(725.5 + .79*d.x,592. - .89*d.y - .273*d.x)).r;
      return 1. - smoothstep(.15,.75,tone);
    }
    void main(){
      if(surface == 0){pixel = shadow(); return;}
      vec3 N = normalize(n);
      if(surface == 1){
        float x = 712.4 + .788*p.x;
        float y = 272. - .347*(x-372.) + (603.-p.y)*.892;
        pixel = vec4(photo(vec2(x,y)),1.);
        return;
      }
      // Studio lighting, broad reflected strips and a narrow machined bevel.
      vec3 L = normalize(vec3(.32,.84,.48));
      vec3 H = normalize(L+vec3(0.,0.,1.));
      float diffuse = max(0.,dot(N,L));
      float highlight = pow(max(0.,dot(N,H)),24.);
      float rim = pow(1.-abs(N.z),3.);
      float stripe = .5+.5*cos(.011*p.x+.019*p.y+.012*p.z);
      float v = .57+.29*diffuse+.096*N.y+.08*stripe+.18*highlight+.1*rim;
      vec3 color = vec3(v*.978,v*.979,v*1.025);
      if(surface == 2) {
        // A softbox highlight travels along the aluminium case.
        color += .13*exp(-pow(abs(p.y-568.)/38.,2.)) - .09*exp(-pow(abs(p.y-45.)/36.,2.));
        if(p.y>569.)color -= (.1+.09*stripe)*smoothstep(570.,603.,p.y);
        if(p.z < -49. && N.z > 0.){
          color = mix(color,vec3(.095,.099,.14),emblem(vec2(-p.x,p.y-399.)*.47));
          color *= 1. - .31*shade(p.xy-vec2(0.,222.),vec2(66.,42.),16.,40.);
        }
      } else if(surface == 3) {
        color *= 1.04 - .48*exp(-abs(p.z+16.)/70.)*max(N.y,0.);
      } else if(surface == 4) {
        color = vec3(.066,.074,.116)+.13*highlight;
      } else if(surface == 5) {
        color = vec3(.32,.34,.4) + .38*diffuse;
      } else if(surface == 6) {
        color += .12;
      } else if(surface == 10){
        // Key wells and ambient occlusion at the sides of the frame.
        color *= .94-.26*shade(p.xz-vec2(-75.,287.),vec2(291.,76.),6.,12.)*max(0.,N.y);
      } else if(surface == 11){
        float cap = smoothstep(21.,32.,p.y);
        float k = .58+.31*max(0.,N.y)+.073*cap+.09*diffuse+.05*highlight;
        color = vec3(k*.984,k*.984,k*1.023);
      } else if(surface == 20) {
        color *= .87;
      } else if(surface == 21){
        float k=.77+.14*diffuse+.084*N.y+.072*highlight;
        color = vec3(k*.983,k*.984,k*1.018);
        if(p.y>35.){
          float logo = emblem(vec2(p.x-375.,314.-p.z)*1.1);
          color = mix(color,vec3(.68,.68,.74),logo);
        }
      }
      pixel=vec4(color,1.);
    }
  `;

  function buildModel() {
    const vertices = [], indices = [];
    function point(x,y,z,nx,ny,nz,kind) {
      vertices.push(x,y,z,nx,ny,nz,kind);
      return vertices.length/7-1;
    }
    function join(a,b) {
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        indices.push(a[i],a[j],b[i], b[i],a[j],b[j]);
      }
    }
    function close(ring,reverse=false) {
      if(reverse) ring.reverse();
      for(let i=1;i<ring.length-1;i++) indices.push(ring[0],ring[i],ring[i+1]);
    }

    // Sweep rounded rectangular cross-sections along either Y or Z. The
    // first and last rings have separate normals to keep the faces planar.
    function shell(x,y,z,w,h,r,profile,kind,horizontal=false,steps=8,front=kind) {
      function ring(section,cap=0) {
        const [depth,inset,angle,shift=0] = section;
        const result=[];
        const radius=Math.max(.01,r-inset);
        const c=cap?0:Math.cos(angle*rad), s=cap||Math.sin(angle*rad);
        const mat=cap===1 ? front : kind;
        for(let corner=0;corner<4;corner++){
          const cx=(corner===0||corner===3?1:-1)*(w/2-r);
          const cy=(corner<2?1:-1)*(h/2-r);
          for(let i=0;i<=steps;i++){
            const t=(corner+i/steps)*Math.PI/2;
            const u=Math.cos(t),v=Math.sin(t);
            const a=x+cx+radius*u, b=cy+radius*v;
            result.push(horizontal
              ? point(a,y+depth,z-b+shift,c*u,s,-c*v,mat)
              : point(a,y+b,z+depth,c*u,c*v,s,mat));
          }
        }
        return result;
      }
      close(ring(profile[0],-1),true);
      let a=ring(profile[0]);
      for(const section of profile.slice(1)){
        const b=ring(section);
        join(a,b);
        a=b;
      }
      close(ring(profile[profile.length-1],1));
    }
    function slab(x,y,z,w,h,r,depth,bevel,kind,horizontal=false,steps=6){
      shell(x,y,z,w,h,r,[
        [0,bevel,-90],[bevel*.3,bevel*.3,-45],[bevel,0,0],
        [depth-bevel,0,0],[depth-bevel*.3,bevel*.3,45],[depth,bevel,90]
      ],kind,horizontal,steps);
    }

    // Ground plane. All three soft shadows are evaluated together.
    for(const [x,z] of [[-800,670],[800,670],[800,-480],[-800,-480]]) point(x,-1,z,0,1,0,0);
    indices.push(0,1,2,0,2,3);

    // Chamfered monitor, edge trim, display glass and brushed rear housing.
    shell(0,332,0,868,548,37,[
      [-52,15,-90],[-51,10,-67],[-48,5,-45],[-43,1.5,-23],
      [-37,0,0],[-3,0,0],[-1,1,48],[0,3,90]
    ],2,false,16,1);
    // Curved silver foot with a tapered riser and hinge.
    slab(0,0,0,318,172,22,16,3,3,true,12);
    shell(0,0,-75,156,19,8,[
      [11,0,0],[20,0,0,-8],[46,1,0,-14],[178,2,0,-26],[230,3,0,-24]
    ],3,true);
    slab(0,225,-103,152,70,17,52,5,2);
    slab(0,225,-106,128,14,6,5,1,5);
    // Rear ventilation slots, ports, and a round power button.
    for(let i=-10;i<=10;i++) slab(i*12,96,-54,7,3,1.5,2.5,.4,4,false,2);
    for(let i=0;i<4;i++) slab(255+i*26,123,-54,16,6,2.8,3,.6,4,false,4);
    slab(-365,119,-55,26,26,13,5,1,5,false,10);
    slab(-365,119,-56,22,22,11,2,1,2,false,10);

    // Low-profile keyboard, five staggered rows and a wide spacebar.
    slab(-75,0,287,650,204,17,22,3,10,true,10);
    const rows=[
      [...Array(13).fill(1),1.74],
      [1.48,...Array(12).fill(1),1.26],
      [1.72,...Array(11).fill(1),2.02],
      [2.12,...Array(10).fill(1),2.62],
      [1,1,1,1.23,6,1.23,1,1.14,1.14]
    ];
    for(const [row,widths] of rows.entries()) {
      let x=-380;
      for(const units of widths) {
        const w=units*610/14.74;
        slab(x+w/2,21.5,215+row*36,w-4,32,4.6,13,1.7,11,true,3);
        x+=w;
      }
    }
    // The mouse is a continuous curved shell over a separate aluminium sole.
    function mouse(profile,kind) {
      let last;
      for(const [height,width,depth,tilt] of profile) {
        const ring=[];
        for(let i=0;i<64;i++) {
          const a=Math.PI*i/32, u=Math.cos(a), v=Math.sin(a);
          const curve=t=>Math.sign(t)*Math.pow(Math.abs(t),.73);
          const nx=Math.sign(u)*Math.pow(Math.abs(u),1.27);
          const nz=-Math.sign(v)*Math.pow(Math.abs(v),1.27)*.62;
          const scale=Math.cos(tilt*rad)/Math.hypot(nx,nz);
          ring.push(point(375+width*curve(u),height,287-depth*curve(v),
            nx*scale,Math.sin(tilt*rad),nz*scale,kind));
        }
        if(last)join(last,ring);
        else close(ring.slice(),true);
        last=ring;
      }
      close(last);
    }
    mouse([[0,49,93,-76],[3,55,99,-52],[9,61,105,-32],[15,64,108,-5]],20);
    mouse([[15,63,107,0],[18,64,108,23],[24,61,104,43],[34,52,88,60],
           [43,40,67,71],[49,25,42,81],[52,12,19,86],[53,1,2,90]],21);
    return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)};
  }
  function renderer(gl) {
    const program=gl.createProgram();
    function attach(type,source) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertexSource);
    attach(gl.FRAGMENT_SHADER,fragmentSource);
    gl.linkProgram(program);
    // Build the mesh while the driver compiles both shaders.
    const {vertices,indices}=buildModel();
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    function bind(target,values){
      gl.bindBuffer(target,gl.createBuffer());
      gl.bufferData(target,values,gl.STATIC_DRAW);
    }
    bind(gl.ARRAY_BUFFER,vertices);
    bind(gl.ELEMENT_ARRAY_BUFFER,indices);
    for(const [i,size,offset] of [[0,3,0],[1,3,12],[2,1,24]]){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,size,gl.FLOAT,false,28,offset);
    }
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.generateMipmap(gl.TEXTURE_2D);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if(aniso) gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const camera=gl.getUniformLocation(program,'camera');
    const scale=gl.getUniformLocation(program,'scale');
    const lift=gl.getUniformLocation(program,'lift');
    const travelDistance=gl.getUniformLocation(program,'travel');
    return function draw(yaw,pitch,heights) {
      const ratio=canvas.width/canvas.height;
      const viewHeight=Math.max(1050,1134/ratio)+Math.max(pitch-26,0)*9;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(camera,Math.cos(yaw*rad),Math.sin(yaw*rad),Math.cos(pitch*rad),Math.sin(pitch*rad));
      gl.uniform2f(scale,2/(viewHeight*ratio),2/viewHeight);
      // Carry the canvas above its normal bounds during the long part of
      // the fall. The individual meshes separate, land and rebound inside it.
      const travel=Math.max(0,Math.min(...heights)-60);
      gl.uniform1f(travelDistance,travel);
      canvas.style.transform=travel ? 'translateY(-'+(100*travel*Math.cos(pitch*rad)/viewHeight)+'%)' : '';
      gl.uniform3fv(lift,heights.map(h=>h-travel));
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
    };
  }

  // A constant-acceleration fall followed by two successively smaller bounces.
  function drop(ms) {
    if(ms<=0)return 1570;
    if(ms<650)return 1570*(1-(ms/650)**2);
    let t=ms-650;
    for(const [duration,height] of [[248,57],[102,9]]) {
      if(t<duration) return 4*height*(t/duration)*(1-t/duration);
      t-=duration;
    }
    return 0;
  }

  // Critical damping eases into turns and brakes smoothly on direction changes.
  // Bound the spring's pull so a cursor jump can't cause a sudden fast spin.
  function rotationAxis(maxSpeed, response) {
    let speed=0;
    return (current,goal,dt)=>{
      if(reduced.matches || (Math.abs(goal-current)<.04 && Math.abs(speed)<.5)){
        speed=0;
        return goal;
      }
      const reach=2*maxSpeed/response;
      // Use short steps to keep travel time consistent on lower frame rates.
      const steps=Math.ceil(dt*120);
      const step=dt/steps;
      const decay=Math.exp(-response*step);
      for(let i=0;i<steps;i++){
        const distance=clamp(goal-current,-reach,reach);
        const change=(speed-response*distance)*step;
        speed=(speed-change*response)*decay;
        current+=distance*(1-decay)+change*decay;
      }
      return current;
    };
  }

  function start(){
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl){
      image.hidden=false;
      return;
    }
    let draw=renderer(gl);
    let angle=0,target=0,tilt=0,targetTilt=0;
    // Limits in degrees per second, independent of the display refresh rate.
    const turn=rotationAxis(135,12);
    const pitch=rotationAxis(22,11);
    let pending=0,previous=0,started=null;
    let entering=!reduced.matches && window.scrollY<40;
    function wrap(degrees){
      const value=degrees%360;
      if(value>180)return value-360;
      if(value< -180)return value+360;
      return value;
    }
    const schedule=()=>{if(!pending)pending=requestAnimationFrame(paint);};
    function paint(now){
      pending=0;
      if(gl.isContextLost())return;
      if(started===null)started=now;
      const elapsed=now-started;
      const dt=clamp(now-previous,1,50)/1000;
      previous=now;
      angle=turn(angle,target,dt);
      tilt=pitch(tilt,targetTilt,dt);
      if(reduced.matches||elapsed>=1190)entering=false;
      const lifts=entering ? [drop(elapsed),drop(elapsed-100),drop(elapsed-190)] : [0,0,0];
      draw(38+angle,26+tilt,lifts);
      const value=String(Math.round(wrap(angle)));
      if(canvas.getAttribute('aria-valuenow')!==value)canvas.setAttribute('aria-valuenow',value);
      if(entering||angle!==target||tilt!==targetTilt)schedule();
    }
    function resize(){
      if(!host.clientWidth || !host.clientHeight)return;
      const density=clamp(devicePixelRatio||1,1.25,2);
      const width=Math.round(host.clientWidth*density);
      const height=Math.round(host.clientHeight*density);
      if(canvas.width===width && canvas.height===height)return;
      canvas.width=width;
      canvas.height=height;
      schedule();
    }
    function reset(){
      // Take the short route home after multiple swipes.
      angle=wrap(angle);
      target=targetTilt=0;
      schedule();
    }
    const watcher=new ResizeObserver(resize);
    watcher.observe(host);
    reduced.addEventListener('change',reset);
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      image.hidden=false;
      canvas.hidden=true;
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      draw=renderer(gl);
      image.hidden=true;
      canvas.hidden=false;
      reset();
    });
    let drag=null;
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(!e.isPrimary)return;
      const box=host.getBoundingClientRect();
      if(drag){
        target=drag.angle+(e.clientX-drag.x)*450/box.width;
        targetTilt=clamp(drag.tilt+(drag.y-e.clientY)*28/box.height,-13,11);
      }else if(e.pointerType==='mouse' && !reduced.matches){
        // Center is the original view. Moving across the artwork covers 360°.
        const x=clamp(((e.clientX-box.left)/box.width-.5)/.41,-1,1);
        target=180*x*(.32+.68*x*x*(2-x*x));
        targetTilt=clamp((.5-(e.clientY-box.top)/box.height)*28,-13,11);
      }else return;
      schedule();
    });
    canvas.addEventListener('lostpointercapture',e=>{
      if(drag?.id!==e.pointerId)return;
      drag=null;
      const turns=target-wrap(target);
      angle-=turns;
      target-=turns;
      if(e.pointerType==='mouse'&&!canvas.matches(':hover'))reset();
    });
    canvas.addEventListener('pointerleave',e=>{
      if(!drag && e.pointerType==='mouse' && !reduced.matches)reset();
    });
    canvas.addEventListener('dblclick',reset);
    canvas.addEventListener('keydown',e=>{
      switch(e.key){
        case 'ArrowLeft': target-=15; break;
        case 'ArrowRight': target+=15; break;
        case 'ArrowUp': targetTilt=Math.min(11,targetTilt+3); break;
        case 'ArrowDown': targetTilt=Math.max(-13,targetTilt-3); break;
        case 'Home': case 'Escape': case 'Enter': reset();break;
        default:return;
      }
      e.preventDefault();
      schedule();
    });
    resize();
    image.hidden=true;
    canvas.hidden=false;
  }
  // Paint the hero before starting WebGL. Visitors opening a project directly
  // don't need a GPU context until the desktop comes into view.
  async function prepareDesktop(){
    try{
      await image.decode();
      await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
      start();
    }catch(error){
      canvas.hidden=true;
      image.hidden=false;
      console.warn('3D desktop unavailable. Showing the original image.',error);
    }
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      observer.disconnect();
      prepareDesktop();
    },{rootMargin:'150px'});
    observer.observe(host);
  }else prepareDesktop();
})();

