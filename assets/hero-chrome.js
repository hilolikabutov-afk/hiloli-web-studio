(() => {
  const canvas = document.querySelector('.hero-chrome');
  if (!canvas || !window.ResizeObserver || !window.IntersectionObserver) return;
  const hero = canvas.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let gl;
  try {
    gl = canvas.getContext('webgl', {alpha: true, antialias: true});
  } catch {
    return;
  }
  if (!gl) return;

  const vertexSource = `
    attribute vec3 position, normal;
    uniform vec3 angle;
    uniform vec2 scale;
    uniform float lift;
    varying vec3 surface, facing;

    vec3 rotate(vec3 point) {
      vec3 c = cos(angle), s = sin(angle);
      point.yz = mat2(c.x, s.x, -s.x, c.x) * point.yz;
      point.xz = mat2(c.y, s.y, -s.y, c.y) * point.xz;
      point.xy = mat2(c.z, s.z, -s.z, c.z) * point.xy;
      return point;
    }

    void main() {
      surface = rotate(position) + vec3(0.0, lift, 0.0);
      facing = rotate(normal);
      float depth = 7.8 - surface.z;
      gl_Position = vec4(surface.xy * scale, depth * 1.02 - 0.4, depth);
    }
  `;
  const fragmentSource = `
    precision mediump float;
    varying vec3 surface, facing;

    float strip(vec3 ray, vec3 direction, float focus) {
      return pow(max(0.0, dot(ray, normalize(direction))), focus);
    }

    void main() {
      vec3 eye = normalize(vec3(0.0, 0.0, 7.8) - surface);
      vec3 n = normalize(facing);
      vec3 ray = reflect(-eye, n);
      float rim = pow(1.0 - clamp(dot(n, eye), 0.0, 1.0), 3.0);
      float softbox = ray.y - 0.32 - ray.x * 0.29;
      vec3 color = vec3(0.013, 0.012, 0.029) + vec3(0.17, 0.13, 0.34) * rim;
      color += vec3(0.52, 0.50, 0.76) * pow(max(0.0, ray.y), 2.5);
      color += vec3(0.62, 0.27, 1.0) * strip(ray, vec3(-0.9, 0.15, 0.8), 8.0);
      color += vec3(0.18, 0.30, 1.0) * strip(ray, vec3(0.9, -0.28, 0.55), 8.0);
      color += vec3(0.43, 0.35, 0.7) * strip(ray, vec3(0.1, -1.0, 0.67), 7.0);
      color += vec3(1.45, 1.38, 1.68) * strip(ray, vec3(-0.52, 0.72, 0.72), 35.0);
      color += vec3(1.28, 1.34, 1.53) * strip(ray, vec3(0.45, 0.3, 1.0), 52.0);
      color += vec3(0.58, 0.57, 0.70) * exp(-92.0 * softbox * softbox) * smoothstep(0.0, 0.55, ray.z);
      gl_FragColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(0.78)), 1.0);
    }
  `;

  function shader(type, source) {
    const result = gl.createShader(type);
    gl.shaderSource(result, source);
    gl.compileShader(result);
    return result;
  }

  const vertex = shader(gl.VERTEX_SHADER, vertexSource);
  const fragment = shader(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const segments = 176;
  const sides = 28;
  const turn = 2 * Math.PI;
  const vertices = [];
  const indices = [];
  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
  const unit = v => {
    const length = Math.hypot(...v);
    return v.map(value => value / length);
  };

  // Sweep an elliptical profile around a trefoil knot to give the ribbon thickness.
  function spine(t) {
    const radius = 1.43 + 0.55 * Math.cos(3 * t);
    return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), 0.62 * Math.sin(3 * t)];
  }

  for (let i = 0; i < segments; i++) {
    const t = i * turn / segments;
    const point = spine(t);
    const next = spine(t + 0.001);
    const previous = spine(t - 0.001);
    const tangent = unit(next.map((value, axis) => value - previous[axis]));
    const lateral = unit(cross(tangent, [Math.cos(2 * t), Math.sin(2 * t), 0]));
    const outward = cross(lateral, tangent);
    const twist = t + 0.48 * Math.sin(3 * t);
    const wide = outward.map((value, axis) => value * Math.cos(twist) + lateral[axis] * Math.sin(twist));
    const narrow = cross(wide, tangent);
    const width = 0.53 + 0.08 * Math.sin(3 * t + 0.6);
    const thickness = 0.17;

    for (let j = 0; j < sides; j++) {
      const phase = j * turn / sides;
      const c = Math.cos(phase);
      const s = Math.sin(phase);
      vertices.push(
        ...point.map((value, axis) => value + wide[axis] * width * c + narrow[axis] * thickness * s),
        ...unit(wide.map((value, axis) => value * c / width + narrow[axis] * s / thickness))
      );
      const a = i * sides + j;
      const b = i * sides + (j + 1) % sides;
      const nextRing = ((i + 1) % segments) * sides;
      indices.push(a, nextRing + j, b, b, nextRing + j, nextRing + (j + 1) % sides);
    }
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  ['position', 'normal'].forEach((name, index) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, index * 12);
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const angle = gl.getUniformLocation(program, 'angle');
  const lift = gl.getUniformLocation(program, 'lift');
  const scale = gl.getUniformLocation(program, 'scale');

  let visible = true;
  let frame = 0;
  let last = 0;
  let time = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function paint() {
    const aspect = canvas.width / canvas.height;
    const zoom = 2.8 * Math.min(1, aspect);
    gl.uniform2f(scale, zoom / aspect, zoom);
    gl.uniform3f(angle, 0.4 + Math.sin(time * 0.6) * 0.17 + y * 0.32,
      -0.32 + Math.sin(time * 0.48) * 0.34 + x * 0.46, -0.45 + Math.sin(time * 0.35) * 0.12);
    gl.uniform1f(lift, Math.sin(time * 0.85) * 0.16);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  }

  function draw(now) {
    const delta = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time += delta;
    const blend = 1 - Math.exp(-delta * 7);
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    paint();
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!visible || document.hidden || gl.isContextLost()) return;
    if (reduced.matches) {
      time = x = y = targetX = targetY = 0;
      paint();
    } else {
      frame = requestAnimationFrame(draw);
    }
  }

  function resize() {
    const {clientWidth: width, clientHeight: height} = canvas;
    if (!width || !height || gl.isContextLost()) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.75, 1500 / width, 1050 / height);
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    paint();
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    const rect = hero.getBoundingClientRect();
    targetX = (event.clientX - rect.left) / rect.width * 2 - 1;
    targetY = (event.clientY - rect.top) / rect.height * 2 - 1;
  }, {passive: true});
  hero.addEventListener('pointerleave', () => { targetX = targetY = 0; });
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  view.observe(hero);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    hero.classList.remove('chrome-ready');
  });

  resize();
  hero.classList.add('chrome-ready');
  sync();
})();
