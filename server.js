const express = require('express');
const path = require('path');
const multer = require('multer');
const cors = require('cors');
const {ImageAnnotatorClient} = require('@google-cloud/vision');

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024 }
});
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Missing GOOGLE_APPLICATION_CREDENTIALS environment variable.');
  process.exit(1);
}
const client = new ImageAnnotatorClient();

console.log('Initializing Google Cloud Vision client...');

const emotionTrackMap = {
  joy: {
    title: 'Happy Vibes',
    artist: 'Local Collection',
    url: '/music/happy_vibes.mp3'
  },
  sorrow: {
    title: 'Melancholy Rain',
    artist: 'Local Collection',
    url: '/music/sad_melancholic.mp3'
  },
  anger: {
    title: 'Pulse Drive',
    artist: 'Local Collection',
    url: '/music/pulse_drive.mp3'
  },
  surprise: {
    title: 'Unexpected Glow',
    artist: 'Local Collection',
    url: '/music/unexpected_glow.mp3'
  },
  neutral: {
    title: 'Quiet Mind',
    artist: 'Local Collection',
    url: '/music/calm_background.mp3'
  },
  default: {
    title: 'Calm Background (Local)',
    artist: 'Local Collection',
    url: '/music/calm_background.mp3'
  }
};

const LIKELIHOOD_SCORES = {
  UNKNOWN: 0,
  VERY_UNLIKELY: 1,
  UNLIKELY: 2,
  POSSIBLE: 3,
  LIKELY: 4,
  VERY_LIKELY: 5
};

const EMOTION_FIELDS = {
  joy: 'joyLikelihood',
  sorrow: 'sorrowLikelihood',
  anger: 'angerLikelihood',
  surprise: 'surpriseLikelihood',
  headwear: 'headwearLikelihood',
  underExposed: 'underExposedLikelihood',
  blurred: 'blurredLikelihood'
};

function detectDominantEmotion(faces = []) {
  let best = { emotion: null, score: 0, likelihood: 'UNKNOWN' };
  faces.forEach((face) => {
    Object.entries(EMOTION_FIELDS).forEach(([emotion, field]) => {
      const rawLikelihood = face[field];
      const score = LIKELIHOOD_SCORES[rawLikelihood] || 0;
      if (score > best.score && score >= LIKELIHOOD_SCORES.POSSIBLE) {
        best = { emotion, score, likelihood: rawLikelihood || 'UNKNOWN' };
      }
    });
  });
  return best.emotion ? best : null;
}

function findBestTrack(emotionResult = null) {
  if (emotionResult && emotionTrackMap[emotionResult.emotion]) {
    return emotionTrackMap[emotionResult.emotion];
  }
  return emotionTrackMap.neutral || emotionTrackMap.default;
}

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/analyze', upload.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select an image file.' });
  }

  try {
    console.log('Received /analyze request with file size', req.file.size);
    const [faceResult] = await client.faceDetection({
      image: { content: req.file.buffer },
      maxResults: 5
    });

    const faces = faceResult?.faceAnnotations || [];
    const emotionResult = detectDominantEmotion(faces);
    const track = findBestTrack(emotionResult);
    const expressionName = emotionResult?.emotion || 'neutral';
    const likelihood = emotionResult?.likelihood || 'UNKNOWN';
    console.log('Detected expression', expressionName, likelihood, 'faces', faces.length);
    res.json({ expression: expressionName, likelihood, facesDetected: faces.length, track });
  } catch (error) {
    console.error('Vision API error:', error);
    res.status(500).json({ error: 'Unable to analyze the image. Please try again later.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});
