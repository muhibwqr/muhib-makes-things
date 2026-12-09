// resting state for the preview stage: a raymarched liquid-chrome "m"
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 res;
uniform float time;
uniform vec2 look;

float smin(float a, float b, float k) {
  float h = clamp(.5 + .5 * (b - a) / k, 0., 1.);
  return mix(b, a, h) - k * h * (1. - h);
}
float stem(vec3 p, float x) {
  p.x -= x;
  p.y -= clamp(p.y, -.62, .18);
  return length(p);
}
float arch(vec3 p, float x) {
  vec3 q = p - vec3(x, .18, 0.);
  if (q.y < 0.) return min(length(q - vec3(-.5, 0., 0.)), length(q - vec3(.5, 0., 0.)));
  return length(vec2(length(q.xy) - .5, q.z));
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float map(vec3 p) {
  p.xz *= rot(.32 * sin(time * .35) + look.x * .35);
  p.yz *= rot(.12 * sin(time * .27) - look.y * .2);
  float t = time;
  vec3 w = p + .035 * vec3(sin(p.y * 5. + t * 1.3), sin(p.x * 4. + t * 1.1), sin(p.y * 4. - t));
  float r = .165 + .02 * sin(w.x * 6. + t * 1.7);
  float d = stem(w, -1.) - r;
  d = smin(d, stem(w, 0.) - r, .1);
  d = smin(d, stem(w, 1.) - r, .1);
  d = smin(d, arch(w, -.5) - r, .1);
  d = smin(d, arch(w, .5) - r, .1);
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    float a = t * (.45 + .12 * f) + f * 2.1;
    vec3 c = vec3(1.05 * sin(a), .05 + .38 * sin(a * 1.7 + f), .22 * cos(a * 1.3));
    d = smin(d, length(p - c) - (.1 + .035 * sin(t + f * 3.)), .26);
  }
  return d;
}
vec3 normal(vec3 p) {
  vec2 e = vec2(.0015, -.0015);
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
                   e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}
// studio environment: warm floor, bright sky, a few softboxes
vec3 env(vec3 d) {
  vec3 col = mix(vec3(.36, .34, .31), vec3(.97, .96, .94), smoothstep(-.35, .35, d.y));
  col *= 1. - .72 * exp(-pow((d.y + .04) * 13., 2.));
  col += 2.2 * smoothstep(.22, .06, abs(d.x - .45)) * smoothstep(.15, .55, d.y);
  col += .9 * smoothstep(.14, .03, abs(d.x + .7)) * smoothstep(-.1, .35, d.y) * smoothstep(.9, .5, d.y);
  col += .5 * smoothstep(.1, .0, abs(d.y - .75));
  col = mix(col, col * vec3(1.05, .96, .82), smoothstep(.1, -.4, d.y));
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - .5 * res) / res.y;
  vec3 ro = vec3(0., -.03, 4.7), rd = normalize(vec3(uv * 1.05, -2.2));
  float t = 0., d;
  for (int i = 0; i < 90; i++) {
    d = map(ro + rd * t);
    if (d < .0008 || t > 8.) break;
    t += d * .9;
  }
  float shadow = exp(-pow(uv.x * 1.5, 2.) - pow((uv.y + .36) * 12., 2.)) * .07;
  if (t > 8.) { gl_FragColor = vec4(0., 0., 0., shadow); return; }
  vec3 p = ro + rd * t, n = normal(p), r = reflect(rd, n);
  float fr = pow(1. - max(dot(n, -rd), 0.), 4.);
  vec3 col = env(r) * mix(vec3(.8, .79, .77), vec3(1.05), fr);
  col += .06 * vec3(1., .9, .7) * max(n.y, 0.);
  col = pow(col / (1. + col * .35), vec3(.92));
  gl_FragColor = vec4(col, 1.);
}`;

const compile = (gl, type, src) => {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
};

export const createBlob = () => {
  const canvas = document.createElement("canvas");
  canvas.className = "blob";
  const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: true });
  if (!gl) return { canvas, fit() {}, draw() {} };

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = { res: "res", time: "time", look: "look" };
  Object.keys(u).forEach((k) => { u[k] = gl.getUniformLocation(prog, k); });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const look = [0, 0], aim = [0, 0];
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    aim[0] = ((e.clientX - r.left) / r.width) * 2 - 1;
    aim[1] = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  canvas.addEventListener("pointerleave", () => { aim[0] = aim[1] = 0; });

  return {
    canvas,
    fit(w, h, dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(now) {
      look[0] += (aim[0] - look[0]) * 0.06;
      look[1] += (aim[1] - look[1]) * 0.06;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, now / 1000);
      gl.uniform2f(u.look, look[0], look[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
};
