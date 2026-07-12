/**
 * 20단계 위저드 컨트롤러.
 * 서버 없이 동작하며, 모든 데이터는 이 브라우저(localStorage + IndexedDB)에만 저장된다.
 */

let state = Storage.loadState();
let currentFiles = []; // 현재 화면에 표시 중인 단계의 업로드 파일 캐시
let saveTimer = null;

const el = {
  stepList: document.getElementById('stepList'),
  stepSource: document.getElementById('stepSource'),
  stepTitle: document.getElementById('stepTitle'),
  stepGuide: document.getElementById('stepGuide'),
  stepForm: document.getElementById('stepForm'),
  fileSection: document.getElementById('fileSection'),
  fileLabel: document.getElementById('fileLabel'),
  fileInput: document.getElementById('fileInput'),
  fileList: document.getElementById('fileList'),
  checkpointSection: document.getElementById('checkpointSection'),
  checkpointText: document.getElementById('checkpointText'),
  checkpointBtn: document.getElementById('checkpointBtn'),
  prevBtn: document.getElementById('prevBtn'),
  completeBtn: document.getElementById('completeBtn'),
  validationHint: document.getElementById('validationHint'),
  progressFill: document.getElementById('progressFill'),
  projectLabel: document.getElementById('projectLabel'),
  resetBtn: document.getElementById('resetBtn'),
  toast: document.getElementById('toast'),
};

// ---------------- 유틸 ----------------

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function sanitizeFilename(str) {
  return String(str ?? '').trim().replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_') || 'untitled';
}

function formatBytes(bytes) {
  if (!bytes) return '0KB';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(i === 0 ? 0 : 1)}${units[i]}`;
}

function toast(msg) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(el.toast._t);
  el.toast._t = setTimeout(() => { el.toast.hidden = true; }, 3200);
}

function getStep(id) {
  return STEPS.find((s) => s.id === id);
}

function projectMeta() {
  const f = state.formData[1] || {};
  return {
    sellerName: f.sellerName || '',
    broadcastDate: f.broadcastDate || '',
    conceptName: f.conceptName || '',
  };
}

function projectFileBase() {
  const p = projectMeta();
  const parts = [p.sellerName, p.broadcastDate, p.conceptName].map(sanitizeFilename).filter(Boolean);
  return parts.length ? parts.join('_') : '프로젝트';
}

function persist() {
  Storage.saveState(state);
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 250);
}

function maxUnlockedStep() {
  const completed = state.completedSteps;
  const maxDone = completed.length ? Math.max(...completed) : 0;
  return Math.min(20, maxDone + 1);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// ---------------- 검증 ----------------

function validateStep(step) {
  const data = state.formData[step.id] || {};
  const missing = [];
  (step.fields || []).forEach((f) => {
    if (f.required && !String(data[f.id] ?? '').trim()) missing.push(f.label);
  });
  if (step.fileUpload?.required && currentFiles.length === 0) {
    missing.push(step.fileUpload.label);
  }
  return { valid: missing.length === 0, missing };
}

// ---------------- 렌더링: 사이드바 ----------------

function renderSidebar() {
  const unlocked = maxUnlockedStep();
  el.stepList.innerHTML = '';
  STEPS.forEach((step) => {
    const done = state.completedSteps.includes(step.id);
    const locked = step.id > unlocked;
    const active = step.id === state.currentStep;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = [
      'step-item',
      done ? 'done' : '',
      active ? 'active' : '',
      locked ? 'locked' : '',
      step.checkpoint ? 'checkpoint' : '',
    ].filter(Boolean).join(' ');
    btn.disabled = locked;
    btn.innerHTML = `
      <span class="step-num">${done ? '✓' : step.id}</span>
      <span class="step-item-title">${escapeHtml(step.title)}</span>
      ${step.checkpoint ? '<span class="step-item-flag">다운로드</span>' : ''}
      ${step.final ? '<span class="step-item-flag">최종</span>' : ''}
    `;
    btn.addEventListener('click', () => {
      if (locked) return;
      state.currentStep = step.id;
      persist();
      renderStep(step.id);
      renderSidebar();
    });
    el.stepList.appendChild(btn);
  });

  const pct = Math.round((state.completedSteps.length / 20) * 100);
  el.progressFill.style.width = `${pct}%`;

  const p = projectMeta();
  el.projectLabel.textContent = p.sellerName
    ? `${p.sellerName} · ${p.broadcastDate || '날짜 미정'} · ${p.conceptName || '컨셉 미정'} (${state.completedSteps.length}/20 완료)`
    : `${state.completedSteps.length}/20 단계 완료`;
}

// ---------------- 렌더링: 필드 폼 ----------------

function fieldInputHtml(step, field) {
  const value = (state.formData[step.id] || {})[field.id] ?? '';
  const commonId = `field-${step.id}-${field.id}`;
  const req = field.required ? '<span class="required-mark">*</span>' : '';

  let inputHtml;
  if (field.type === 'textarea') {
    inputHtml = `<textarea id="${commonId}" data-field="${field.id}" placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(value)}</textarea>`;
  } else if (field.type === 'select') {
    const opts = field.options.map((o) => `<option value="${escapeHtml(o)}" ${o === value ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('');
    inputHtml = `<select id="${commonId}" data-field="${field.id}"><option value="">선택하세요</option>${opts}</select>`;
  } else {
    inputHtml = `<input type="${field.type}" id="${commonId}" data-field="${field.id}" value="${escapeHtml(value)}" placeholder="${escapeHtml(field.placeholder || '')}" />`;
  }

  return `<div class="field">
    <label for="${commonId}">${escapeHtml(field.label)}${req}</label>
    ${inputHtml}
  </div>`;
}

