import type { FaceMetric, NormalizedPoint, OverlayOptions } from "../vision/landmarkTypes";

const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10,
];
const LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33];
const RIGHT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398, 362];
const MOUTH = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185, 61];
const NOSE = [168, 6, 197, 195, 5, 4, 1, 19, 94, 2, 164];

const SPARSE_POINTS = [
  1, 4, 10, 13, 14, 33, 61, 93, 133, 145, 152, 159, 234, 263, 291, 323, 362, 374, 386, 454,
];

export function drawFaceOverlay({
  canvas,
  video,
  landmarks,
  metrics,
  options,
}: {
  canvas: HTMLCanvasElement;
  video: HTMLVideoElement;
  landmarks: NormalizedPoint[];
  metrics: FaceMetric[];
  options: OverlayOptions;
}): void {
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  const width = video.videoWidth;
  const height = video.videoHeight;
  if (width === 0 || height === 0) {
    return;
  }

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  context.clearRect(0, 0, width, height);
  context.save();
  context.drawImage(video, 0, 0, width, height);

  if (landmarks.length > 0) {
    if (options.showFaceMesh) {
      drawPolyline(context, landmarks, FACE_OVAL, width, height, "rgba(92, 225, 230, 0.9)", 2);
      drawPolyline(context, landmarks, LEFT_EYE, width, height, "rgba(255, 214, 102, 0.9)", 1.5);
      drawPolyline(context, landmarks, RIGHT_EYE, width, height, "rgba(255, 214, 102, 0.9)", 1.5);
      drawPolyline(context, landmarks, MOUTH, width, height, "rgba(255, 122, 122, 0.95)", 1.5);
      drawPolyline(context, landmarks, NOSE, width, height, "rgba(176, 150, 255, 0.85)", 1.5);
    }

    if (options.showDenseMeshPoints) {
      drawDensePoints(context, landmarks, width, height);
    }

    if (options.showSparsePoints) {
      drawPoints(context, landmarks, SPARSE_POINTS, width, height, options.showLandmarkIds);
    }

    if (options.showMetricLabels) {
      drawMetricLabels(context, metrics, width);
    }
  }

  context.restore();
}

function drawDensePoints(
  context: CanvasRenderingContext2D,
  landmarks: NormalizedPoint[],
  width: number,
  height: number,
): void {
  context.fillStyle = "rgba(110, 231, 216, 0.72)";

  landmarks.forEach((point) => {
    const x = point.x * width;
    const y = point.y * height;
    context.beginPath();
    context.arc(x, y, 1.35, 0, Math.PI * 2);
    context.fill();
  });
}

function drawPolyline(
  context: CanvasRenderingContext2D,
  landmarks: NormalizedPoint[],
  indices: number[],
  width: number,
  height: number,
  color: string,
  lineWidth: number,
): void {
  context.beginPath();
  indices.forEach((index, pointIndex) => {
    const point = landmarks[index];
    if (!point) {
      return;
    }

    const x = point.x * width;
    const y = point.y * height;
    if (pointIndex === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  });
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.stroke();
}

function drawPoints(
  context: CanvasRenderingContext2D,
  landmarks: NormalizedPoint[],
  indices: number[],
  width: number,
  height: number,
  showLandmarkIds: boolean,
): void {
  context.fillStyle = "rgba(255, 255, 255, 0.95)";
  context.strokeStyle = "rgba(12, 20, 32, 0.75)";
  context.lineWidth = 1;
  context.font = `${Math.max(10, Math.round(width * 0.012))}px system-ui, sans-serif`;
  context.textBaseline = "middle";

  indices.forEach((index) => {
    const point = landmarks[index];
    if (!point) {
      return;
    }

    const x = point.x * width;
    const y = point.y * height;
    context.beginPath();
    context.arc(x, y, 3, 0, Math.PI * 2);
    context.fill();
    context.stroke();

    if (showLandmarkIds) {
      const label = String(index);
      const labelX = x + 6;
      const labelY = y - 7;
      const measurement = context.measureText(label);
      context.fillStyle = "rgba(8, 13, 22, 0.72)";
      context.fillRect(labelX - 3, labelY - 7, measurement.width + 6, 14);
      context.fillStyle = "rgba(255, 255, 255, 0.94)";
      context.fillText(label, labelX, labelY);
      context.fillStyle = "rgba(255, 255, 255, 0.95)";
    }
  });
}

function drawMetricLabels(context: CanvasRenderingContext2D, metrics: FaceMetric[], width: number): void {
  const labels = metrics.slice(0, 4);
  const x = 16;
  let y = 22;

  context.font = `${Math.max(13, Math.round(width * 0.018))}px system-ui, sans-serif`;
  context.textBaseline = "middle";

  labels.forEach((metric) => {
    const text = `${metric.label}: ${metric.displayValue}`;
    const measurement = context.measureText(text);
    context.fillStyle = "rgba(8, 13, 22, 0.72)";
    context.fillRect(x - 8, y - 13, measurement.width + 16, 26);
    context.fillStyle = "rgba(255, 255, 255, 0.95)";
    context.fillText(text, x, y);
    y += 30;
  });
}
