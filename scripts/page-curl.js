const curlVertexSource = `
  attribute vec2 point;
  uniform vec2 viewport;
  uniform vec2 pageSize;
  uniform float hinge;
  uniform float perspectiveOrigin;
  uniform float perspectiveDepth;
  uniform float side;
  uniform float angle;
  uniform float bend;
  uniform float grip;
  varying vec2 uv;
  varying float light;

  void main() {
    float nearCorner = 1.0 - smoothstep(0.0, 0.88, abs(point.y - grip));
    float bendStart = mix(0.91, 0.40, nearCorner * bend);
    float arcLength = max(point.x - bendStart, 0.0);
    float curve = 2.65 * bend * nearCorner * arcLength / (1.0 - bendStart);

    // Integrate a circular arc into the outer part of each row. Every row
    // starts at the same spine, even when their free edges curl differently.
    float reach = point.x;
    float lift = 0.0;
    if (curve > 0.001) {
      reach = min(point.x, bendStart) + arcLength * sin(curve) / curve;
      lift = arcLength * (1.0 - cos(curve)) / curve;
    }
    float x = hinge + side * (reach * cos(angle) - lift * sin(angle)) * pageSize.x;
    float z = (reach * sin(angle) + lift * cos(angle)) * pageSize.x;
    float y = (point.y - 0.5) * pageSize.y;
    float perspective = 1.0 - z / perspectiveDepth;
    uv = vec2(side > 0.0 ? point.x : 1.0 - point.x, point.y);
    light = 1.0 - 0.19 * abs(sin(angle + curve))
      + 0.21 * nearCorner * sin(curve * 1.7);
    float projectedX = x + perspectiveOrigin * (perspective - 1.0);
    gl_Position = vec4(projectedX * 2.0 / viewport.x, -y * 2.0 / viewport.y, -z / 1500.0, perspective);
  }
`;

const curlFragmentSource = `
  precision mediump float;
  uniform sampler2D frontImage;
  uniform sampler2D backImage;
  varying vec2 uv;
  varying float light;

  void main() {
    vec3 ink;
    if (gl_FrontFacing) {
      ink = texture2D(frontImage, uv).rgb;
    } else {
      ink = texture2D(backImage, vec2(1.0 - uv.x, uv.y)).rgb;
    }
    gl_FragColor = vec4(ink * clamp(light, 0.62, 1.11), 1.0);
  }
`;

function paintPrintedPage(page, width, height, scale) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const context = canvas.getContext("2d");
  context.scale(canvas.width / width, canvas.height / height);

  if (!page) {
    context.fillStyle = "#EEEEEE";
    context.fillRect(0, 0, width, height);
    return canvas;
  }

  const image = page.querySelector(".page-image");
  if (!image) {
    paintEditorial(context, page, width, height);
    return canvas;
  }
  const scaleDetail = image.classList.contains("detail-crop") ? 1.22 : 1;
  paintCoverImage(context, image, 0, 0, width, height, scaleDetail);
  if (page.classList.contains("reader-art")) {
    const previewFrame = page.querySelector(".reader-cover-preview");
    const hasFrame = previewFrame instanceof HTMLVideoElement
      ? !previewFrame.hidden && previewFrame.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
      : previewFrame?.naturalWidth;
    if (hasFrame) paintCoverImage(context, previewFrame, 0, 0, width, height);
    return canvas;
  }

  const left = page.dataset.side === "left";
  const gutter = context.createLinearGradient(left ? width : 0, 0, left ? width * .9 : width * .1, 0);
  gutter.addColorStop(0, "#110e0bd9");
  gutter.addColorStop(.12, "#160f0a66");
  gutter.addColorStop(.60, "#fff2d51c");
  gutter.addColorStop(1, "#fff2d500");
  const captionShade = context.createLinearGradient(0, height, 0, height * .43);
  captionShade.addColorStop(.035, "#0e0b08f2");
  captionShade.addColorStop(.28, "#0e0b08cd");
  captionShade.addColorStop(.60, "#0e0b0866");
  captionShade.addColorStop(1, "#0e0b0800");
  for (const shade of [captionShade, gutter]) {
    context.fillStyle = shade;
    context.fillRect(0, 0, width, height);
  }

  const caption = page.querySelector(".page-caption");
  const start = caption.offsetLeft;
  function printText(element, text, leftOffset) {
    const style = getComputedStyle(element);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    context.fillStyle = style.color;
    context.textBaseline = "middle";
    const midline = caption.offsetTop + element.offsetTop + element.offsetHeight / 2;
    context.fillText(text, leftOffset, midline);
    return { width: context.measureText(text).width, midline };
  }
  const title = caption.querySelector("h2");
  const link = caption.querySelector(".case-link");
  printText(title, title.textContent, start);
  if (link) {
    const label = printText(link, "View case study", start);
    context.fillRect(start, label.midline + 8, label.width, 1);
    printText(link, "↗", start + label.width + 11);
  }
  return canvas;
}

