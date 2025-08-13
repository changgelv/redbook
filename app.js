const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const textInput = document.getElementById('textInput');
const fontFamily = document.getElementById('fontFamily');
const fontSize = document.getElementById('fontSize');
const fontSizeVal = document.getElementById('fontSizeVal');
const fontColor = document.getElementById('fontColor');
const textAlignSel = document.getElementById('textAlign');
const lineHeight = document.getElementById('lineHeight');
const lineHeightVal = document.getElementById('lineHeightVal');
const paddingX = document.getElementById('paddingX');
const paddingXVal = document.getElementById('paddingXVal');
const sizePreset = document.getElementById('sizePreset');
const bgColor = document.getElementById('bgColor');
const bgThumbs = document.getElementById('bgThumbs');
const bgUpload = document.getElementById('bgUpload');
const clearBg = document.getElementById('clearBg');
const downloadBtn = document.getElementById('downloadBtn');

let bgImage = null; // HTMLImageElement or null
let bgImageUrl = null;

// helpers
function setCanvasSize(preset) {
  const [w, h] = preset.split('x').map(Number);
  canvas.width = w;
  canvas.height = h;
}

function wrapText(text, maxWidth) {
  const words = text.replace(/\r/g,'').split('\n').map(line => line.split(' '));
  const lines = [];
  for (const wordArr of words) {
    let line = '';
    for (const word of wordArr) {
      const test = line ? line + ' ' + word : word;
      const width = ctx.measureText(test).width;
      if (width <= maxWidth) {
        line = test;
      } else {
        if (line) lines.push(line);
        // If single word longer than maxWidth, hard-break
        let chunk = word;
        while (ctx.measureText(chunk).width > maxWidth && chunk.length > 1) {
          let i = chunk.length - 1;
          while (i > 0 && ctx.measureText(chunk.slice(0, i)).width > maxWidth) i--;
          lines.push(chunk.slice(0, i));
          chunk = chunk.slice(i);
        }
        line = chunk;
      }
    }
    lines.push(line);
  }
  return lines;
}

function draw() {
  // background color
  ctx.fillStyle = bgColor.value || '#ffffff';
  ctx.fillRect(0,0,canvas.width, canvas.height);

  // background image
  if (bgImage) {
    // cover mode
    const imgW = bgImage.naturalWidth;
    const imgH = bgImage.naturalHeight;
    const ratio = Math.max(canvas.width / imgW, canvas.height / imgH);
    const newW = imgW * ratio;
    const newH = imgH * ratio;
    const dx = (canvas.width - newW) / 2;
    const dy = (canvas.height - newH) / 2;
    ctx.drawImage(bgImage, dx, dy, newW, newH);
  }

  // text
  const size = parseInt(fontSize.value, 10);
  const lh = parseFloat(lineHeight.value);
  const padX = parseInt(paddingX.value, 10);
  ctx.fillStyle = fontColor.value;
  ctx.textAlign = textAlignSel.value;
  ctx.textBaseline = 'top';
  ctx.font = `${size}px ${fontFamily.value}`;

  // compute text area
  const maxTextWidth = canvas.width - padX * 2;
  const lines = wrapText(textInput.value || '在这里输入你的文案', maxTextWidth);
  const lineHeightPx = size * lh;
  const totalHeight = lines.length * lineHeightPx;

  let x;
  if (ctx.textAlign === 'left') x = padX;
  else if (ctx.textAlign === 'right') x = canvas.width - padX;
  else x = canvas.width / 2;

  let y = (canvas.height - totalHeight) / 2; // vertically center

  for (const line of lines) {
    ctx.fillText(line, x, y);
    y += lineHeightPx;
  }
}

// events
fontSize.addEventListener('input', () => { fontSizeVal.textContent = fontSize.value; draw(); });
lineHeight.addEventListener('input', () => { lineHeightVal.textContent = lineHeight.value; draw(); });
paddingX.addEventListener('input', () => { paddingXVal.textContent = paddingX.value; draw(); });
fontFamily.addEventListener('change', draw);
fontColor.addEventListener('input', draw);
textAlignSel.addEventListener('change', draw);
textInput.addEventListener('input', draw);
bgColor.addEventListener('input', draw);

sizePreset.addEventListener('change', () => {
  setCanvasSize(sizePreset.value);
  draw();
});

bgThumbs.addEventListener('click', (e) => {
  const target = e.target;
  if (target.tagName.toLowerCase() === 'img') {
    [...bgThumbs.querySelectorAll('img')].forEach(img => img.classList.remove('active'));
    target.classList.add('active');
    const path = target.dataset.path;
    const img = new Image();
    img.onload = () => { bgImage = img; bgImageUrl = path; draw(); };
    img.src = path + '?v=' + Date.now();
  }
});

bgUpload.addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => { bgImage = img; bgImageUrl = reader.result; draw(); };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

clearBg.addEventListener('click', () => {
  bgImage = null; bgImageUrl = null;
  [...bgThumbs.querySelectorAll('img')].forEach(img => img.classList.remove('active'));
  draw();
});

downloadBtn.addEventListener('click', () => {
  // create a temp link to download
  const link = document.createElement('a');
  link.download = 'poster.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// init
setCanvasSize(sizePreset.value);
fontSizeVal.textContent = fontSize.value;
lineHeightVal.textContent = lineHeight.value;
paddingXVal.textContent = paddingX.value;
textInput.value = '给生活加点“排版魔法”\\n这是一段示例文案：\\n支持换行、背景、对齐与导出';
draw();
