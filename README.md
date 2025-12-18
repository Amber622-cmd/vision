# Expression Music Player

只关注人物表情的音乐播放器：将照片交给 Google Cloud Vision 的人脸检测，识别主导的 emotion（joy、sorrow、anger、surprise、neutral 等），再从本地 `public/music/` 目录中播放对应的 `.mp3`。

## Setup

1. From the `vision/` directory install dependencies:
   ```bash
   npm install
   ```
2. Point to your Google service account key before running the app:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="$PWD/key/music-face-key.json"
   ```
   (Alternatively, load the same value from a `.env` file and pass it through `google-auth-library`.)

## Running locally

```bash
npm start
```

The server listens on `http://localhost:3000`. Open that URL in your browser, upload a photo, and the expression-driven interface will show which face emotion was detected and update the track automatically.

## 表情映射说明

`server.js` 只调用 `faceDetection`，在 joy、sorrow、anger、surprise 与 neutral 五种情绪之间判断 dominant 值（likelihood ≥ POSSIBLE 才会触发对应 emotion）。情绪和对应的 `track.url` 统一写在 `emotionTrackMap` 中，音乐文件放在 `public/music/`，例如 joy 对应 `happy_vibes.mp3`、sorrow 对应 `sad_melancholic.mp3`。若无法识别到任何高置信度结果，则回退到 `neutral` 或 `default`（`calm_background.mp3`），保证播放器始终有输出。

要新增表情，只需要在 `emotionTrackMap` 添加新的 `key`（例如 `relaxed`、`excited`），并把对应的本地 `/music/*.mp3` path 写进去。Express 已经对 `public/` 开启静态服务，所以前端可以直接访问 `/music/your-song.mp3`。

## Deployment notes

- Keep `key/music-face-key.json` in a secure secret store (Cloud Run secret, Vercel environment variable, etc.) and never commit it to version control.
- Serve the app over HTTPS and funnel uploads through the backend to avoid leaking credentials in the browser.
- Extend the Vision response handling (e.g., face/emotion detection) if you want to show richer insights on the frontend.