function paintCoverImage(context, image, left, top, width, height, detailScale = 1) {
  const [x, y] = image.style.objectPosition.split(" ").map(part => parseFloat(part) / 100);
  const sourceWidth = image.videoWidth ?? image.naturalWidth;
  const sourceHeight = image.videoHeight ?? image.naturalHeight;
  const zoom = Math.max(width / sourceWidth, height / sourceHeight);
  const imageWidth = sourceWidth * zoom;
  const imageHeight = sourceHeight * zoom;
  const leftOffset = (width - imageWidth) * x * detailScale + width * (1 - detailScale) / 2;
  const topOffset = (height - imageHeight) * y * detailScale + height * (1 - detailScale) / 2;
  context.save();
  context.beginPath();
  context.rect(left, top, width, height);
  context.clip();
  if (image.classList.contains("case-figure-backdrop")) {
    context.fillStyle = getComputedStyle(image).backgroundColor;
    context.fillRect(left, top, width, height);
  }
  context.drawImage(image, left + leftOffset, top + topOffset, imageWidth * detailScale, imageHeight * detailScale);
  context.restore();
}

function paintEditorial(context, page, width, height) {
  context.fillStyle = getComputedStyle(page).backgroundColor;
  context.fillRect(0, 0, width, height);

  const scrollTop = page.querySelector(".editorial-overview")?.scrollTop ?? 0;
  function position(element) {
    let x = 0;
    let y = -scrollTop;
    for (let box = element; box && box !== page; box = box.offsetParent) {
      x += box.offsetLeft;
      y += box.offsetTop;
    }
    return [x, y];
  }

  const placeholder = page.querySelector(".case-preview-detail");
  if (placeholder) {
    context.fillStyle = getComputedStyle(placeholder).backgroundColor;
    context.fillRect(...position(placeholder), placeholder.offsetWidth, placeholder.offsetHeight);
  }
  for (const image of page.querySelectorAll(".editorial-image, .case-figures img, .case-preview-detail img")) {
    if (image.naturalWidth) paintCoverImage(context, image, ...position(image), image.offsetWidth, image.offsetHeight);
  }
  for (const row of page.querySelectorAll(".experience-row + .experience-row")) {
    const [left, y] = position(row);
    const x = row.querySelector(".experience-year") ? left : position(row.querySelector(".experience-team"))[0];
    context.fillStyle = getComputedStyle(row, "::before").backgroundColor;
    context.fillRect(x, y, left + row.offsetWidth - x, 1);
  }
  for (const element of page.querySelectorAll(
    ".page-caption:not(.visually-hidden) > :not(dl), .case-preview-meta :is(dt, dd), .editorial-experience h3, .experience-row p, .case-figures figcaption"
  )) {
    paintEditorialText(context, element, ...position(element));
  }
}

function paintEditorialText(context, element, x, top) {
  const style = getComputedStyle(element);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  context.fillStyle = style.color;
  context.textBaseline = "middle";
  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
  let y = top + lineHeight / 2;
  const content = style.textTransform === "uppercase" ? element.textContent.toUpperCase() : element.textContent;
  let line = "";
  for (const word of content.trim().split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > element.offsetWidth + 1) {
      context.fillText(line, x, y);
      y += lineHeight;
      line = word;
    } else line = candidate;
  }
  if (line) context.fillText(line, x, y);
}

