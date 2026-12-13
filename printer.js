// Extracted and adapted from Forest Archives journal.js; AI-assisted implementation. AI-GENERATED
export function createPrinter({ THREE: T, scene, renderer, position = [0, 0, 0], pdfLibUrl = new URL('./pdf-lib.min.js', import.meta.url).href }) { // AI-GENERATED
  // Desktop printer, built from local geometry; no network assets or services. // AI-GENERATED
  const printer = new T.Group(); // AI-GENERATED
  printer.name = "Forest Archives journal printer"; // AI-GENERATED
  printer.position.set(...position); // AI-GENERATED
  scene.add(printer); // AI-GENERATED
  const cream = new T.MeshStandardMaterial({ color: "#bdb29c", roughness: 0.62 }), // AI-GENERATED
    dark = new T.MeshStandardMaterial({ color: "#363c34", roughness: 0.75 }); // AI-GENERATED
  const meshes = []; // AI-GENERATED
  function box(w, h, d, m, x, y, z) { // AI-GENERATED
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); // AI-GENERATED
    o.position.set(x, y, z); // AI-GENERATED
    o.castShadow = o.receiveShadow = true; // AI-GENERATED
    printer.add(o); // AI-GENERATED
    meshes.push(o); // AI-GENERATED
    return o; // AI-GENERATED
  } // AI-GENERATED
  box(2.45, 0.78, 1.55, cream, 0, 0.42, 0); // AI-GENERATED
  box(2.3, 0.1, 1.4, dark, 0, 0.86, 0); // AI-GENERATED
  box(1.9, 0.16, 0.07, dark, 0, 0.37, 0.79); // AI-GENERATED
  box(2.05, 0.06, 0.7, dark, 0, 0.09, 1); // AI-GENERATED
  box(1.9, 0.4, 0.07, cream, 0, 0.95, -0.59); // AI-GENERATED
  for (let i = 0; i < 5; i++) box(0.035, 0.2, 0.015, dark, -0.75 + i * 0.15, 0.53, 0.785); // AI-GENERATED
  const ledMat = new T.MeshBasicMaterial({ color: "#b8d393" }); // AI-GENERATED
  box(0.09, 0.055, 0.03, ledMat, 0.88, 0.65, 0.79); // AI-GENERATED
  const canvas = document.createElement("canvas"); // AI-GENERATED
  const sheetScale = 4; // 放大纸面纹理，保留原有逻辑排版尺寸。 AI-GENERATED
  canvas.width = 512 * sheetScale; // AI-GENERATED
  canvas.height = 724 * sheetScale; // AI-GENERATED
  const q = canvas.getContext("2d"); // AI-GENERATED
  const tex = new T.CanvasTexture(canvas); // AI-GENERATED
  tex.colorSpace = T.SRGBColorSpace; // AI-GENERATED
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); // 改善斜视角文字采样。 AI-GENERATED
  const sheet = new T.Mesh( // AI-GENERATED
    new T.PlaneGeometry(1.65, 2.32), // AI-GENERATED
    new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide, toneMapped: false, transparent: true, alphaTest: .02 }), // AI-GENERATED
  ); // AI-GENERATED
  sheet.rotation.x = -Math.PI / 2; // AI-GENERATED
  sheet.position.set(0, 0.29, 0.2); // AI-GENERATED
  sheet.visible = false; // AI-GENERATED
  printer.add(sheet); // AI-GENERATED
  meshes.push(sheet); // AI-GENERATED
  let pdfReady = null; // AI-GENERATED
  function loadPDF() { // AI-GENERATED
    if (window.PDFLib) return Promise.resolve(window.PDFLib); // AI-GENERATED
    if (!pdfReady) // AI-GENERATED
      pdfReady = new Promise((resolve, reject) => { // AI-GENERATED
        const script = document.createElement("script"); // AI-GENERATED
        script.src = pdfLibUrl; // AI-GENERATED
        script.onload = () => resolve(window.PDFLib); // AI-GENERATED
        script.onerror = () => { // AI-GENERATED
          pdfReady = null; // AI-GENERATED
          reject(new Error("PDF library unavailable")); // AI-GENERATED
        }; // AI-GENERATED
        document.head.append(script); // AI-GENERATED
      }); // AI-GENERATED
    return pdfReady; // AI-GENERATED
  } // AI-GENERATED
  async function downloadPDF(job) { // AI-GENERATED
    const { PDFDocument } = await loadPDF(); // AI-GENERATED
    const pdf = await PDFDocument.create();
    if(job.artwork){const image=await pdf.embedPng(job.artwork);const width=226.77,height=width*image.height/image.width;const page=pdf.addPage([width,height]);page.drawImage(image,{x:0,y:0,width,height});const bytes=await pdf.save();const url=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));const a=document.createElement("a");a.href=url;a.download=`Archive-${job.date}.pdf`;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);return;} // AI-GENERATED
    pdf.setTitle(job.title); // AI-GENERATED
    pdf.setCreator("Forest Archives"); // AI-GENERATED
    const page = document.createElement("canvas"); // AI-GENERATED
    page.width = 1240; // AI-GENERATED
    page.height = 1754; // AI-GENERATED
    const c = page.getContext("2d"); // AI-GENERATED
    const lines = []; // AI-GENERATED
    c.font = '28px "Microsoft YaHei",sans-serif'; // AI-GENERATED
    for (const paragraph of job.body.split("\n")) { // AI-GENERATED
      let line = ""; // AI-GENERATED
      for (const ch of paragraph) { // AI-GENERATED
        if (c.measureText(line + ch).width > 1040) { // AI-GENERATED
          lines.push(line); // AI-GENERATED
          line = ""; // AI-GENERATED
        } // AI-GENERATED
        line += ch; // AI-GENERATED
      } // AI-GENERATED
      lines.push(line); // AI-GENERATED
    } // AI-GENERATED
    const perPage = 29, // AI-GENERATED
      total = Math.max(1, Math.ceil(lines.length / perPage)); // AI-GENERATED
    for (let i = 0; i < total; i++) { // AI-GENERATED
      c.fillStyle = "#fffdf7"; // AI-GENERATED
      c.fillRect(0, 0, 1240, 1754); // AI-GENERATED
      c.fillStyle = "#596552"; // AI-GENERATED
      c.font = "22px monospace"; // AI-GENERATED
      c.fillText("FOREST ARCHIVES / " + job.date, 100, 105); // AI-GENERATED
      c.fillStyle = "#293b2d"; // AI-GENERATED
      c.font = '34px "Microsoft YaHei",sans-serif'; // AI-GENERATED
      c.fillText(job.title, 100, 175, 1040); // AI-GENERATED
      c.strokeStyle = "#c5cbb9"; // AI-GENERATED
      c.beginPath(); // AI-GENERATED
      c.moveTo(100, 210); // AI-GENERATED
      c.lineTo(1140, 210); // AI-GENERATED
      c.stroke(); // AI-GENERATED
      c.font = '28px "Microsoft YaHei",sans-serif'; // AI-GENERATED
      lines // AI-GENERATED
        .slice(i * perPage, (i + 1) * perPage) // AI-GENERATED
        .forEach((line, j) => c.fillText(line, 100, 275 + j * 46)); // AI-GENERATED
      c.fillStyle = "#777f6c"; // AI-GENERATED
      c.font = "20px monospace"; // AI-GENERATED
      c.fillText(`${i + 1} / ${total}`, 1090, 1660); // AI-GENERATED
      const jpg = await pdf.embedJpg(page.toDataURL("image/jpeg", 0.94)); // AI-GENERATED
      const out = pdf.addPage([595.28, 841.89]); // AI-GENERATED
      out.drawImage(jpg, { x: 0, y: 0, width: 595.28, height: 841.89 }); // AI-GENERATED
    } // AI-GENERATED
    const bytes = await pdf.save(); // AI-GENERATED
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" })); // AI-GENERATED
    const a = document.createElement("a"); // AI-GENERATED
    a.href = url; // AI-GENERATED
    a.download = `Forest Archives-${job.date}.pdf`; // AI-GENERATED
    a.click(); // AI-GENERATED
    setTimeout(() => URL.revokeObjectURL(url), 3000); // AI-GENERATED
  } // AI-GENERATED
  function paintSheet(job) { // AI-GENERATED
    q.setTransform(sheetScale, 0, 0, sheetScale, 0, 0); // 高清绘制，排版仍使用512×724坐标。 AI-GENERATED
    q.fillStyle = "#f6f0df"; // AI-GENERATED
    q.fillRect(0, 0, 512, 724); // AI-GENERATED
    q.fillStyle = "#252d25"; // 提高纸面文字对比度。 AI-GENERATED
    q.font = '17px "Microsoft YaHei", sans-serif'; // AI-GENERATED
    q.fillText("FOREST ARCHIVES / " + job.date, 35, 45); // AI-GENERATED
    q.font = '26px "Microsoft YaHei", sans-serif'; // AI-GENERATED
    q.fillText(job.title.slice(0, 18), 35, 90); // AI-GENERATED
    q.font = '20px "Microsoft YaHei", sans-serif'; // AI-GENERATED
    const lines = []; // AI-GENERATED
    let line = ""; // AI-GENERATED
    for (const ch of job.body) { // AI-GENERATED
      if (ch === "\n" || q.measureText(line + ch).width > 440) { // AI-GENERATED
        lines.push(line); // AI-GENERATED
        line = ""; // AI-GENERATED
        if (ch === "\n") continue; // AI-GENERATED
      } // AI-GENERATED
      line += ch; // AI-GENERATED
    } // AI-GENERATED
    lines.push(line); // AI-GENERATED
    lines.slice(0, 18).forEach((l, i) => q.fillText(l, 35, 135 + i * 29)); // AI-GENERATED
    q.font = "13px sans-serif"; // AI-GENERATED
    q.fillStyle = "#7c806e"; // AI-GENERATED
    q.fillText( // AI-GENERATED
      lines.length > 18 // AI-GENERATED
        ? "1 / " + Math.ceil(lines.length / 18) + " · Click the paper to read more" // AI-GENERATED
        : "Take a little time for yourself.", // AI-GENERATED
      35, // AI-GENERATED
      695, // AI-GENERATED
    ); // AI-GENERATED
    tex.needsUpdate = true; // AI-GENERATED
  } // AI-GENERATED

  let busy = false, started = 0, currentJob = null, downloadTimer = null, pendingReject = null, disposed = false; // AI-GENERATED
  function print(data, { download = true } = {}) { // AI-GENERATED
    if (disposed) return Promise.reject(new Error('Printer disposed')); // AI-GENERATED
    if (busy) return Promise.reject(new Error('Printer busy')); // AI-GENERATED
    if (!String(data?.body || '').trim()) return Promise.reject(new Error('The message cannot be empty')); // AI-GENERATED
    const job = Object.freeze({ title: String(data.title || 'A note for this moment'), date: String(data.date || new Date().toLocaleDateString('sv-SE')), body: String(data.body), artwork: data.artwork || null }); // AI-GENERATED
    currentJob = job; // AI-GENERATED
    paintSheet(job); // AI-GENERATED
    sheet.scale.x=1;
    if(job.artwork){
      const draw=image=>{const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;canvas.height=2048;canvas.width=Math.round(2048*width/height);sheet.scale.x=(2.32*width/height)/1.65;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,canvas.width,canvas.height);q.drawImage(image,0,0,canvas.width,canvas.height);tex.needsUpdate=true;};
      if(data.artworkCanvas)draw(data.artworkCanvas);else{const image=new Image();image.onload=()=>{if(currentJob===job)draw(image)};image.src=job.artwork;}
    }
    sheet.visible = false; // AI-GENERATED
    sheet.scale.y = 0.015; // AI-GENERATED
    busy = true; // AI-GENERATED
    started = performance.now(); // AI-GENERATED
    if (download) loadPDF().catch(() => {}); // AI-GENERATED
    return new Promise((resolve, reject) => { // AI-GENERATED
      pendingReject = reject; // AI-GENERATED
      downloadTimer = setTimeout(async () => { // AI-GENERATED
        try { // AI-GENERATED
          if (download) await downloadPDF(job); // AI-GENERATED
          resolve(job); // AI-GENERATED
        } catch (error) { reject(error); } // AI-GENERATED
        finally { busy = false; downloadTimer = null; pendingReject = null; } // AI-GENERATED
      }, 4500); // AI-GENERATED
    }); // AI-GENERATED
  } // AI-GENERATED
  function update(t = performance.now()) { // AI-GENERATED
    if (!busy || disposed) return; // AI-GENERATED
    const u = Math.max(0, Math.min(1, (t - started - 1300) / 2400)); // AI-GENERATED
    const feed = u * u * (3 - 2 * u); // AI-GENERATED
    sheet.visible = u > 0; // AI-GENERATED
    sheet.scale.y = 0.015 + 0.985 * feed; // AI-GENERATED
    sheet.position.z = 0.79 + sheet.scale.y * 1.16; // AI-GENERATED
    ledMat.color.set(u === 1 ? '#b8d393' : Math.floor(t / 180) % 2 ? '#f2d391' : '#8b9d67'); // AI-GENERATED
  } // AI-GENERATED
  function pickPaper(raycaster) { // AI-GENERATED
    if (busy || !sheet.visible || !currentJob || disposed) return null; // AI-GENERATED
    printer.updateWorldMatrix(true, true); // AI-GENERATED
    return raycaster.intersectObject(sheet, false).length ? { ...currentJob } : null; // AI-GENERATED
  } // AI-GENERATED
  function dispose() { // AI-GENERATED
    if (disposed) return; // AI-GENERATED
    disposed = true; // AI-GENERATED
    clearTimeout(downloadTimer); // AI-GENERATED
    pendingReject?.(new Error('Printer disposed')); // AI-GENERATED
    const geometries = new Set(), materials = new Set(); // AI-GENERATED
    printer.traverse(o => { if (o.geometry) geometries.add(o.geometry); if (o.material) materials.add(o.material); }); // AI-GENERATED
    geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); tex.dispose(); // AI-GENERATED
    printer.removeFromParent(); // AI-GENERATED
  } // AI-GENERATED
  return { group: printer, sheet, print, update, pickPaper, downloadPDF, dispose, get busy() { return busy; }, get job() { return currentJob ? { ...currentJob } : null; } }; // AI-GENERATED
} // AI-GENERATED