async function renderFileList(stepId) {
  currentFiles = await Storage.getFilesByStep(stepId);
  el.fileList.innerHTML = '';
  currentFiles.forEach((f) => {
    const li = document.createElement('li');
    const objUrl = URL.createObjectURL(f.blob);
    li.innerHTML = `
      <span><a href="${objUrl}" target="_blank" rel="noopener">${escapeHtml(f.name)}</a><span class="file-meta">${formatBytes(f.size)}</span></span>
      <button type="button" class="file-remove">삭제</button>
    `;
    li.querySelector('.file-remove').addEventListener('click', async () => {
      await Storage.deleteFile(f.fileId);
      await renderFileList(stepId);
      updateValidationUI(getStep(stepId));
    });
    el.fileList.appendChild(li);
  });
}

function updateValidationUI(step) {
  const { valid, missing } = validateStep(step);
  el.validationHint.textContent = valid ? '' : `필요: ${missing.join(', ')}`;
  el.completeBtn.disabled = !valid;
  return valid;
}

async function renderStep(stepId) {
  const step = getStep(stepId);
  state.currentStep = stepId;

  el.stepSource.textContent = `${step.id} / 20 · ${step.source}`;
  el.stepTitle.textContent = step.title;
  el.stepGuide.innerHTML = step.guide;

  el.stepForm.innerHTML = (step.fields || []).map((f) => fieldInputHtml(step, f)).join('');
  el.stepForm.querySelectorAll('[data-field]').forEach((input) => {
    const evt = input.tagName === 'SELECT' ? 'change' : 'input';
    input.addEventListener(evt, () => {
      state.formData[step.id] = state.formData[step.id] || {};
      state.formData[step.id][input.dataset.field] = input.value;
      scheduleSave();
      updateValidationUI(step);
      if (step.id === 1) renderSidebar(); // 프로젝트 라벨 즉시 반영
    });
  });

  if (step.fileUpload) {
    el.fileSection.hidden = false;
    el.fileLabel.textContent = `${step.fileUpload.label}${step.fileUpload.required ? ' *' : ''}`;
    el.fileInput.multiple = step.fileUpload.multiple !== false;
    await renderFileList(step.id);
  } else {
    el.fileSection.hidden = true;
    currentFiles = [];
  }

  if (step.checkpoint) {
    el.checkpointSection.hidden = false;
    el.checkpointText.innerHTML = `이 단계까지 승인되면 <b>${step.checkpoint.bundleFrom}~${step.checkpoint.bundleTo}단계</b>의 모든 입력내용과 업로드 파일을 압축해서 받을 수 있습니다.`;
    el.checkpointBtn.textContent = step.checkpoint.label;
    el.checkpointBtn.onclick = () => generateBundleZip(step.checkpoint.bundleFrom, step.checkpoint.bundleTo, step.checkpoint.label);
  } else {
    el.checkpointSection.hidden = true;
  }

  el.prevBtn.disabled = step.id === 1;
  el.completeBtn.textContent = state.completedSteps.includes(step.id)
    ? (step.completeLabel ? `${step.completeLabel} (다시 저장)` : '다시 저장')
    : (step.completeLabel || '완료');

  updateValidationUI(step);
}

// ---------------- 파일 업로드 ----------------

el.fileInput.addEventListener('change', async () => {
  const step = getStep(state.currentStep);
  const files = Array.from(el.fileInput.files || []);
  if (!files.length) return;

  if (step.fileUpload.multiple === false) {
    for (const f of currentFiles) await Storage.deleteFile(f.fileId);
  }
  for (const file of files) {
    await Storage.addFile(step.id, file);
  }
  el.fileInput.value = '';
  await renderFileList(step.id);
  updateValidationUI(step);
  toast('파일이 업로드되었습니다.');
});

// ---------------- 네비게이션 ----------------

el.prevBtn.addEventListener('click', () => {
  if (state.currentStep > 1) {
    persist();
    renderStep(state.currentStep - 1);
    renderSidebar();
  }
});

el.completeBtn.addEventListener('click', async () => {
  const step = getStep(state.currentStep);
  if (!updateValidationUI(step)) return;

  if (!state.completedSteps.includes(step.id)) {
    state.completedSteps.push(step.id);
  }
  persist();
  renderSidebar();

  if (step.final) {
    await generateFinalZip();
    toast('최종 기획서 + 홍보물 ZIP 다운로드가 시작되었습니다.');
    renderStep(step.id);
    return;
  }

  toast(`${step.id}단계 완료. 다음 단계로 이동합니다.`);
  if (step.id < 20) {
    await renderStep(step.id + 1);
    renderSidebar();
  }
});

