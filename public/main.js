const form = document.getElementById('upload-form');
const statusText = document.getElementById('status');
const trackDetails = document.getElementById('track-details');
const trackPlayer = document.getElementById('track-player');
const dropArea = document.querySelector('.drop-area');
const photoInput = form.elements.photo;
const expressionNameEl = document.getElementById('expression-name');
const expressionLikelihoodEl = document.getElementById('expression-likelihood');
const facesCountEl = document.getElementById('faces-count');

function updateDropHover(active) {
  if (!dropArea) return;
  dropArea.classList.toggle('dragover', active);
}

function bindDropHandlers() {
  if (!dropArea) return;
  ['dragenter', 'dragover'].forEach((eventName) => {
    dropArea.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      updateDropHover(true);
    });
  });

  ['dragleave', 'drop'].forEach((eventName) => {
    dropArea.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      updateDropHover(false);
    });
  });

  dropArea.addEventListener('drop', (event) => {
    const droppedFiles = event.dataTransfer.files;
    if (droppedFiles.length) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(droppedFiles[0]);
      photoInput.files = dataTransfer.files;
      statusText.textContent = '画像が選択されました。ボタンを押して解析を開始してください。';
    }
  });

  dropArea.addEventListener('click', () => {
    photoInput.click();
  });
}

bindDropHandlers();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const [file] = photoInput.files;
  if (!file) {
    statusText.textContent = 'Please select a photo before submitting.';
    return;
  }

  statusText.textContent = 'Analyzing the image, please wait…';
  trackDetails.textContent = 'マッチする音楽を読み込んでいます…';

  const formData = new FormData();
  formData.append('photo', file);

  try {
    const response = await fetch('/analyze', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('识别失败');
    }

    const { expression, likelihood, facesDetected, track } = await response.json();
    const friendlyExpression = expression ? expression.charAt(0).toUpperCase() + expression.slice(1) : 'Neutral';
    expressionNameEl.textContent = `Expression: ${friendlyExpression}`;
    expressionLikelihoodEl.textContent = `Likelihood: ${likelihood}`;
    facesCountEl.textContent = facesDetected ? `Faces detected: ${facesDetected}` : 'No faces detected';
    statusText.textContent = 'Expression analyzed successfully.';

    trackDetails.textContent = `${track.title} — ${track.artist}`;
    const usingDefaultMusic = track.url && track.url.includes('calm_background.mp3');
    if (usingDefaultMusic) {
      statusText.textContent = 'No prominent expression detected; playing the default track.';
    }
    trackPlayer.src = track.url;
    trackPlayer.load();
    await trackPlayer.play().catch(() => {
      statusText.textContent += ' (tap Play to resume)';
    });
  } catch (error) {
    console.error(error);
    statusText.textContent = 'Analysis failed, please try again later.';
    trackDetails.textContent = 'Upload another photo to retry.';
  }
});