function createPageCurl(book, leaf) {
  const front = leaf.querySelector(".sheet-face--front .project-page");
  const back = leaf.querySelector(".sheet-face--back .project-page");
  if (!front || [...leaf.querySelectorAll("img")].some(image => !image.naturalWidth)) return null;

  const canvas = document.createElement("canvas");
  canvas.className = "curl-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;

  const width = leaf.offsetWidth;
  const height = leaf.offsetHeight;
  const side = leaf.dataset.side === "left" ? -1 : 1;
  const hinge = leaf.offsetLeft + (side < 0 ? width : 0) - book.clientWidth / 2;
  const perspective = parseFloat(getComputedStyle(book).perspective) || 3150;
  const fullSpread = book.clientWidth > width + 1;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  // Cap the animated desktop raster on Retina and 4K displays.
  const scale = fullSpread ? Math.min(pixelRatio, Math.sqrt(2500000 / (book.clientWidth * height))) : pixelRatio;
  leaf.after(canvas);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, curlVertexSource], [gl.FRAGMENT_SHADER, curlFragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
  gl.useProgram(program);

  // The depth buffer keeps the folded face in front where the paper overlaps.
  const columns = 36;
  const rows = 36;
  const vertices = [];
  const indices = [];
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= columns; x++) {
      vertices.push(x / columns, y / rows);
      if (x === columns || y === rows) continue;
      const a = y * (columns + 1) + x;
      indices.push(a, a + 1, a + columns + 1, a + 1, a + columns + 2, a + columns + 1);
    }
  }
  const vertexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, "point");
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  const uniform = name => gl.getUniformLocation(program, name);
  const textures = [front, back].map((page, index) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const print = paintPrintedPage(page, width, height, scale);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, print);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uniform(index ? "backImage" : "frontImage"), index);
    return texture;
  });

  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(uniform("viewport"), canvas.clientWidth, canvas.clientHeight);
  gl.uniform2f(uniform("pageSize"), width, height);
  gl.uniform1f(uniform("side"), side);
  gl.uniform1f(uniform("hinge"), hinge);
  gl.uniform1f(uniform("perspectiveOrigin"), Math.abs(book.clientWidth - width) <= 1 ? hinge : 0);
  gl.uniform1f(uniform("perspectiveDepth"), perspective);
  gl.frontFace(side === 1 ? gl.CW : gl.CCW);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  const angle = uniform("angle");
  const bend = uniform("bend");
  const grip = uniform("grip");

  canvas.addEventListener("webglcontextlost", () => {
    leaf.style.visibility = "";
    canvas.hidden = true;
  });
  leaf.style.visibility = "hidden";

  return {
    render(progress, end, corner) {
      if (gl.isContextLost()) return false;
      const extent = Math.abs(end) / 90;
      const pageBend = .82 * Math.sin(Math.PI * progress / extent);

      // Set the base rotation from the projected position of the grabbed
      // corner, including the distance lost to the curl itself.
      const curve = 2.65 * pageBend;
      const start = .91 - .51 * pageBend;
      const reach = curve > .001 ? start + (1 - start) * Math.sin(curve) / curve : 1;
      const lift = curve > .001 ? (1 - start) * (1 - Math.cos(curve)) / curve : 0;
      const target = 1 - progress;
      const projection = target * width / perspective;
      const radius = Math.hypot(reach, lift);
      const cosine = target / (radius * Math.hypot(1, projection));
      const rotation = Math.acos(Math.max(-1, Math.min(1, cosine))) +
        Math.atan(projection) - Math.atan2(lift, reach);
      gl.uniform1f(angle, Math.max(0, Math.min(Math.abs(end) * Math.PI / 180, rotation)));
      gl.uniform1f(bend, pageBend);
      gl.uniform1f(grip, corner);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      return true;
    },
    destroy() {
      leaf.style.visibility = "";
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    }
  };
}
