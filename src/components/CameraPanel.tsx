import { useEffect, useRef, useState } from "react";
import type { MutableRefObject, ReactElement } from "react";
import { calculateFaceMetrics, getTrackingState } from "../metrics";
import { drawFaceOverlay } from "../overlay/drawFaceOverlay";
import { createFaceLandmarker, detectFaceForVideo } from "../vision/faceLandmarker";
import type { FaceMetric, NormalizedPoint, OverlayOptions, TrackingState } from "../vision/landmarkTypes";

type CameraStatus = "idle" | "starting" | "running" | "error";
const DEFAULT_PREVIEW_ASPECT_RATIO = "16 / 9";

export function CameraPanel({
  options,
  blinkThreshold,
  onMetricsChange,
  onTrackingChange,
  onError,
}: {
  options: OverlayOptions;
  blinkThreshold: number;
  onMetricsChange: (metrics: FaceMetric[], landmarks: NormalizedPoint[], faceCount: number) => void;
  onTrackingChange: (state: TrackingState) => void;
  onError: (message: string | null) => void;
}): ReactElement {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const optionsRef = useRef(options);
  const blinkThresholdRef = useRef(blinkThreshold);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [previewAspectRatio, setPreviewAspectRatio] = useState(DEFAULT_PREVIEW_ASPECT_RATIO);
  const previewAspectRatioRef = useRef(DEFAULT_PREVIEW_ASPECT_RATIO);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    blinkThresholdRef.current = blinkThreshold;
  }, [blinkThreshold]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function startCamera(): Promise<void> {
    if (status === "starting" || status === "running") {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      return;
    }

    setStatus("starting");
    onError(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("This browser does not expose camera access through getUserMedia.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      updatePreviewAspectRatio(video, previewAspectRatioRef, setPreviewAspectRatio);

      const landmarker = await createFaceLandmarker();
      setStatus("running");

      const renderFrame = (): void => {
        updatePreviewAspectRatio(video, previewAspectRatioRef, setPreviewAspectRatio);
        const result = detectFaceForVideo(landmarker, video, performance.now());
        const faceCount = result.faceLandmarks.length;
        const trackingState = getTrackingState(faceCount);
        const landmarks = (result.faceLandmarks[0] ?? []) as NormalizedPoint[];
        const metrics = calculateFaceMetrics({
          landmarks,
          videoWidth: video.videoWidth,
          videoHeight: video.videoHeight,
          blinkThreshold: blinkThresholdRef.current,
          faceCount,
        });

        drawFaceOverlay({
          canvas,
          video,
          landmarks,
          metrics,
          options: optionsRef.current,
        });

        onTrackingChange(trackingState);
        onMetricsChange(metrics, landmarks, faceCount);
        frameRef.current = requestAnimationFrame(renderFrame);
      };

      frameRef.current = requestAnimationFrame(renderFrame);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setStatus("error");
      previewAspectRatioRef.current = DEFAULT_PREVIEW_ASPECT_RATIO;
      setPreviewAspectRatio(DEFAULT_PREVIEW_ASPECT_RATIO);
      onMetricsChange([], [], 0);
      onTrackingChange("no-face");
      onError(getFriendlyErrorMessage(error));
    }
  }

  return (
    <section className="camera-panel" aria-label="Camera preview">
      <div className="canvas-shell" style={{ aspectRatio: previewAspectRatio }}>
        <video ref={videoRef} muted playsInline className="source-video" />
        <canvas ref={canvasRef} className="overlay-canvas" />
        {status !== "running" ? (
          <div className="camera-placeholder">
            <p>{status === "starting" ? "Starting camera and loading model..." : "Camera preview"}</p>
          </div>
        ) : null}
      </div>

      <div className="camera-actions">
        <button type="button" className="primary-button" onClick={startCamera} disabled={status === "starting"}>
          {status === "running" ? "Camera running" : status === "starting" ? "Starting..." : "Start Camera"}
        </button>
      </div>
    </section>
  );
}

function updatePreviewAspectRatio(
  video: HTMLVideoElement,
  previewAspectRatioRef: MutableRefObject<string>,
  setPreviewAspectRatio: (aspectRatio: string) => void,
): void {
  const { videoWidth, videoHeight } = video;
  if (videoWidth === 0 || videoHeight === 0) {
    return;
  }

  const nextAspectRatio = `${videoWidth} / ${videoHeight}`;
  if (previewAspectRatioRef.current === nextAspectRatio) {
    return;
  }

  previewAspectRatioRef.current = nextAspectRatio;
  setPreviewAspectRatio(nextAspectRatio);
}

function getFriendlyErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("Permission denied") || message.includes("NotAllowedError")) {
    return "Camera permission was denied. Allow camera access in your browser settings and try again.";
  }

  if (message.includes("NotFoundError") || message.includes("Requested device not found")) {
    return "No camera was found. Connect a webcam or use a device with a camera.";
  }

  return message;
}
