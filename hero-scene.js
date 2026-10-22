(() => {
  const canvas = document.querySelector("[data-hero-scene]");
  const hero = canvas?.closest(".hero-immersive");
  if (!canvas || !hero) return;

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    depth: true,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  });
  if (!gl) return;

  const vertexSource = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec2 aUV;
    uniform mat4 uProjection;
    uniform vec2 uRotation;
    uniform vec3 uOffset;
    uniform float uScale;
    uniform float uLayer;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUV;

    vec3 rotateX(vec3 v, float a) {
      float c = cos(a), s = sin(a);
      return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
    }
    vec3 rotateY(vec3 v, float a) {
      float c = cos(a), s = sin(a);
      return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
    }
    void main() {
      vec3 p = aPosition;
      vec3 n = aNormal;
      p = rotateX(p, uRotation.x);
      p = rotateY(p, uRotation.y);
      n = rotateX(n, uRotation.x);
      n = rotateY(n, uRotation.y);
      p *= uScale;
      p += uOffset;
      vNormal = normalize(n);
      vPosition = p;
      vUV = aUV;
      gl_Position = uProjection * vec4(p.x, p.y, p.z - 5.8, 1.0);
    }
  `;

  const fragmentSource = `
    precision highp float;
    uniform float uLayer;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec2 vUV;

    void main() {
      vec3 n = normalize(vNormal);
      vec3 view = normalize(vec3(-vPosition.xy * 0.12, 1.0));
      vec3 lightA = normalize(vec3(-0.42, 0.68, 1.0));
      vec3 lightB = normalize(vec3(0.84, -0.26, 0.7));
      float lit = max(dot(n, lightA), 0.0);
      float coolLit = max(dot(n, lightB), 0.0);
      float fresnel = pow(1.0 - max(dot(n, view), 0.0), 2.4);
      float specA = pow(max(dot(reflect(-lightA, n), view), 0.0), 44.0);
      float specB = pow(max(dot(reflect(-lightB, n), view), 0.0), 24.0);
      float stripe = pow(max(cos(vUV.y - 0.92), 0.0), 28.0);
      float shift = 0.5 + 0.5 * sin(vUV.x * 6.28318 + 0.55);

      vec3 cyan = mix(vec3(0.025, 0.16, 0.22), vec3(0.18, 0.57, 0.64), shift);
      vec3 violet = mix(vec3(0.055, 0.06, 0.14), vec3(0.30, 0.30, 0.48), shift);
      vec3 body = mix(cyan, violet, uLayer);
      vec3 color = body * (0.43 + 0.78 * lit + 0.20 * coolLit);
      color += vec3(0.40, 0.93, 1.0) * fresnel * (uLayer > 0.5 ? 0.46 : 0.82);
      color += vec3(0.80, 0.98, 1.0) * specA * 1.7;
      color += vec3(0.56, 0.53, 0.92) * specB * 0.88;
      color += vec3(0.32, 0.72, 0.76) * stripe * (0.28 + 0.4 * lit);
      color = 1.0 - exp(-color * 1.32);
      gl_FragColor = vec4(color, 0.99);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn("Hero scene shader unavailable:", gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return;

  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Hero scene unavailable:", gl.getProgramInfoLog(program));
    return;
  }

  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const groups = [];

  function appendTube(pointAt, segments, radius, closed, layer) {
    const sides = 18;
    const firstVertex = positions.length / 3;
    const firstIndex = indices.length;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const center = pointAt(t);
      const before = pointAt(t - 0.001);
      const after = pointAt(t + 0.001);
      const tangent = after.map((value, axis) => value - before[axis]);
      const tangentLength = Math.hypot(...tangent);
      const unitTangent = tangent.map((value) => value / tangentLength);
      const sideLength = Math.hypot(unitTangent[0], unitTangent[1]);
      const side = [unitTangent[1] / sideLength, -unitTangent[0] / sideLength, 0];
      const binormal = [
        unitTangent[1] * side[2] - unitTangent[2] * side[1],
        unitTangent[2] * side[0] - unitTangent[0] * side[2],
        unitTangent[0] * side[1] - unitTangent[1] * side[0],
      ];
      const endShape = closed ? 1 : Math.min(1, Math.sqrt(Math.min(t, 1 - t) * 22));

      for (let j = 0; j <= sides; j++) {
        const angle = (j / sides) * Math.PI * 2;
        const normal = [0, 1, 2].map((axis) =>
          Math.cos(angle) * side[axis] + Math.sin(angle) * binormal[axis]
        );
        positions.push(...center.map((value, axis) => value + radius * endShape * normal[axis]));
        normals.push(...normal);
        uvs.push(t, angle);
      }
    }

    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < sides; j++) {
        const a = firstVertex + i * (sides + 1) + j;
        const b = a + sides + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    groups.push({ start: firstIndex, count: indices.length - firstIndex, layer });
  }

  // A dimensional QC monogram: the Q has a loop and a short tail; the C stays open.
  appendTube((t) => {
    const angle = t * Math.PI * 2;
    return [
      -0.92 + 0.69 * Math.cos(angle),
      0.02 + 0.78 * Math.sin(angle),
      0.13 * Math.sin(angle * 2),
    ];
  }, 180, 0.18, true, 0);

  appendTube((t) => [
    -0.61 + 0.68 * t,
    -0.36 - 0.73 * t,
    0.24 + 0.05 * Math.sin(Math.PI * t),
  ], 64, 0.15, false, 0);

  appendTube((t) => {
    const angle = Math.PI / 3 + t * Math.PI * 4 / 3;
    return [
      0.93 + 0.70 * Math.cos(angle),
      0.01 + 0.79 * Math.sin(angle),
      -0.08 + 0.15 * Math.sin(angle * 1.5),
    ];
  }, 150, 0.19, false, 1);

  function bindAttribute(name, data, size) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  }

  gl.useProgram(program);
  bindAttribute("aPosition", positions, 3);
  bindAttribute("aNormal", normals, 3);
  bindAttribute("aUV", uvs, 2);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  const uniforms = {
    projection: gl.getUniformLocation(program, "uProjection"),
    rotation: gl.getUniformLocation(program, "uRotation"),
    offset: gl.getUniformLocation(program, "uOffset"),
    scale: gl.getUniformLocation(program, "uScale"),
    layer: gl.getUniformLocation(program, "uLayer"),
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pointerX = 0;
  let pointerY = 0;
  let easedX = 0;
  let easedY = 0;
  let visible = true;
  let frame = 0;
  let start = performance.now();

  function resize() {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 680 ? 1.25 : 1.5);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    const aspect = rect.width / rect.height;
    const f = 1 / Math.tan((44 * Math.PI) / 360);
    const near = 0.1;
    const far = 100;
    gl.uniformMatrix4fv(uniforms.projection, false, new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) / (near - far), -1,
      0, 0, (2 * far * near) / (near - far), 0,
    ]));
  }

  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    resize();
    const time = reducedMotion ? 0 : (now - start) / 1000;
    easedX += (pointerX - easedX) * 0.045;
    easedY += (pointerY - easedY) * 0.045;
    const mobile = window.innerWidth < 680;
    const scale = mobile ? 0.59 : window.innerWidth < 1100 ? 1.22 : 1.64;
    const offset = mobile ? [0.02, 1.27, 0] : [1.12, 0.01, 0];

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uniforms.offset, ...offset);
    gl.uniform1f(uniforms.scale, scale);
    gl.uniform2f(
      uniforms.rotation,
      -0.10 + easedY * 0.11 + Math.sin(time * 0.18) * 0.045,
      -0.07 + easedX * 0.16 + Math.sin(time * 0.22) * 0.075
    );
    for (const group of groups) {
      gl.uniform1f(uniforms.layer, group.layer);
      gl.drawElements(gl.TRIANGLES, group.count, gl.UNSIGNED_SHORT, group.start * 2);
    }
    if (!canvas.classList.contains("is-ready")) {
      canvas.classList.add("is-ready");
      hero.classList.add("has-scene");
    }
    if (!reducedMotion) frame = requestAnimationFrame(draw);
  }

  if (!reducedMotion) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      pointerX = 0;
      pointerY = 0;
    });
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }, { threshold: 0.01 }).observe(hero);
  }
  window.addEventListener("resize", () => {
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !frame) frame = requestAnimationFrame(draw);
  });
  frame = requestAnimationFrame(draw);
})();
