// A single periodic mesh keeps its topology while the three silhouettes blend.
const vertex = `
attribute vec2 aUV;
uniform vec3 uShape;
uniform float uTime;
uniform vec2 uTurn;
varying vec3 vNormal;
varying vec3 vPoint;
varying vec2 vUV;

mat2 turn(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}

vec3 surface(vec2 uv) {
  float u = uv.x, v = uv.y, t = uTime;
  vec3 radial = vec3(cos(u), sin(u), 0.0);
  vec3 z = vec3(0., 0., 1.);
  vec3 p = vec3(0.);
  if (uShape.y > 0.) {
    // Soft triangular section with a travelling twist.
    float a = 3.*u - t*.64;
    float thickness = .31 + .045*cos(a+.3) + .03*cos(3.*v - 4.*u + t*.6);
    vec2 tube = thickness * vec2(cos(v),sin(v));
    tube += .069 * vec2(cos(a-v), sin(a-v));
    p += uShape.y * (radial * (.565 + .057*sin(a) + tube.x)
         + z * (.215*sin(2.*u + t*.55) + tube.y));
  }
  if (uShape.x > 0.) {
    // A trefoil, swept along its own tangent rather than the world axes.
    vec3 spine = vec3(sin(u)+2.*sin(2.*u), cos(u)-2.*cos(2.*u), -sin(3.*u));
    vec3 tangent = normalize(vec3(cos(u)+4.*cos(2.*u), -sin(u)+4.*sin(2.*u), -3.*cos(3.*u)));
    vec3 n = normalize(cross(tangent, z));
    vec3 tube = cos(v)*n + sin(v)*cross(n, tangent);
    p += uShape.x * (.226*spine + (.169 + .021*sin(3.*u+t))*tube);
  }
  if (uShape.z > 0.) {
    float wave = sin(5.*u + 2.*v + t) * .09 + cos(3.*u - 3.*v + .7*t)*.06;
    p += uShape.z * (radial * (.406 + (.406 + wave)*cos(v))
         + z * ((.56 + wave)*sin(v) + .105*cos(5.*u+t)));
  }
  p.yz = turn(.38 + uTurn.y + .14*sin(t*.43)) * p.yz;
  p.xz = turn(-.32 + uTurn.x + .18*sin(t*.33)) * p.xz;
  p.xy = turn(-.32 + .13*sin(t*.35) + t*.115) * p.xy;
  return p;
}
void main() {
  vec3 position = surface(aUV);
  vec3 du = surface(aUV+vec2(.001,0.))-position;
  vec3 dv = surface(aUV+vec2(0.,.001))-position;
  vNormal = normalize(cross(du,dv));
  vPoint = position;
  vUV = aUV;
  gl_Position = vec4(position.xy * dot(uShape,vec3(1.02,.9,.94)), -position.z*.75, 1.);
}`;

const fragment = `
precision highp float;
varying vec3 vNormal;
varying vec3 vPoint;
varying vec2 vUV;
uniform float uTime;

float band(float x, float sharpness) {
  return exp2(-x*x*sharpness);
}
void main() {
  vec3 n = normalize(vNormal);
  if (n.z < 0.) n = -n;
  vec3 r = reflect(vec3(0.,0.,-1.), n);
  vec3 p = vPoint;
  float t = uTime*.32;
  float rim = 1. - n.z;
  // Bent studio lights. A different falloff for each channel gives the glass
  // a narrow iridescent edge rather than a uniform rainbow gradient.
  float f = r.y*.71 + r.x*.38 + r.z*.29 + .22*sin(4.*p.y+2.*p.x+t);
  float g = .7*r.x - .34*r.y + .44*r.z + .3*cos(3.*p.x+p.z-t);
  float h = .45*r.x + .77*r.z - .24*r.y + .17*sin(5.*p.z+t);
  vec3 blue = vec3(.12,.28,1.);
  vec3 violet = vec3(.75,.39,1.);
  vec3 ice = vec3(.43,.75,1.);
  vec3 blush = vec3(1.38,.68,.55);
  vec3 color = vec3(.13,.13,.53);
  color += mix(blue,violet,smoothstep(-.5,.7,p.y-p.x)) * (.12 + .66*band(f-.05,7.));
  color += mix(violet,ice,smoothstep(-.7,.55,p.x+.5*p.y)) * band(f+.24,34.);
  color += vec3(.31,.42,1.)*band(g-.3,27.);
  color *= .34 + .66*smoothstep(-.4,.25,p.z);
  color *= .46 + .54*smoothstep(.0,.42,abs(h+.23));
  color += mix(ice,blush,smoothstep(-.45,.24,p.x-p.y*.65)) * (band(h+.28,39.)*.84+band(h+.32,420.)*.41);
  color += mix(violet,ice,rim) * band(g+.42,110.)*.64;
  color += mix(vec3(1.1,.91,1.),ice,smoothstep(-.38,.42,p.x+p.y)) * (band(f+.27,670.)*.84 + band(g-.44,1250.)*.85);
  color += vec3(.88,.9,1.) * band(g+.58,3000.)*.62;
  color += mix(violet,ice,.65) * pow(rim,3.) * 1.32;
  // Fine continuous filaments, following the tube around the seam.
  float thread = cos((vUV.y*7.-vUV.x*5. + .42*sin(3.*vUV.x+t))*11.);
  color += mix(vec3(.09,.09,.33),vec3(.38,.23,.38),smoothstep(-.66,.67,p.y+p.x*.5));
  color = 1.09 * color / (1. + color*.48);
  color = pow(color,vec3(1.15)) + .052 * smoothstep(.53,1.,thread)*smoothstep(.15,.55,n.z);
  color += .026 * (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
  gl_FragColor = vec4(color,1.);
}`;

export function createSculpture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  };
  compile(gl.VERTEX_SHADER, vertex);
  compile(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const rows = 224;
  const cols = 112;
  const uv = new Float32Array((rows + 1) * (cols + 1) * 2);
  const indices = new Uint16Array(rows * cols * 6);
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const a = i * (cols + 1) + j;
      const b = a + cols + 1;
      uv[2 * a] = (i * 2 * Math.PI) / rows;
      uv[2 * a + 1] = (j * 2 * Math.PI) / cols;
      if (i < rows && j < cols) indices.set([a, b, a + 1, b, b + 1, a + 1], (i * cols + j) * 6);
    }
  }
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(program, 'aUV');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  const elements = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const time = gl.getUniformLocation(program, 'uTime');
  const turn = gl.getUniformLocation(program, 'uTurn');
  const shape = gl.getUniformLocation(program, 'uShape');

  return {
    draw(seconds: number, x: number, y: number, weights: number[]) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(time, seconds);
      gl.uniform2f(turn, x, y);
      gl.uniform3fv(shape, weights);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(elements);
      gl.deleteProgram(program);
    },
  };
}