el.resetBtn.addEventListener('click', async () => {
  if (!confirm('현재 프로젝트의 모든 입력값과 업로드 파일이 삭제됩니다. 계속할까요?')) return;
  Storage.clearState();
  await Storage.clearAllFiles();
  state = Storage.loadState();
  await renderStep(1);
  renderSidebar();
  toast('새 프로젝트로 초기화되었습니다.');
});

// ---------------- ZIP 생성 ----------------

function buildSummaryText(fromId, toId) {
  const p = projectMeta();
  const lines = [];
  lines.push(`프로젝트: ${p.sellerName} / ${p.broadcastDate} / ${p.conceptName}`);
  lines.push(`생성 시각: ${new Date().toLocaleString('ko-KR')}`);
  lines.push('');
  for (let id = fromId; id <= toId; id++) {
    const step = getStep(id);
    lines.push(`## ${id}. ${step.title} (${step.source})`);
    const data = state.formData[id] || {};
    (step.fields || []).forEach((f) => {
      lines.push(`- ${f.label}: ${data[f.id] || '(미입력)'}`);
    });
    lines.push('');
  }
  return lines.join('\n');
}

async function generateBundleZip(fromId, toId, purposeLabel) {
  toast('압축파일을 만드는 중입니다...');
  const zip = new JSZip();
  zip.file(`요약_${purposeLabel}.txt`, buildSummaryText(fromId, toId));

  for (let id = fromId; id <= toId; id++) {
    const step = getStep(id);
    const files = await Storage.getFilesByStep(id);
    if (files.length) {
      const folder = zip.folder(`${String(id).padStart(2, '0')}_${sanitizeFilename(step.title)}`);
      files.forEach((f) => folder.file(f.name, f.blob));
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${projectFileBase()}_${sanitizeFilename(purposeLabel)}.zip`);
  toast('압축파일 다운로드가 시작되었습니다.');
}

function buildFinalReportHtml() {
  const p = projectMeta();
  const sections = STEPS.map((step) => {
    const data = state.formData[step.id] || {};
    const fieldsHtml = (step.fields || []).map((f) => `
      <tr><th>${escapeHtml(f.label)}</th><td>${escapeHtml(data[f.id] || '(미입력)').replace(/\n/g, '<br>')}</td></tr>
    `).join('');
    return `
      <section class="rpt-step">
        <h2>${step.id}. ${escapeHtml(step.title)} <small>${escapeHtml(step.source)}</small></h2>
        <table>${fieldsHtml}</table>
      </section>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><title>${escapeHtml(projectFileBase())} 기획서</title>
<style>
  body { font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif; max-width: 900px; margin: 40px auto; color: #1c2130; line-height: 1.6; padding: 0 20px; }
  h1 { font-size: 26px; }
  .cover { border-bottom: 3px solid #3454d1; padding-bottom: 16px; margin-bottom: 30px; }
  .cover p { color: #667085; }
  .rpt-step { margin-bottom: 28px; page-break-inside: avoid; }
  .rpt-step h2 { font-size: 17px; border-left: 4px solid #3454d1; padding-left: 10px; }
  .rpt-step h2 small { color: #667085; font-weight: 400; font-size: 12px; margin-left: 8px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #e2e5ec; padding: 8px 10px; font-size: 13.5px; vertical-align: top; text-align: left; }
  th { width: 200px; background: #f7f8fc; }
</style></head>
<body>
  <div class="cover">
    <h1>${escapeHtml(p.conceptName || '방송')} 기획서</h1>
    <p>셀러: ${escapeHtml(p.sellerName)} · 방송예정일: ${escapeHtml(p.broadcastDate)} · 생성: ${new Date().toLocaleString('ko-KR')}</p>
  </div>
  ${sections}
</body></html>`;
}

async function generateFinalZip() {
  toast('최종 기획서와 홍보물을 정리하는 중입니다...');
  const zip = new JSZip();
  zip.file('기획서.html', buildFinalReportHtml());
  zip.file('기획서_요약.txt', buildSummaryText(1, 20));

  const promoFolder = zip.folder('홍보물');
  const rawFolder = zip.folder('단계별_원본자료');

  for (const step of STEPS) {
    const files = await Storage.getFilesByStep(step.id);
    if (!files.length) continue;
    const stepFolder = rawFolder.folder(`${String(step.id).padStart(2, '0')}_${sanitizeFilename(step.title)}`);
    files.forEach((f) => {
      stepFolder.file(f.name, f.blob);
      if (step.fileUpload?.promo) {
        promoFolder.file(`${String(step.id).padStart(2, '0')}_${f.name}`, f.blob);
      }
    });
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${projectFileBase()}_기획서_최종.zip`);
}

// ---------------- 초기화 ----------------

(async function init() {
  const start = Math.min(state.currentStep || 1, maxUnlockedStep());
  await renderStep(start);
  renderSidebar();
})();
