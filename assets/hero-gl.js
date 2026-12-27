/* Живой «шёлковый» фон: WebGL-шейдер, без внешних файлов. Экономит батарею: пауза вне экрана, низкое разрешение. */
(function () {
  var c = document.getElementById("gl"); if (!c) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) { c.style.display = "none"; return; }
  var vs = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  var fs = [
    "precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}",
    "void main(){",
    " vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);float tt=t*.055;",
    " vec2 q=vec2(fbm(p*1.5+tt),fbm(p*1.5+vec2(5.2,1.3)-tt));",
    " vec2 w=vec2(fbm(p*1.5+3.*q+vec2(1.7,9.2)+tt*1.2),fbm(p*1.5+3.*q+vec2(8.3,2.8)-tt));",
    " float f=fbm(p*1.3+3.4*w+m*.35);",
    " vec3 deep=vec3(.012,.07,.048),rolex=vec3(0.,.376,.224),lite=vec3(.13,.58,.38),gold=vec3(.78,.62,.3);",
    " vec3 c=mix(deep,rolex,smoothstep(.18,.72,f));",
    " c=mix(c,lite,smoothstep(.5,.95,f*f*1.7)*.6);",
    " float g=smoothstep(.74,.96,fbm(p*3.+w*2.+tt*2.));c+=gold*g*.3;",
    " for(int i=0;i<6;i++){float k=float(i)+1.;vec2 o=vec2(sin(t*.07*k+k*7.),cos(t*.05*k+k*3.))*vec2(.85,.55);",
    "  float d=length(p-o);float rad=.05+.025*k;c+=gold*(smoothstep(rad,rad-.03,d)*.05+smoothstep(.006,0.,abs(d-rad))*.08);}",
    " c*=mix(.3,1.,smoothstep(1.35,.15,length(p*vec2(.8,1.))));",
    " c+=(h(gl_FragCoord.xy+fract(t))-.5)*.045;",
    " gl_FragColor=vec4(c,1.);}"
  ].join("\n");
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
  var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) { c.style.display = "none"; return; }
  var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { c.style.display = "none"; return; }
  gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uM = gl.getUniformLocation(pr, "m");
  var mobile = matchMedia("(max-width:860px)").matches, scale = +(c.dataset.scale || (mobile ? 0.38 : 0.5));
  function size() { var w = c.clientWidth || 2, h = c.clientHeight || 2; c.width = Math.max(2, (w * scale) | 0); c.height = Math.max(2, (h * scale) | 0); gl.viewport(0, 0, c.width, c.height); }
  size(); addEventListener("resize", size);
  var mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth - .5; ty = .5 - e.clientY / innerHeight; }, { passive: true });
  var vis = true, run = true, t0 = performance.now(), last = 0;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { threshold: 0 }).observe(c);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!run || !vis || document.hidden) return;
    if (now - last < (mobile ? 33 : 16)) return; last = now;
    mx += (tx - mx) * .04; my += (ty - my) * .04;
    gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, (now - t0) / 1000 + 20); gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (reduce) { gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, 24); gl.uniform2f(uM, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  else requestAnimationFrame(frame);
  window.GMG_GL = { stop: function () { run = false; c.style.display = "none"; } };
})();
