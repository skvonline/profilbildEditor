(() => {
  const canvas = document.getElementById('profile-preview');
  const context = canvas.getContext('2d');
  const photoInput = document.getElementById('profile-photo');
  const text = document.getElementById('profile-text');
  const crop = document.getElementById('profile-crop');
  const zoom = document.getElementById('profile-zoom');
  const horizontal = document.getElementById('profile-x');
  const vertical = document.getElementById('profile-y');
  const download = document.getElementById('profile-download');
  const status = document.getElementById('profile-status');
  const brush = new Image();
  const letteringFont = '124px "Sriracha", cursive';
  let photo;
  let loadingPhoto = false;
  let loadingFont = false;
  let brushReady = false;
  let selection = 0;
  let fontRequest = 0;

  function draw() {
    const size = canvas.width;
    context.fillStyle = '#e8efff';
    context.fillRect(0, 0, size, size);

    if (photo) {
      const scale = Math.max(size / photo.naturalWidth, size / photo.naturalHeight)
        * zoom.valueAsNumber;
      const width = photo.naturalWidth * scale;
      const height = photo.naturalHeight * scale;
      const extraWidth = Math.max(0, width - size);
      const extraHeight = Math.max(0, height - size);
      horizontal.disabled = extraWidth < 1;
      vertical.disabled = extraHeight < 1;
      const x = -extraWidth * (100 - horizontal.valueAsNumber) / 200;
      const y = -extraHeight * (100 - vertical.valueAsNumber) / 200;
      context.drawImage(photo, x, y, width, height);
    }

    drawCurvedLabel(size / 2);
  }

  function drawCurvedLabel(center) {
    const radius = center - 66;
    const longLabel = text.value === '#ichBinEinSandorianer';
    const middleAngle = longLabel ? 1.95 : 2.19;
    const halfSweep = longLabel ? 0.96 : Math.PI - middleAngle - 0.045;
    context.font = letteringFont;
    const letters = [...text.value].map((letter) => ({
      letter,
      width: context.measureText(letter).width,
    }));
    const naturalWidth = letters.reduce((width, letter) => width + letter.width, 0);
    const maxWidth = 2 * radius * halfSweep;
    const letterScale = Math.min(1, maxWidth / naturalWidth);
    const textWidth = naturalWidth * letterScale;
    // Keep the upper tip clear of the horizontal edge of the brush mask.
    const sweep = textWidth / radius;
    const startAngle = Math.min(middleAngle + sweep / 2, 2.91);
    const endAngle = startAngle - sweep;

    context.save();
    drawBrushStroke(center, radius, startAngle, endAngle);

    context.fillStyle = '#fff';
    context.strokeStyle = 'rgba(7, 26, 91, 0.62)';
    context.lineWidth = 3;
    context.lineJoin = 'round';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let angle = startAngle;
    for (const { letter, width } of letters) {
      const advance = width * letterScale / radius;
      const letterAngle = angle - advance / 2;
      context.save();
      context.translate(center + radius * Math.cos(letterAngle), center + radius * Math.sin(letterAngle));
      context.rotate(letterAngle - Math.PI / 2);
      context.scale(letterScale, 1);
      context.strokeText(letter, 0, 0);
      context.fillText(letter, 0, 0);
      context.restore();
      angle -= advance;
    }
    context.restore();
  }

  function drawBrushStroke(center, radius, startAngle, endAngle) {
    if (!brushReady) return;

    const outerRadius = center;
    const innerRadius = 2 * radius - outerRadius;
    const brushStart = Math.min(startAngle + 0.075, 2.98);
    const brushEnd = endAngle - 0.075;
    const lastX = center + radius * Math.cos(brushEnd);
    const left = Math.floor(center + outerRadius * Math.cos(brushStart) - 24);
    const right = Math.ceil(lastX + 56);
    const width = right - left;
    const sourceLeft = brush.naturalWidth * 0.15;
    const sourceWidth = brush.naturalWidth * 0.68;
    const upperTip = radius * Math.sin(brushStart) - 74;

    context.save();
    context.globalAlpha = 0.94;
    context.beginPath();
    context.arc(center, center, outerRadius, 0, Math.PI);
    context.arc(center, center, innerRadius, Math.PI, 0, true);
    context.closePath();
    context.clip();

    // Bend the placement of the texture while keeping its bristle marks vertical.
    for (let x = left; x < right; x += 2) {
      const strip = Math.min(2, right - x);
      const stripCenter = x + strip / 2;
      const arcX = stripCenter - center;
      const outerY = Math.sqrt(Math.max(0, outerRadius ** 2 - arcX ** 2));
      const innerY = Math.sqrt(Math.max(0, innerRadius ** 2 - arcX ** 2));
      // Stagger the upper bristle tips so the start does not read as a straight cut.
      const tipOffset = stripCenter - left;
      const fray = 17 * Math.cos(tipOffset / 37)
        + 7 * Math.sin(tipOffset / 8) + 4 * Math.sin(tipOffset / 3);
      const innerEdge = innerY - 24;
      const frayedEdge = upperTip + fray;
      // Blend the two contours so the upper tip has no abrupt corner.
      const difference = innerEdge - frayedEdge;
      const top = center + (innerEdge + frayedEdge + Math.hypot(difference, 28)) / 2;
      const bottom = center + outerY + 28;
      if (bottom <= top) continue;
      context.drawImage(brush,
        sourceLeft + sourceWidth * (x - left) / width, 0,
        sourceWidth * strip / width, brush.naturalHeight,
        x, top, strip, bottom - top);
    }
    context.restore();
  }

  function updateDownload() {
    download.disabled = !photo || !brushReady || loadingPhoto || loadingFont;
  }

  brush.addEventListener('load', () => {
    brushReady = true;
    draw();
    updateDownload();
  });
  brush.addEventListener('error', () => {
    status.textContent = 'Die Pinseltextur konnte nicht geladen werden. Bitte lade die Seite neu.';
  });
  brush.src = './assets/pinselstrich.png';

  photoInput.addEventListener('change', async () => {
    const file = photoInput.files[0];
    if (!file) return;

    const currentSelection = ++selection;
    loadingPhoto = true;
    updateDownload();
    status.textContent = '';
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (currentSelection !== selection) return;

      photo = image;
      zoom.value = '1';
      horizontal.value = '0';
      vertical.value = '0';
      crop.disabled = false;
      draw();
    } catch {
      if (currentSelection !== selection) return;

      photoInput.value = '';
      status.textContent = 'Dieses Foto konnte nicht geöffnet werden. Wähle eine JPG- oder PNG-Datei.';
    } finally {
      URL.revokeObjectURL(url);
      if (currentSelection === selection) {
        loadingPhoto = false;
        updateDownload();
      }
    }
  });

  async function refreshLettering() {
    const request = ++fontRequest;
    loadingFont = true;
    updateDownload();
    draw();
    try {
      await document.fonts.load(letteringFont, text.value);
    } catch (error) {
      console.warn('Schriftart konnte nicht geladen werden.', error);
    } finally {
      if (request === fontRequest) {
        loadingFont = false;
        draw();
        updateDownload();
      }
    }
  }

  text.addEventListener('change', refreshLettering);
  crop.addEventListener('input', draw);
  download.addEventListener('click', () => {
    status.textContent = '';
    canvas.toBlob((blob) => {
      if (!blob) {
        status.textContent = 'Das Profilbild konnte nicht gespeichert werden.';
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'skv-profilbild.png';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });

  refreshLettering();
})();
