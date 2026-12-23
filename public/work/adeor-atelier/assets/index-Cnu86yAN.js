(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=864e5,t=`2347062768446`;(function(){let e=Array.from(document.querySelectorAll(`[role="tab"]`));if(!e.length)return;let t=e.map(e=>document.getElementById(e.getAttribute(`aria-controls`)));function n(n,r){e.forEach((e,r)=>{let i=r===n;e.setAttribute(`aria-selected`,i?`true`:`false`),e.tabIndex=i?0:-1,t[r].classList.toggle(`is-off`,!i)}),r&&e[n].focus()}e.forEach((t,r)=>{t.addEventListener(`click`,()=>n(r)),t.addEventListener(`keydown`,t=>{let i=t.key;if(i!==`ArrowRight`&&i!==`ArrowLeft`&&i!==`Home`&&i!==`End`)return;t.preventDefault();let a=e.length-1;n(i===`Home`?0:i===`End`?a:i===`ArrowRight`?(r+1)%e.length:(r+a)%e.length,!0)})}),n(0)})();function n(t){if(!t)return null;let n=t.split(`-`).map(Number);if(n.length!==3||n.some(Number.isNaN))return null;let r=Date.UTC(n[0],n[1]-1,n[2]),i=new Date,a=Date.UTC(i.getFullYear(),i.getMonth(),i.getDate());return Math.round((r-a)/e)}function r(e){let t=n(e);return t===null?null:{days:t,weeks:Math.floor(t/7)}}function i(e){if(n(e)===null)return``;let t=e.split(`-`).map(Number);return new Date(t[0],t[1]-1,t[2]).toLocaleDateString(`en-GB`,{weekday:`long`,day:`numeric`,month:`long`,year:`numeric`})}(function(){let e=document.getElementById(`eventdate`),t=document.getElementById(`weeksfig`),n=document.getElementById(`weekslab`),i=document.getElementById(`weeksunit`),a=document.getElementById(`c-date`);if(!e||!t||!n)return;let o=new Date;e.min=`${o.getFullYear()}-${String(o.getMonth()+1).padStart(2,`0`)}-${String(o.getDate()).padStart(2,`0`)}`;function s(){let o=r(e.value),s=(e,r,a)=>{t.textContent=e,i&&(i.textContent=r),n.textContent=a};if(!o)return s(``,`weeks`,`Pick the date of your event.`);if(o.days<0)return s(``,`weeks`,`That date has already passed.`);if(o.days===0)return s(`0`,`weeks`,`That is today. Call her, do not type.`);if(a&&!a.value&&(a.value=e.value),o.weeks<1)return s(String(o.days),o.days===1?`day`:`days`,`from today. Call her, do not type.`);s(String(o.weeks),o.weeks===1?`week`:`weeks`,`from today.`)}e.addEventListener(`input`,s),e.addEventListener(`change`,s),s()})();{let e=document.getElementById(`cardform`);e&&e.addEventListener(`submit`,n=>{n.preventDefault();let a=new FormData(e),o=String(a.get(`fullname`)||``).trim(),s=String(a.get(`where`)||``).trim(),c=String(a.get(`note`)||``).trim(),l=String(a.get(`date`)||``),u=[`Adeor: fitting card`,``];if(o&&u.push(`Name: ${o}`),u.push(`For: ${a.get(`occasion`)}`),l){let e=r(l),t=e&&e.days>=0?e.weeks>=1?`${e.weeks} ${e.weeks===1?`week`:`weeks`} away`:`${e.days} ${e.days===1?`day`:`days`} away`:``;u.push(`Date: ${i(l)}${t?` (${t})`:``}`)}u.push(`Closest to: ${a.get(`similar`)}`),s&&u.push(`Where I am: ${s}`),c&&u.push(`Note: ${c}`),u.push(``,`I would like to book a measurement.`);let d=`https://wa.me/${t}?text=${encodeURIComponent(u.join(`
`))}`;window.open(d,`_blank`,`noopener,noreferrer`)})}function a(e){let t=document.createElement(`canvas`);t.width=t.height=1;let n=t.getContext(`2d`,{willReadFrequently:!0});n.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(e).trim()||`#000`,n.fillRect(0,0,1,1);let[r,i,a]=n.getImageData(0,0,1,1).data;return[r/255,i/255,a/255]}var o=`
attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`,s=`
precision highp float;
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m; uniform float u_mAmt;
uniform vec3 c1; uniform vec3 c2; uniform vec3 c3;

vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 toSrgb(vec3 c){ return pow(c, vec3(1.0/2.2)); }

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = vec2(uv.x * (u_res.x / u_res.y), uv.y) * 2.1;
  float t = u_t * 0.028;

  vec2 d = uv - u_m;
  float m = exp(-dot(d, d) * 16.0) * u_mAmt;

  vec2 q = vec2(fbm(p - vec2(0.0, t)), fbm(p + vec2(3.2, 1.7) - vec2(0.0, t * 0.7)));
  vec2 r = vec2(fbm(p + 2.0 * q + vec2(1.7, 9.2) - vec2(0.0, t * 1.3)),
                fbm(p + 2.0 * q + vec2(8.3, 2.8) - vec2(0.0, t * 0.5)));
  r += normalize(d + vec2(1e-5)) * m * 0.5;

  float f = fbm(p + 2.6 * r - vec2(0.0, t));
  vec3 col = mix(toLin(c1), toLin(c2), smoothstep(0.26, 0.86, f));
  col = mix(col, toLin(c3), smoothstep(0.52, 1.0, length(r) * 0.6) * 0.45);
  gl_FragColor = vec4(toSrgb(col), 1.0);
}`;function c(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:null}function l(e){let t=e.getContext(`webgl`,{antialias:!1,depth:!1,powerPreference:`low-power`});if(!t)throw Error(`no webgl`);let n=c(t,t.VERTEX_SHADER,o),r=c(t,t.FRAGMENT_SHADER,s);if(!n||!r)return;let i=t.createProgram();if(t.attachShader(i,n),t.attachShader(i,r),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))return;t.useProgram(i);let l=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,l),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let u=t.getAttribLocation(i,`a`);t.enableVertexAttribArray(u),t.vertexAttribPointer(u,2,t.FLOAT,!1,0,0);let d={res:t.getUniformLocation(i,`u_res`),t:t.getUniformLocation(i,`u_t`),m:t.getUniformLocation(i,`u_m`),mAmt:t.getUniformLocation(i,`u_mAmt`)},f=a(`--air-1`),p=a(`--air-2`),m=a(`--air-3`);t.uniform3fv(t.getUniformLocation(i,`c1`),f),t.uniform3fv(t.getUniformLocation(i,`c2`),p),t.uniform3fv(t.getUniformLocation(i,`c3`),m);let h=0,g=0,_={x:.5,y:.5,amt:0},v=window.matchMedia(`(prefers-reduced-motion: reduce)`);window.addEventListener(`pointermove`,e=>{v.matches||(_.x=e.clientX/window.innerWidth,_.y=1-e.clientY/window.innerHeight,_.amt=1)},{passive:!0});let y=0,b=performance.now();function x(n){y=0,function(){let n=Math.min(window.devicePixelRatio||1,2)*.5,r=Math.max(1,Math.round(e.clientWidth*n)),i=Math.max(1,Math.round(e.clientHeight*n));(r!==h||i!==g)&&(h=e.width=r,g=e.height=i,t.viewport(0,0,h,g),t.uniform2f(d.res,h,g))}(),_.amt*=.97,t.uniform1f(d.t,(n-b)/1e3),t.uniform2f(d.m,_.x,_.y),t.uniform1f(d.mAmt,_.amt),t.drawArrays(t.TRIANGLES,0,3),S()&&(y=requestAnimationFrame(x))}function S(){return!document.hidden&&!v.matches}function C(){y||(S()?y=requestAnimationFrame(x):x(performance.now()))}window.addEventListener(`resize`,C,{passive:!0}),document.addEventListener(`visibilitychange`,C),v.addEventListener(`change`,C),C()}var u=document.getElementById(`air`);if(u)try{l(u)}catch{u.remove()}