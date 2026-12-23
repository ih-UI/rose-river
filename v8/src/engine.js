'use strict';
const $=id=>document.getElementById(id),cfg=JSON.parse($('data').textContent), PI=Math.PI,TAU=2*PI,{sin,cos,pow,sqrt,abs,exp,min,max,floor}=Math;
let seed=1225;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const gauss=()=>rnd()+rnd()+rnd()+rnd()-2,clamp=x=>max(0,min(1,x)),mix=(a,b,x)=>a+(b-a)*x,ease=x=>x*x*(3-2*x);
const cv=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
const canvas=$('scene'),ctx=canvas.getContext('2d'),sky=$('sky'),bg=sky.getContext('2d');
let w,h,S,cx,cy,D,clock=0,angle=.5,spin=0,mode='tree',spread=0,heart=0,drag=null,photos=[],cards=[],picked=0,fade=0;
let notice;function say(s,ms=2700){clearTimeout(notice);$('note').textContent=s;$('note').style.opacity=1;notice=setTimeout(()=>$('note').style.opacity=0,ms)}
function glow(color,kind=0){
 let c=cv(64),g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 let stops=kind===1?[[0,1],[.06,1],[.14,.65],[.32,.21],[.6,.06],[1,0]]:kind===2?[[0,.9],[.38,.7],[.7,.3],[1,0]]:[[0,1],[.22,.98],[.38,.59],[.6,.18],[1,0]];
 for(let [at,a] of stops) r.addColorStop(at,'rgba('+color+','+a+')');g.fillStyle=r;g.fillRect(0,0,64,64);return c
}
const ruby=glow('255,34,110');
const ice=glow('255,122,183'),white=glow('255,225,238'),lilac=glow('250,161,226'),gold=glow('255,219,164'),halo=glow('250,123,185',1),sun=glow('255,195,197',1),mist=glow('190,208,255',2);
// All light sprites share one atlas. Only the stars' coordinates, radius and intensity change per frame.
let batch=null;
const fx=$('lights');
function makeBatch(){
 const gl=fx.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 if(!gl)return null;
 const make=(v,f)=>{
  const p=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   let s=gl.createShader(kind);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 };
 const plate=make('out vec2 uv; void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=vec2(v.x,1.-v.y);gl_Position=vec4(v*2.-1.,0.,1.);}',
 'in vec2 uv;uniform sampler2D img;out vec4 color;void main(){color=texture(img,uv);}');
 const points=make('layout(location=0) in vec3 pos;layout(location=1) in vec2 style;uniform vec3 screen;out vec2 uv;void main(){gl_Position=vec4(pos.xy*screen.xy+vec2(-1.,1.),0.,1.);gl_PointSize=max(1.,pos.z*screen.z);uv=style;}',
 'uniform sampler2D img;in vec2 uv;out vec4 color;void main(){vec2 tc=clamp(gl_PointCoord,vec2(0.008),vec2(0.992));tc.x=(tc.x+uv.x)*0.125;color=texture(img,tc)*uv.y;}');
 const size=gl.getUniformLocation(points,'screen');
 function texture(){let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);for(let key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);return tex}
 const atlas=cv(512,64),sprites=texture(),back=texture();
 [ice,white,lilac,gold,halo,sun,mist,ruby].forEach((s,i)=>{s.tile=i;atlas.getContext('2d').drawImage(s,64*i,0)});
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 function upload(tex,source){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)}
 upload(sprites,atlas);
 const data=new Float32Array(49152*5),buf=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.DITHER);gl.blendFunc(gl.ONE,gl.ONE);
 let offset=0;
 return {
  repaint(){
    const g=atlas.getContext('2d');g.clearRect(0,0,512,64);
    [ice,white,lilac,gold,halo,sun,mist,ruby].forEach((s,i)=>g.drawImage(s,64*i,0));
    upload(sprites,atlas)
  },
  resize(){fx.width=sky.width;fx.height=sky.height;gl.viewport(0,0,fx.width,fx.height);upload(back,sky);gl.useProgram(points);gl.uniform3f(size,2/w,-2/h,2*D)},
  add(id,x,y,r,a){data[offset++]=x;data[offset++]=y;data[offset++]=r;data[offset++]=id;data[offset++]=clamp(a)*(id===4?.73:id===5?.78:.91)},
  flush(){
   gl.disable(gl.BLEND);gl.useProgram(plate);gl.bindTexture(gl.TEXTURE_2D,back);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.BLEND);gl.useProgram(points);gl.bindTexture(gl.TEXTURE_2D,sprites);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,offset);gl.drawArrays(gl.POINTS,0,offset/5);offset=0
  }
 }
}
function initFX(){
 try{batch=makeBatch()}catch(e){console.warn('WebGL unavailable',e);batch=null}
 fx.hidden=!batch;
}
initFX();
fx.addEventListener('webglcontextlost',e=>{e.preventDefault();batch=null;fx.hidden=true;resize()});
fx.addEventListener('webglcontextrestored',()=>{initFX();resize()});
function dot(g,s,x,y,r,a){
 if(g===ctx&&batch){if(a>.0002)batch.add(s.tile,x,y,r,a);return}
 g.globalAlpha=clamp(a);g.drawImage(s,x-r,y-r,r*2,r*2)
}

function glint(g,x,y,r,a){
 dot(g,halo,x,y,r*3,a*.7);g.globalAlpha=clamp(a);g.fillStyle='#fff';g.beginPath();
 g.moveTo(x,y-r*1.45);g.lineTo(x+r*.14,y-r*.16);g.lineTo(x+r,y);g.lineTo(x+r*.14,y+r*.16);g.lineTo(x,y+r*1.45);g.lineTo(x-r*.14,y+r*.16);g.lineTo(x-r,y);g.lineTo(x-r*.14,y-r*.16);g.closePath();g.fill()
}
const noiseGrid=Float32Array.from({length:65536},rnd);
function noise(x,y){
 let i=floor(x),j=floor(y),u=ease(x-i),v=ease(y-j),a=(j&255)<<8,b=((j+1)&255)<<8;
 return mix(mix(noiseGrid[a+(i&255)],noiseGrid[a+((i+1)&255)],u),mix(noiseGrid[b+(i&255)],noiseGrid[b+((i+1)&255)],u),v)
}
const nebula=new Image();nebula.onload=()=>resize();nebula.src='/sky.webp';
