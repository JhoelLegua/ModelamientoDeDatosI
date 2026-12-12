window.STUDY_LABS = (function () {
  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function themeColors() {
    const dark = isDark();
    return {
      bg: dark ? "#0f172a" : "#ffffff",
      grid: dark ? "#1e293b" : "#e2e8f0",
      axis: dark ? "#64748b" : "#475569",
      text: dark ? "#e2e8f0" : "#0f172a",
      muted: dark ? "#94a3b8" : "#64748b",
      blue: dark ? "#60a5fa" : "#1d4ed8",
      orange: dark ? "#fb923c" : "#ea580c",
      teal: dark ? "#2dd4bf" : "#0f766e",
      rose: dark ? "#fb7185" : "#e11d48",
      amber: dark ? "#fbbf24" : "#d97706"
    };
  }

  // Deterministic pseudo-random helper
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Solve linear system Ax = b via Gaussian elimination with partial pivoting
  function solveLinear(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col++) {
      let maxRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
      }
      [M[col], M[maxRow]] = [M[maxRow], M[col]];
      const pivot = M[col][col] || 1e-10;
      for (let r = col + 1; r < n; r++) {
        const factor = M[r][col] / pivot;
        for (let k = col; k <= n; k++) M[r][k] -= factor * M[col][k];
      }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let sum = M[i][n];
      for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j];
      x[i] = sum / (M[i][i] || 1e-10);
    }
    return x;
  }

  function fitPoly(xs, ys, deg) {
    const m = deg + 1;
    const XtX = Array.from({ length: m }, () => new Array(m).fill(0));
    const Xty = new Array(m).fill(0);
    for (let idx = 0; idx < xs.length; idx++) {
      const u = (xs[idx] - 5) / 5; // normalize to [-1, 1] for stability
      const powers = [1];
      for (let p = 1; p < m; p++) powers.push(powers[p - 1] * u);
      for (let i = 0; i < m; i++) {
        Xty[i] += powers[i] * ys[idx];
        for (let j = 0; j < m; j++) XtX[i][j] += powers[i] * powers[j];
      }
    }
    // Tiny ridge jitter for numerical stability at degree 9
    for (let i = 0; i < m; i++) XtX[i][i] += 1e-8;
    const w = solveLinear(XtX, Xty);
    return function (x) {
      const u = (x - 5) / 5;
      let val = 0, p = 1;
      for (let i = 0; i < m; i++) {
        val += w[i] * p;
        p *= u;
      }
      return val;
    };
  }

  // =========================================================
  // LAB 1: REGRESIÓN, RESIDUOS Y SOBREAJUSTE POLINÓMICO
  // =========================================================
  function renderLabPoly(container) {
    const rand = mulberry32(42);
    const trueFn = (x) => 25 + 6.5 * x + 16 * Math.sin(0.75 * x);
    const trainPts = [], valPts = [];
    for (let i = 0; i < 16; i++) {
      const xt = 0.5 + (i / 15) * 9.0;
      const noiseT = (rand() + rand() + rand() - 1.5) * 14;
      trainPts.push({ x: xt, y: trueFn(xt) + noiseT });
      const xv = 0.8 + (i / 15) * 8.6;
      const noiseV = (rand() + rand() + rand() - 1.5) * 14;
      valPts.push({ x: xv, y: trueFn(xv) + noiseV });
    }

    container.innerHTML = `
      <div class="lab-card">
        <h2>Lab 1 · Regresión, Residuos y Sobreajuste (Sesiones 1, 2 y 4)</h2>
        <p class="lead" style="margin-bottom:14px;">Sube el <strong>grado del polinomio</strong> y mira cómo la curva empieza a perseguir cada punto azul (entrenamiento) mientras empeora en los puntos naranjas (datos nuevos).</p>
        <div class="lab-grid">
          <div class="lab-controls">
            <div class="control-group">
              <label><span>Grado del polinomio</span><strong id="poly-deg-val">1</strong></label>
              <input type="range" id="poly-deg" min="1" max="9" step="1" value="1" />
              <div class="control-help">Grado 1 = línea recta. Grado 3 = curva suave. Grado 8–9 = memoriza el ruido.</div>
            </div>
            <div class="control-group">
              <label style="justify-content:flex-start; gap:8px; cursor:pointer;">
                <input type="checkbox" id="poly-res" checked /> Mostrar residuos (líneas de error en entrenamiento)
              </label>
            </div>
            <div class="control-group">
              <label style="justify-content:flex-start; gap:8px; cursor:pointer;">
                <input type="checkbox" id="poly-true" /> Mostrar relación verdadera oculta
              </label>
            </div>
            <div class="kpi-strip">
              <div class="kpi-mini"><strong id="poly-mae-tr">-</strong><span>MAE Entrenamiento</span></div>
              <div class="kpi-mini"><strong id="poly-mae-va">-</strong><span>MAE Validación</span></div>
            </div>
            <div class="lab-insight" id="poly-insight"></div>
          </div>
          <div class="lab-canvas-wrap">
            <canvas id="poly-canvas" width="640" height="390"></canvas>
          </div>
        </div>
      </div>
    `;

    const degInput = container.querySelector("#poly-deg");
    const resCheck = container.querySelector("#poly-res");
    const trueCheck = container.querySelector("#poly-true");
    const canvas = container.querySelector("#poly-canvas");
    const ctx = canvas.getContext("2d");

    function draw() {
      const deg = Number(degInput.value);
      container.querySelector("#poly-deg-val").textContent = deg;
      const predFn = fitPoly(trainPts.map(p => p.x), trainPts.map(p => p.y), deg);

      const maeTr = trainPts.reduce((s, p) => s + Math.abs(p.y - predFn(p.x)), 0) / trainPts.length;
      const maeVa = valPts.reduce((s, p) => s + Math.abs(p.y - predFn(p.x)), 0) / valPts.length;
      container.querySelector("#poly-mae-tr").textContent = maeTr.toFixed(1);
      container.querySelector("#poly-mae-va").textContent = maeVa.toFixed(1);

      let msg = "";
      if (deg === 1) msg = "<strong>Subajuste leve:</strong> una recta simple no logra doblarse para seguir la curva real, por eso los residuos tienen patrón.";
      else if (deg <= 4) msg = "<strong>Punto equilibrado:</strong> la curva sigue la tendencia real sin memorizar el ruido. La brecha entre entrenamiento y validación es pequeña.";
      else msg = "<strong>Sobreajuste claro:</strong> el MAE de entrenamiento cae casi a cero, pero la curva hace ondas bruscas y el MAE en datos nuevos (naranjas) se dispara.";
      container.querySelector("#poly-insight").innerHTML = msg;

      const C = themeColors();
      const W = canvas.width, H = canvas.height;
      const pad = { l: 48, r: 20, t: 24, b: 36 };
      const mapX = (x) => pad.l + (x / 10) * (W - pad.l - pad.r);
      const mapY = (y) => H - pad.b - ((y - 0) / 115) * (H - pad.t - pad.b);

      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (let g = 0; g <= 100; g += 20) {
        const y = mapY(g);
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
        ctx.fillStyle = C.muted; ctx.font = "11px Segoe UI"; ctx.textAlign = "right";
        ctx.fillText(g, pad.l - 8, y + 4);
      }

      // True curve
      if (trueCheck.checked) {
        ctx.strokeStyle = C.teal;
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const x = (i / 120) * 10;
          const px = mapX(x), py = mapY(trueFn(x));
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Fitted curve
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const x = 0.2 + (i / 180) * 9.5;
        const y = Math.max(-10, Math.min(130, predFn(x)));
        const px = mapX(x), py = mapY(y);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Residual lines
      if (resCheck.checked) {
        ctx.strokeStyle = C.rose;
        ctx.lineWidth = 1.2;
        trainPts.forEach(p => {
          ctx.beginPath();
          ctx.moveTo(mapX(p.x), mapY(p.y));
          ctx.lineTo(mapX(p.x), mapY(predFn(p.x)));
          ctx.stroke();
        });
      }

      // Points
      trainPts.forEach(p => {
        ctx.fillStyle = C.blue;
        ctx.beginPath(); ctx.arc(mapX(p.x), mapY(p.y), 5, 0, Math.PI * 2); ctx.fill();
      });
      valPts.forEach(p => {
        ctx.fillStyle = C.orange;
        ctx.beginPath(); ctx.arc(mapX(p.x), mapY(p.y), 5, 0, Math.PI * 2); ctx.fill();
      });

      // Legend
      ctx.font = "12px Segoe UI"; ctx.textAlign = "left";
      ctx.fillStyle = C.blue; ctx.fillText("● Entrenamiento (train)", pad.l + 8, 16);
      ctx.fillStyle = C.orange; ctx.fillText("● Datos nuevos (validación)", pad.l + 170, 16);
      ctx.fillStyle = C.rose; ctx.fillText("— Residuos", pad.l + 365, 16);
    }

    degInput.addEventListener("input", draw);
    resCheck.addEventListener("change", draw);
    trueCheck.addEventListener("change", draw);
    draw();
    return draw;
  }

  // =========================================================
  // LAB 2: REGULARIZACIÓN RIDGE (L2) VS. LASSO (L1)
  // =========================================================
  function renderLabReg(container) {
    const vars = [
      { name: "Ingreso (real)", trueW: 8.5, ols: 9.2, real: true },
      { name: "Compras previas (real)", trueW: 5.5, ols: 6.1, real: true },
      { name: "Edad (real)", trueW: -4.0, ols: -4.6, real: true },
      { name: "Ruido 1 (inútil)", trueW: 0, ols: 2.8, real: false },
      { name: "Ruido 2 (inútil)", trueW: 0, ols: -2.2, real: false },
      { name: "Ruido 3 (inútil)", trueW: 0, ols: 1.7, real: false }
    ];

    container.innerHTML = `
      <div class="lab-card">
        <h2>Lab 2 · Ridge (L2) vs. Lasso (L1) al mover Alpha (Sesión 4)</h2>
        <p class="lead" style="margin-bottom:14px;">Sube <strong>alpha</strong> (la fuerza del freno) y mira la diferencia: <strong>Ridge</strong> achica todos los pesos sin anular ninguno, mientras <strong>Lasso</strong> apaga las variables de ruido llevándolas a <strong>0.00 exacto</strong>.</p>
        <div class="lab-grid">
          <div class="lab-controls">
            <div class="control-group">
              <label><span>Fuerza del freno (alpha)</span><strong id="reg-alpha-val">0.00</strong></label>
              <input type="range" id="reg-alpha" min="0" max="100" step="1" value="0" />
              <div class="control-help">0 = Regresión normal (sin freno). Valores medios = óptimo. Valores muy altos = aplasta incluso las variables útiles.</div>
            </div>
            <div class="kpi-strip">
              <div class="kpi-mini"><strong id="reg-err-r">-</strong><span>Error Val. Ridge</span></div>
              <div class="kpi-mini"><strong id="reg-err-l">-</strong><span>Error Val. Lasso</span></div>
              <div class="kpi-mini"><strong id="reg-alive-l">-</strong><span>Variables vivas Lasso</span></div>
            </div>
            <div class="lab-insight" id="reg-insight"></div>
          </div>
          <div class="lab-canvas-wrap">
            <canvas id="reg-canvas" width="640" height="390"></canvas>
          </div>
        </div>
      </div>
    `;

    const slider = container.querySelector("#reg-alpha");
    const canvas = container.querySelector("#reg-canvas");
    const ctx = canvas.getContext("2d");

    function computeWeights(alpha) {
      const ridgeW = vars.map(v => v.ols / (1 + alpha * 0.22));
      const thresh = Math.sqrt(alpha) * 1.15;
      const lassoW = vars.map(v => {
        const s = Math.sign(v.ols);
        return s * Math.max(0, Math.abs(v.ols) - thresh);
      });
      const errR = Math.sqrt(vars.reduce((s, v, i) => s + (ridgeW[i] - v.trueW) ** 2, 0)) + 2.5;
      const errL = Math.sqrt(vars.reduce((s, v, i) => s + (lassoW[i] - v.trueW) ** 2, 0)) + 2.5;
      return { ridgeW, lassoW, errR, errL };
    }

    function draw() {
      const raw = Number(slider.value);
      const alpha = raw === 0 ? 0 : Math.pow(10, -1 + (raw / 100) * 2.8);
      container.querySelector("#reg-alpha-val").textContent = alpha < 10 ? alpha.toFixed(2) : alpha.toFixed(0);

      const { ridgeW, lassoW, errR, errL } = computeWeights(alpha);
      const aliveL = lassoW.filter(w => Math.abs(w) > 0.001).length;
      container.querySelector("#reg-err-r").textContent = errR.toFixed(2);
      container.querySelector("#reg-err-l").textContent = errL.toFixed(2);
      container.querySelector("#reg-alive-l").textContent = `${aliveL} / 6`;

      let msg = "";
      if (alpha === 0) msg = "<strong>Sin regularización (OLS):</strong> las 3 variables de ruido tienen pesos altos porque memorizaron el azar del entrenamiento.";
      else if (aliveL === 3) msg = "<strong>Zona ideal de Lasso:</strong> las 3 variables de ruido ya están en <strong>0.00 exacto</strong> y solo sobrevivieron las 3 variables reales.";
      else if (aliveL < 3) msg = "<strong>Subajuste por exceso de freno:</strong> alpha es tan grande que empezó a apagar variables reales y el error vuelve a subir.";
      else msg = "<strong>Freno moderado:</strong> los coeficientes empiezan a encogerse y el error en validación mejora frente a la regresión sin freno.";
      container.querySelector("#reg-insight").innerHTML = msg;

      const C = themeColors();
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      const leftM = 155, rightM = 28, topM = 36, rowH = 54;
      const zeroX = leftM + (W - leftM - rightM) * 0.36;
      const scale = (W - leftM - rightM) * 0.062;

      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(zeroX, topM - 10); ctx.lineTo(zeroX, H - 18); ctx.stroke();

      ctx.font = "12px Segoe UI"; ctx.textAlign = "left";
      ctx.fillStyle = C.blue; ctx.fillText("■ Ridge (L2)", leftM, 18);
      ctx.fillStyle = C.teal; ctx.fillText("■ Lasso (L1)", leftM + 110, 18);
      ctx.fillStyle = C.muted; ctx.fillText("Barras de ruido desaparecen solo en Lasso", leftM + 225, 18);

      vars.forEach((v, i) => {
        const y = topM + i * rowH;
        ctx.fillStyle = v.real ? C.text : C.muted;
        ctx.font = v.real ? "bold 12px Segoe UI" : "12px Segoe UI";
        ctx.textAlign = "right";
        ctx.fillText(v.name, leftM - 10, y + 24);

        // Ridge bar
        const rw = ridgeW[i] * scale;
        ctx.fillStyle = C.blue;
        ctx.fillRect(Math.min(zeroX, zeroX + rw), y + 4, Math.abs(rw), 15);
        ctx.font = "11px Consolas"; ctx.textAlign = "left";
        ctx.fillText(ridgeW[i].toFixed(2), zeroX + (rw >= 0 ? rw + 5 : rw - 38), y + 16);

        // Lasso bar
        const lw = lassoW[i] * scale;
        ctx.fillStyle = C.teal;
        ctx.fillRect(Math.min(zeroX, zeroX + lw), y + 22, Math.abs(lw), 15);
        ctx.fillStyle = Math.abs(lassoW[i]) < 0.001 ? C.rose : C.teal;
        ctx.fillText(Math.abs(lassoW[i]) < 0.001 ? "0.00 (apagada)" : lassoW[i].toFixed(2), zeroX + (lw >= 0 ? lw + 5 : lw - 38), y + 34);
      });
    }

    slider.addEventListener("input", draw);
    draw();
    return draw;
  }

  // =========================================================
  // LAB 3: CLASIFICACIÓN, UMBRAL, MATRIZ DE CONFUSIÓN Y COSTOS
  // =========================================================
  function renderLabThreshold(container) {
    const rand = mulberry32(101);
    const cases = [];
    for (let i = 0; i < 60; i++) {
      const p = Number((0.03 + Math.pow(rand(), 1.9) * 0.92).toFixed(2));
      const y = rand() < p ? 1 : 0;
      cases.push({ p, y });
    }
    cases.sort((a, b) => a.p - b.p);

    container.innerHTML = `
      <div class="lab-card">
        <h2>Lab 3 · Umbral de Decisión, Matriz de Confusión y Utilidad (Sesiones 5 y 6)</h2>
        <p class="lead" style="margin-bottom:14px;">Mueve el <strong>umbral de corte</strong> (por defecto 0.50) y mira cómo cambian VP, FP, FN, VN y la ganancia real según cuánto cuesta cada tipo de error.</p>
        <div class="lab-grid">
          <div class="lab-controls">
            <div class="control-group">
              <label><span>Umbral de rechazo (t)</span><strong id="th-val">0.50</strong></label>
              <input type="range" id="th-slider" min="0.05" max="0.90" step="0.01" value="0.50" />
            </div>
            <div class="control-group">
              <label><span>Costo Falso Positivo (Bs)</span><strong id="th-fp-val">1500</strong></label>
              <input type="range" id="th-fp" min="500" max="5000" step="250" value="1500" />
              <div class="control-help">Margen que dejas de ganar si rechazas a un buen cliente.</div>
            </div>
            <div class="control-group">
              <label><span>Costo Falso Negativo (Bs)</span><strong id="th-fn-val">8000</strong></label>
              <input type="range" id="th-fn" min="2000" max="15000" step="500" value="8000" />
              <div class="control-help">Pérdida real si apruebas a alguien que cae en mora.</div>
            </div>
            <button class="btn-primary" id="th-opt-btn">Saltar al umbral teórico óptimo</button>
            <div class="cm-grid">
              <div class="cm-cell cm-vp"><strong id="cm-vp">0</strong>VP (moroso frenado)</div>
              <div class="cm-cell cm-fp"><strong id="cm-fp">0</strong>FP (bueno rechazado)</div>
              <div class="cm-cell cm-fn"><strong id="cm-fn">0</strong>FN (moroso aprobado)</div>
              <div class="cm-cell cm-vn"><strong id="cm-vn">0</strong>VN (bueno aprobado)</div>
            </div>
          </div>
          <div>
            <div class="lab-canvas-wrap">
              <canvas id="th-canvas" width="640" height="250"></canvas>
            </div>
            <div class="kpi-strip">
              <div class="kpi-mini"><strong id="th-acc">-</strong><span>Exactitud</span></div>
              <div class="kpi-mini"><strong id="th-prec">-</strong><span>Precisión</span></div>
              <div class="kpi-mini"><strong id="th-rec">-</strong><span>Sensibilidad (Recall)</span></div>
              <div class="kpi-mini"><strong id="th-tstar">-</strong><span>Umbral óptimo t*</span></div>
              <div class="kpi-mini"><strong id="th-util">-</strong><span>Utilidad neta (Bs)</span></div>
            </div>
            <div class="lab-insight" id="th-insight"></div>
          </div>
        </div>
      </div>
    `;

    const sT = container.querySelector("#th-slider");
    const sFP = container.querySelector("#th-fp");
    const sFN = container.querySelector("#th-fn");
    const optBtn = container.querySelector("#th-opt-btn");
    const canvas = container.querySelector("#th-canvas");
    const ctx = canvas.getContext("2d");

    function draw() {
      const t = Number(sT.value);
      const cFP = Number(sFP.value);
      const cFN = Number(sFN.value);
      const tStar = cFP / (cFP + cFN);

      container.querySelector("#th-val").textContent = t.toFixed(2);
      container.querySelector("#th-fp-val").textContent = cFP.toLocaleString("es-ES");
      container.querySelector("#th-fn-val").textContent = cFN.toLocaleString("es-ES");
      container.querySelector("#th-tstar").textContent = tStar.toFixed(2);

      let vp = 0, fp = 0, fn = 0, vn = 0;
      cases.forEach(c => {
        const pred = c.p >= t ? 1 : 0;
        if (pred === 1 && c.y === 1) vp++;
        else if (pred === 1 && c.y === 0) fp++;
        else if (pred === 0 && c.y === 1) fn++;
        else vn++;
      });

      const acc = (vp + vn) / cases.length;
      const prec = vp + fp > 0 ? vp / (vp + fp) : 0;
      const rec = vp + fn > 0 ? vp / (vp + fn) : 0;
      const util = vn * cFP - fn * cFN;

      container.querySelector("#cm-vp").textContent = vp;
      container.querySelector("#cm-fp").textContent = fp;
      container.querySelector("#cm-fn").textContent = fn;
      container.querySelector("#cm-vn").textContent = vn;
      container.querySelector("#th-acc").textContent = (acc * 100).toFixed(1) + "%";
      container.querySelector("#th-prec").textContent = (prec * 100).toFixed(1) + "%";
      container.querySelector("#th-rec").textContent = (rec * 100).toFixed(1) + "%";
      container.querySelector("#th-util").textContent = util.toLocaleString("es-ES") + " Bs";

      container.querySelector("#th-insight").innerHTML =
        `Con Costo_FP = ${cFP} y Costo_FN = ${cFN}, la fórmula teórica sugiere <strong>t* = ${cFP} / (${cFP} + ${cFN}) = ${tStar.toFixed(2)}</strong>. ` +
        `Observa que bajar el umbral sube la sensibilidad (atrapas más morosos), pero también sube los FP (rechazas más buenos pagadores).`;

      const C = themeColors();
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      const pad = { l: 42, r: 22, t: 32, b: 36 };
      const mapX = (p) => pad.l + p * (W - pad.l - pad.r);

      // Background zones
      const tx = mapX(t);
      ctx.fillStyle = isDark() ? "rgba(59,130,246,0.08)" : "rgba(59,130,246,0.06)";
      ctx.fillRect(pad.l, pad.t, tx - pad.l, H - pad.t - pad.b);
      ctx.fillStyle = isDark() ? "rgba(225,29,72,0.10)" : "rgba(225,29,72,0.06)";
      ctx.fillRect(tx, pad.t, W - pad.r - tx, H - pad.t - pad.b);

      // Axis ticks
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.stroke();
      for (let g = 0; g <= 10; g += 2) {
        const px = mapX(g / 10);
        ctx.fillStyle = C.muted; ctx.font = "11px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText((g / 10).toFixed(1), px, H - 14);
      }

      // Draw clients on two rows: y=1 (top) and y=0 (bottom)
      cases.forEach((c, idx) => {
        const px = mapX(c.p);
        const py = c.y === 1 ? 80 + ((idx % 4) - 1.5) * 14 : 165 + ((idx % 4) - 1.5) * 14;
        const pred = c.p >= t ? 1 : 0;
        let col = C.blue;
        if (pred === 1 && c.y === 1) col = C.teal;
        else if (pred === 1 && c.y === 0) col = C.amber;
        else if (pred === 0 && c.y === 1) col = C.rose;
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
      });

      // Row labels
      ctx.fillStyle = C.text; ctx.font = "bold 11px Segoe UI"; ctx.textAlign = "left";
      ctx.fillText("Reales = 1 (mora)", pad.l + 6, 48);
      ctx.fillText("Reales = 0 (pagan)", pad.l + 6, 134);

      // Optimal theoretical line
      const optX = mapX(tStar);
      ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(optX, pad.t); ctx.lineTo(optX, H - pad.b); ctx.stroke();
      ctx.setLineDash([]);

      // Active threshold line
      ctx.strokeStyle = C.rose; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(tx, pad.t - 6); ctx.lineTo(tx, H - pad.b); ctx.stroke();
      ctx.fillStyle = C.rose; ctx.font = "bold 12px Segoe UI"; ctx.textAlign = "center";
      ctx.fillText(`Umbral t = ${t.toFixed(2)}`, tx, 20);
    }

    optBtn.addEventListener("click", () => {
      const cFP = Number(sFP.value), cFN = Number(sFN.value);
      sT.value = Math.min(0.90, Math.max(0.05, cFP / (cFP + cFN))).toFixed(2);
      draw();
    });
    sT.addEventListener("input", draw);
    sFP.addEventListener("input", draw);
    sFN.addEventListener("input", draw);
    draw();
    return draw;
  }

  // =========================================================
  // LAB 4: k-NN INTERACTIVO (CLIC PARA MOVER CLIENTE + ESCALADO)
  // =========================================================
  function renderLabKNN(container) {
    const rand = mulberry32(77);
    const pts = [];
    for (let i = 0; i < 44; i++) {
      const cargo = 20 + rand() * 100; // [20, 120] Bs
      const reclamos = rand() * 5;     // [0, 5] reclamos
      const z = -2.2 + 0.02 * (cargo - 65) + 0.95 * (reclamos - 2.2);
      const prob = 1 / (1 + Math.exp(-z));
      pts.push({ x: cargo, y: reclamos, c: rand() < prob ? 1 : 0 });
    }
    let query = { x: 72, y: 3.1 };

    container.innerHTML = `
      <div class="lab-card">
        <h2>Lab 4 · k-NN Interactivo: Vecinos y Efecto del Escalado (Sesiones 3 y 7)</h2>
        <p class="lead" style="margin-bottom:14px;"><strong>Haz clic en cualquier lugar del gráfico</strong> para mover al cliente nuevo (estrella). Prueba activar y desactivar el escalado para ver cómo cambian sus vecinos.</p>
        <div class="lab-grid">
          <div class="lab-controls">
            <div class="control-group">
              <label><span>Vecinos a consultar (k)</span><strong id="knn-k-val">7</strong></label>
              <input type="range" id="knn-k" min="1" max="21" step="2" value="7" />
            </div>
            <div class="control-group">
              <label style="justify-content:flex-start; gap:8px; cursor:pointer;">
                <input type="checkbox" id="knn-scale" checked /> Usar StandardScaler (escalado correcto)
              </label>
              <div class="control-help">Sin escalar, 'Cargo mensual' (20–120) aplasta a 'Reclamos' (0–5) en la distancia euclidiana.</div>
            </div>
            <div class="kpi-strip">
              <div class="kpi-mini"><strong id="knn-prob">-</strong><span>Prob. fuga estimada</span></div>
              <div class="kpi-mini"><strong id="knn-votes">-</strong><span>Votos fuga / k</span></div>
            </div>
            <div class="lab-insight" id="knn-insight"></div>
          </div>
          <div class="lab-canvas-wrap">
            <canvas id="knn-canvas" width="640" height="390" style="cursor:crosshair;"></canvas>
          </div>
        </div>
      </div>
    `;

    const kInput = container.querySelector("#knn-k");
    const scaleCheck = container.querySelector("#knn-scale");
    const canvas = container.querySelector("#knn-canvas");
    const ctx = canvas.getContext("2d");

    const meanX = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const meanY = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const stdX = Math.sqrt(pts.reduce((s, p) => s + (p.x - meanX) ** 2, 0) / pts.length);
    const stdY = Math.sqrt(pts.reduce((s, p) => s + (p.y - meanY) ** 2, 0) / pts.length);

    const pad = { l: 50, r: 24, t: 28, b: 42 };
    const mapX = (x) => pad.l + ((x - 15) / 110) * (canvas.width - pad.l - pad.r);
    const mapY = (y) => canvas.height - pad.b - (y / 5.4) * (canvas.height - pad.t - pad.b);

    function draw() {
      const k = Number(kInput.value);
      const scaled = scaleCheck.checked;
      container.querySelector("#knn-k-val").textContent = k;

      const dists = pts.map((p, idx) => {
        const dx = scaled ? (p.x - query.x) / stdX : (p.x - query.x);
        const dy = scaled ? (p.y - query.y) / stdY : (p.y - query.y);
        return { idx, p, d: Math.hypot(dx, dy) };
      }).sort((a, b) => a.d - b.d);

      const neighbors = dists.slice(0, k);
      const pos = neighbors.filter(n => n.p.c === 1).length;
      const prob = pos / k;

      container.querySelector("#knn-prob").textContent = (prob * 100).toFixed(0) + "%";
      container.querySelector("#knn-votes").textContent = `${pos} de ${k}`;
      container.querySelector("#knn-insight").innerHTML = scaled
        ? `<strong>Con escalado:</strong> los ${k} vecinos elegidos son realmente cercanos tanto en cargo mensual como en número de reclamos.`
        : `<strong>Sin escalar:</strong> fíjate en las líneas verdes: los vecinos se eligen casi en una franja vertical porque la diferencia de 20 Bs pesa mucho más que 3 reclamos.`;

      const C = themeColors();
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      for (let x = 20; x <= 120; x += 20) {
        const px = mapX(x);
        ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, H - pad.b); ctx.stroke();
        ctx.fillStyle = C.muted; ctx.font = "11px Segoe UI"; ctx.textAlign = "center";
        ctx.fillText(x + " Bs", px, H - 18);
      }
      for (let y = 0; y <= 5; y++) {
        const py = mapY(y);
        ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(W - pad.r, py); ctx.stroke();
        ctx.fillStyle = C.muted; ctx.textAlign = "right";
        ctx.fillText(y, pad.l - 10, py + 4);
      }

      // Lines to k neighbors
      ctx.strokeStyle = C.teal;
      ctx.lineWidth = 1.6;
      neighbors.forEach(n => {
        ctx.beginPath();
        ctx.moveTo(mapX(query.x), mapY(query.y));
        ctx.lineTo(mapX(n.p.x), mapY(n.p.y));
        ctx.stroke();
      });

      // Points
      const nSet = new Set(neighbors.map(n => n.idx));
      pts.forEach((p, idx) => {
        const px = mapX(p.x), py = mapY(p.y);
        ctx.fillStyle = p.c === 1 ? C.rose : C.blue;
        ctx.beginPath(); ctx.arc(px, py, nSet.has(idx) ? 7.5 : 5, 0, Math.PI * 2); ctx.fill();
        if (nSet.has(idx)) {
          ctx.strokeStyle = C.text; ctx.lineWidth = 1.8; ctx.stroke();
        }
      });

      // Query point
      const qx = mapX(query.x), qy = mapY(query.y);
      ctx.fillStyle = C.amber;
      ctx.beginPath(); ctx.arc(qx, qy, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#000"; ctx.lineWidth = 2; ctx.stroke();

      ctx.font = "12px Segoe UI"; ctx.textAlign = "left";
      ctx.fillStyle = C.rose; ctx.fillText("● Se fue (1)", pad.l + 4, 17);
      ctx.fillStyle = C.blue; ctx.fillText("● Se quedó (0)", pad.l + 95, 17);
      ctx.fillStyle = C.amber; ctx.fillText("● Cliente nuevo (haz clic para mover)", pad.l + 205, 17);
    }

    canvas.addEventListener("click", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const cx = (ev.clientX - rect.left) * (canvas.width / rect.width);
      const cy = (ev.clientY - rect.top) * (canvas.height / rect.height);
      const x = 15 + ((cx - pad.l) / (canvas.width - pad.l - pad.r)) * 110;
      const y = ((canvas.height - pad.b - cy) / (canvas.height - pad.t - pad.b)) * 5.4;
      query.x = Math.max(20, Math.min(120, x));
      query.y = Math.max(0.1, Math.min(5.0, y));
      draw();
    });
    kInput.addEventListener("input", draw);
    scaleCheck.addEventListener("change", draw);
    draw();
    return draw;
  }

  // =========================================================
  // LAB 5: ÁRBOL DE DECISIÓN · IMPUREZA DE GINI Y PODA
  // =========================================================
  function renderLabTree(container) {
    const rand = mulberry32(88);
    const clientes = [];
    for (let i = 0; i < 40; i++) {
      const antig = Math.round(1 + rand() * 48);
      const prob = antig <= 14 ? 0.68 : 0.14;
      clientes.push({ antig, y: rand() < prob ? 1 : 0 });
    }
    clientes.sort((a, b) => a.antig - b.antig);

    function gini(arr) {
      if (!arr.length) return 0;
      const p = arr.reduce((s, c) => s + c.y, 0) / arr.length;
      return 1 - p * p - (1 - p) * (1 - p);
    }

    container.innerHTML = `
      <div class="lab-card">
        <h2>Lab 5 · Cómo Decide un Árbol: Impureza de Gini (Sesión 8)</h2>
        <p class="lead" style="margin-bottom:14px;">Mueve el punto de corte de la pregunta <strong>"¿antigüedad ≤ X meses?"</strong> y busca el valor que logra la mayor <strong>ganancia de pureza</strong> (donde las dos cajas quedan mejor separadas).</p>
        <div class="lab-grid">
          <div class="lab-controls">
            <div class="control-group">
              <label><span>Corte: antigüedad ≤</span><strong id="tree-cut-val">24 meses</strong></label>
              <input type="range" id="tree-cut" min="3" max="45" step="1" value="24" />
            </div>
            <div class="kpi-strip">
              <div class="kpi-mini"><strong id="tree-g0">-</strong><span>Gini inicial</span></div>
              <div class="kpi-mini"><strong id="tree-gl">-</strong><span>Gini Izq (Sí)</span></div>
              <div class="kpi-mini"><strong id="tree-gr">-</strong><span>Gini Der (No)</span></div>
              <div class="kpi-mini"><strong id="tree-gain">-</strong><span>Ganancia (baja Gini)</span></div>
            </div>
            <div class="lab-insight" id="tree-insight"></div>
          </div>
          <div class="lab-canvas-wrap">
            <canvas id="tree-canvas" width="640" height="330"></canvas>
          </div>
        </div>
      </div>
    `;

    const cutInput = container.querySelector("#tree-cut");
    const canvas = container.querySelector("#tree-canvas");
    const ctx = canvas.getContext("2d");
    const g0 = gini(clientes);

    function draw() {
      const cut = Number(cutInput.value);
      container.querySelector("#tree-cut-val").textContent = `${cut} meses`;
      const izq = clientes.filter(c => c.antig <= cut);
      const der = clientes.filter(c => c.antig > cut);
      const gl = gini(izq), gr = gini(der);
      const weighted = (izq.length / clientes.length) * gl + (der.length / clientes.length) * gr;
      const gain = g0 - weighted;

      container.querySelector("#tree-g0").textContent = g0.toFixed(3);
      container.querySelector("#tree-gl").textContent = gl.toFixed(3);
      container.querySelector("#tree-gr").textContent = gr.toFixed(3);
      container.querySelector("#tree-gain").textContent = "+" + gain.toFixed(4);

      const pIzq = izq.length ? (100 * izq.filter(c => c.y === 1).length / izq.length).toFixed(0) : 0;
      const pDer = der.length ? (100 * der.filter(c => c.y === 1).length / der.length).toFixed(0) : 0;
      container.querySelector("#tree-insight").innerHTML =
        `Al cortar en <strong>≤ ${cut} meses</strong>: la rama izquierda tiene ${izq.length} clientes (${pIzq}% fuga) y la derecha ${der.length} clientes (${pDer}% fuga). ` +
        `Prueba cerca de <strong>14 meses</strong> para ver cómo la ganancia llega a su punto máximo.`;

      const C = themeColors();
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);

      const pad = { l: 36, r: 24, t: 36, b: 44 };
      const mapX = (a) => pad.l + ((a - 1) / 48) * (W - pad.l - pad.r);
      const cutX = mapX(cut);

      // Left / right boxes
      ctx.fillStyle = isDark() ? "rgba(225,29,72,0.09)" : "rgba(225,29,72,0.06)";
      ctx.fillRect(pad.l, pad.t, cutX - pad.l, H - pad.t - pad.b);
      ctx.fillStyle = isDark() ? "rgba(15,118,110,0.10)" : "rgba(15,118,110,0.06)";
      ctx.fillRect(cutX, pad.t, W - pad.r - cutX, H - pad.t - pad.b);

      // Customers
      clientes.forEach((c, idx) => {
        const px = mapX(c.antig);
        const py = c.y === 1 ? 105 + ((idx % 4) - 1.5) * 18 : 215 + ((idx % 4) - 1.5) * 18;
        ctx.fillStyle = c.y === 1 ? C.rose : C.blue;
        ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill();
      });

      // Split line
      ctx.strokeStyle = C.amber; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cutX, pad.t - 8); ctx.lineTo(cutX, H - pad.b); ctx.stroke();
      ctx.fillStyle = C.amber; ctx.font = "bold 12px Segoe UI"; ctx.textAlign = "center";
      ctx.fillText(`Corte: ${cut} m`, cutX, 20);

      // Axis
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.stroke();
      for (let m = 6; m <= 48; m += 6) {
        ctx.fillStyle = C.muted; ctx.font = "11px Segoe UI";
        ctx.fillText(m + "m", mapX(m), H - 20);
      }

      ctx.font = "bold 11.5px Segoe UI"; ctx.textAlign = "left";
      ctx.fillStyle = C.rose; ctx.fillText("● Fuga (1)", pad.l + 8, 56);
      ctx.fillStyle = C.blue; ctx.fillText("● Se queda (0)", pad.l + 8, 175);
    }

    cutInput.addEventListener("input", draw);
    draw();
    return draw;
  }

  // =========================================================
  // LAB 6: RANDOM FOREST (BAGGING) VS. BOOSTING + PARADA TEMPRANA
  // =========================================================
  function renderLabBoost(container) {
    container.innerHTML = `
      <div class="lab-card">
        <h2>Lab 6 · Random Forest vs. Boosting y Parada Temprana (Sesiones 8 y 9)</h2>
        <p class="lead" style="margin-bottom:14px;">Compara qué pasa al sumar árboles: en <strong>Random Forest</strong> el error baja y se queda estable; en <strong>Boosting</strong> baja más rápido, pero si sigues sumando árboles <strong>vuelve a empeorar</strong>.</p>
        <div class="lab-grid">
          <div class="lab-controls">
            <div class="control-group">
              <label><span>Árboles entrenados</span><strong id="b-trees-val">150</strong></label>
              <input type="range" id="b-trees" min="5" max="300" step="5" value="150" />
            </div>
            <div class="control-group">
              <label><span>Tasa de aprendizaje (Boosting)</span><strong id="b-lr-val">0.08</strong></label>
              <input type="range" id="b-lr" min="0.02" max="0.40" step="0.02" value="0.08" />
              <div class="control-help">Sube la tasa y verás cómo Boosting alcanza su mínimo rapidísimo pero también se pasa de la raya antes.</div>
            </div>
            <div class="kpi-strip">
              <div class="kpi-mini"><strong id="b-opt">-</strong><span>Parada óptima</span></div>
              <div class="kpi-mini"><strong id="b-err-rf">-</strong><span>Error RF actual</span></div>
              <div class="kpi-mini"><strong id="b-err-gb">-</strong><span>Error Boosting actual</span></div>
            </div>
            <div class="lab-insight" id="b-insight"></div>
          </div>
          <div class="lab-canvas-wrap">
            <canvas id="b-canvas" width="640" height="370"></canvas>
          </div>
        </div>
      </div>
    `;

    const sN = container.querySelector("#b-trees");
    const sLR = container.querySelector("#b-lr");
    const canvas = container.querySelector("#b-canvas");
    const ctx = canvas.getContext("2d");

    function rfErr(n) {
      return 0.89 + 0.34 * Math.exp(-n / 22);
    }
    function gbErr(n, lr) {
      const eff = n * lr;
      return 0.855 + 0.42 * Math.exp(-eff / 1.9) + 0.011 * Math.max(0, eff - 5.5) ** 1.15;
    }

    function draw() {
      const N = Number(sN.value);
      const lr = Number(sLR.value);
      container.querySelector("#b-trees-val").textContent = N;
      container.querySelector("#b-lr-val").textContent = lr.toFixed(2);

      // Find optimal early stopping point on [1..300]
      let bestN = 1, bestVal = Infinity;
      for (let i = 1; i <= 300; i++) {
        const e = gbErr(i, lr);
        if (e < bestVal) { bestVal = e; bestN = i; }
      }

      const curRF = rfErr(N);
      const curGB = gbErr(N, lr);
      container.querySelector("#b-opt").textContent = `${bestN} árb.`;
      container.querySelector("#b-err-rf").textContent = curRF.toFixed(3);
      container.querySelector("#b-err-gb").textContent = curGB.toFixed(3);

      let msg = "";
      if (N < bestN - 15) msg = `<strong>Aún aprendiendo:</strong> con tasa ${lr.toFixed(2)}, Boosting todavía no llegó a su mejor punto (cerca de ${bestN} árboles).`;
      else if (N <= bestN + 25) msg = `<strong>Zona óptima:</strong> estás justo alrededor de la parada temprana (${bestN} árboles), donde Boosting supera a Random Forest.`;
      else msg = `<strong>Sobreajuste en Boosting:</strong> pasaste la parada óptima (${bestN} árboles) y el error de Boosting subió a ${curGB.toFixed(3)}, mientras Random Forest siguió estable en ${curRF.toFixed(3)}.`;
      container.querySelector("#b-insight").innerHTML = msg;

      const C = themeColors();
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);

      const pad = { l: 50, r: 24, t: 32, b: 42 };
      const mapX = (n) => pad.l + (n / 300) * (W - pad.l - pad.r);
      const mapY = (e) => H - pad.b - ((e - 0.80) / 0.55) * (H - pad.t - pad.b);

      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      for (let e = 0.85; e <= 1.30; e += 0.10) {
        const py = mapY(e);
        ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(W - pad.r, py); ctx.stroke();
        ctx.fillStyle = C.muted; ctx.font = "11px Segoe UI"; ctx.textAlign = "right";
        ctx.fillText(e.toFixed(2), pad.l - 8, py + 4);
      }
      for (let x = 0; x <= 300; x += 50) {
        ctx.fillStyle = C.muted; ctx.textAlign = "center";
        ctx.fillText(x, mapX(x), H - 18);
      }

      // Draw full RF curve
      ctx.strokeStyle = C.teal; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 1; i <= 300; i++) {
        const px = mapX(i), py = mapY(rfErr(i));
        if (i === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Draw full GB curve
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 1; i <= 300; i++) {
        const px = mapX(i), py = mapY(Math.min(1.34, gbErr(i, lr)));
        if (i === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Optimal early stopping vertical line
      const optX = mapX(bestN);
      ctx.strokeStyle = C.rose; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(optX, pad.t); ctx.lineTo(optX, H - pad.b); ctx.stroke();
      ctx.setLineDash([]);

      // Current N markers
      const curX = mapX(N);
      ctx.fillStyle = C.teal;
      ctx.beginPath(); ctx.arc(curX, mapY(curRF), 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.blue;
      ctx.beginPath(); ctx.arc(curX, mapY(Math.min(1.34, curGB)), 6, 0, Math.PI * 2); ctx.fill();

      ctx.font = "12px Segoe UI"; ctx.textAlign = "left";
      ctx.fillStyle = C.teal; ctx.fillText("— Random Forest (se estabiliza)", pad.l + 6, 18);
      ctx.fillStyle = C.blue; ctx.fillText("— Boosting (sube si te pasas)", pad.l + 225, 18);
      ctx.fillStyle = C.rose; ctx.fillText("--- Parada temprana", pad.l + 435, 18);
    }

    sN.addEventListener("input", draw);
    sLR.addEventListener("input", draw);
    draw();
    return draw;
  }

  // =========================================================
  // LAB 7: AFINACIÓN DE HIPERPARÁMETROS (GRILLA VS. ALEATORIA VS. OPTUNA)
  // =========================================================
  function renderLabTuning(container) {
    // True 2D AUC surface: X (learning_rate) matters strongly, Y (secondary knob) matters weakly
    function surfaceAUC(x, y) {
      const peakX = Math.exp(-Math.pow((x - 0.27) / 0.14, 2));
      const peakY = 0.85 + 0.15 * Math.exp(-Math.pow((y - 0.62) / 0.35, 2));
      return 0.725 + 0.068 * peakX * peakY;
    }

    container.innerHTML = `
      <div class="lab-card">
        <h2>Lab 7 · Afinación de Hiperparámetros: Grilla vs. Aleatoria vs. Optuna (Sesión 10)</h2>
        <p class="lead" style="margin-bottom:14px;">Aquí la <strong>perilla X (tasa de aprendizaje)</strong> importa mucho y la <strong>perilla Y</strong> casi no cambia el resultado. Cambia el método y el presupuesto para ver por qué la Grilla desperdicia pruebas repitiendo los mismos pocos valores de X.</p>
        <div class="lab-grid">
          <div class="lab-controls">
            <div class="control-group">
              <label><span>Método de búsqueda</span></label>
              <select id="tun-method" style="width:100%; padding:8px; border-radius:8px; border:1px solid var(--border-strong); background:var(--surface); color:var(--text); font-size:13px;">
                <option value="grid">1. Búsqueda en Grilla (GridSearchCV)</option>
                <option value="random">2. Búsqueda Aleatoria (RandomizedSearchCV)</option>
                <option value="optuna">3. Optuna (aprende de pruebas previas)</option>
              </select>
            </div>
            <div class="control-group">
              <label><span>Presupuesto de pruebas</span><strong id="tun-n-val">16 pruebas</strong></label>
              <input type="range" id="tun-n" min="9" max="49" step="1" value="16" />
              <div class="control-help">Prueba con 16 o 25 pruebas y cambia entre los 3 métodos.</div>
            </div>
            <div class="kpi-strip">
              <div class="kpi-mini"><strong id="tun-ux">-</strong><span>Valores distintos de X</span></div>
              <div class="kpi-mini"><strong id="tun-best">-</strong><span>Mejor AUC hallado</span></div>
              <div class="kpi-mini"><strong id="tun-honest">-</strong><span>Estimación honesta</span></div>
            </div>
            <div class="lab-insight" id="tun-insight"></div>
          </div>
          <div class="lab-canvas-wrap">
            <canvas id="tun-canvas" width="640" height="370"></canvas>
          </div>
        </div>
      </div>
    `;

    const sel = container.querySelector("#tun-method");
    const sN = container.querySelector("#tun-n");
    const canvas = container.querySelector("#tun-canvas");
    const ctx = canvas.getContext("2d");

    function samplePoints(method, n) {
      const rand = mulberry32(1042);
      const pts = [];
      if (method === "grid") {
        const side = Math.max(2, Math.round(Math.sqrt(n)));
        for (let i = 0; i < side; i++) {
          for (let j = 0; j < side; j++) {
            const x = 0.08 + (i / (side - 1)) * 0.84;
            const y = 0.08 + (j / (side - 1)) * 0.84;
            pts.push({ x, y, auc: surfaceAUC(x, y) });
          }
        }
      } else if (method === "random") {
        for (let i = 0; i < n; i++) {
          const x = 0.05 + rand() * 0.90;
          const y = 0.05 + rand() * 0.90;
          pts.push({ x, y, auc: surfaceAUC(x, y) });
        }
      } else {
        // Optuna-style: first 6 random exploration, then focus near current best
        const startup = Math.min(6, n);
        for (let i = 0; i < startup; i++) {
          const x = 0.05 + rand() * 0.90;
          const y = 0.05 + rand() * 0.90;
          pts.push({ x, y, auc: surfaceAUC(x, y) });
        }
        for (let i = startup; i < n; i++) {
          const best = pts.reduce((a, b) => (b.auc > a.auc ? b : a), pts[0]);
          const explore = rand() < 0.20;
          const x = explore ? 0.05 + rand() * 0.90 : Math.min(0.95, Math.max(0.05, best.x + (rand() - 0.5) * 0.22));
          const y = explore ? 0.05 + rand() * 0.90 : Math.min(0.95, Math.max(0.05, best.y + (rand() - 0.5) * 0.35));
          pts.push({ x, y, auc: surfaceAUC(x, y) });
        }
      }
      return pts;
    }

    function draw() {
      const method = sel.value;
      const n = Number(sN.value);
      const pts = samplePoints(method, n);
      container.querySelector("#tun-n-val").textContent = `${pts.length} pruebas`;

      const uniqX = new Set(pts.map(p => p.x.toFixed(3))).size;
      const bestPt = pts.reduce((a, b) => (b.auc > a.auc ? b : a), pts[0]);
      // Simulate tiny optimistic selection bias from picking the max of N noisy CV scores
      const optimism = 0.002 + 0.0012 * Math.log(pts.length);
      const shownBest = bestPt.auc + optimism;

      container.querySelector("#tun-ux").textContent = uniqX;
      container.querySelector("#tun-best").textContent = shownBest.toFixed(4);
      container.querySelector("#tun-honest").textContent = bestPt.auc.toFixed(4);

      if (method === "grid") {
        container.querySelector("#tun-insight").innerHTML =
          `<strong>Búsqueda en Grilla:</strong> con ${pts.length} pruebas solo miró <strong>${uniqX} valores distintos de X</strong> y puede saltarse por completo la franja verde óptima.`;
      } else if (method === "random") {
        container.querySelector("#tun-insight").innerHTML =
          `<strong>Búsqueda Aleatoria:</strong> con ${pts.length} pruebas exploró <strong>${uniqX} valores distintos de X</strong>, cayendo mucho más fácil en la franja óptima.`;
      } else {
        container.querySelector("#tun-insight").innerHTML =
          `<strong>Optuna (TPE):</strong> tras 6 pruebas iniciales al azar, concentra los siguientes puntos en la zona más alta. Nota además que el mejor puntaje de búsqueda (${shownBest.toFixed(4)}) siempre es un poco optimista frente a la evaluación externa (${bestPt.auc.toFixed(4)}).`;
      }

      const C = themeColors();
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);

      const pad = { l: 52, r: 24, t: 32, b: 44 };
      const plotW = W - pad.l - pad.r;
      const plotH = H - pad.t - pad.b;

      // Render smooth heatmap background of true AUC surface
      const cols = 48, rows = 28;
      const cw = plotW / cols, ch = plotH / rows;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = (i + 0.5) / cols;
          const y = 1 - (j + 0.5) / rows;
          const v = (surfaceAUC(x, y) - 0.725) / 0.070;
          const alpha = 0.08 + Math.max(0, Math.min(1, v)) * 0.42;
          ctx.fillStyle = isDark()
            ? `rgba(45, 212, 191, ${alpha.toFixed(2)})`
            : `rgba(15, 118, 110, ${alpha.toFixed(2)})`;
          ctx.fillRect(pad.l + i * cw, pad.t + j * ch, cw + 0.5, ch + 0.5);
        }
      }

      ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
      ctx.strokeRect(pad.l, pad.t, plotW, plotH);

      // Draw sampled trials
      pts.forEach((p) => {
        const px = pad.l + p.x * plotW;
        const py = pad.t + (1 - p.y) * plotH;
        const isBest = p === bestPt;
        ctx.fillStyle = isBest ? C.rose : C.blue;
        ctx.beginPath(); ctx.arc(px, py, isBest ? 8 : 5, 0, Math.PI * 2); ctx.fill();
        if (isBest) {
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
        }
      });

      ctx.fillStyle = C.text; ctx.font = "12px Segoe UI"; ctx.textAlign = "center";
      ctx.fillText("Perilla X: Tasa de aprendizaje (MUY importante — franja verde = mejor AUC)", pad.l + plotW / 2, H - 14);
      ctx.save();
      ctx.translate(16, pad.t + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Perilla Y (poco efecto)", 0, 0);
      ctx.restore();

      ctx.font = "12px Segoe UI"; ctx.textAlign = "left";
      ctx.fillStyle = C.blue; ctx.fillText("● Pruebas evaluadas", pad.l + 4, 18);
      ctx.fillStyle = C.rose; ctx.fillText("● Mejor combinación encontrada", pad.l + 150, 18);
    }

    sel.addEventListener("change", draw);
    sN.addEventListener("input", draw);
    draw();
    return draw;
  }

  return [
    { id: "lab-poly", label: "1. Regresión y Sobreajuste", render: renderLabPoly },
    { id: "lab-reg", label: "2. Ridge vs. Lasso", render: renderLabReg },
    { id: "lab-threshold", label: "3. Umbral y Costos", render: renderLabThreshold },
    { id: "lab-knn", label: "4. k-NN y Escalado", render: renderLabKNN },
    { id: "lab-tree", label: "5. Árbol e Impureza Gini", render: renderLabTree },
    { id: "lab-boost", label: "6. RF vs. Boosting", render: renderLabBoost },
    { id: "lab-tuning", label: "7. Grilla vs. Aleatoria vs. Optuna", render: renderLabTuning }
  ];
})();
