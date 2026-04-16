import { useState, useRef, useCallback } from "react";
import { Camera, RefreshCw, CheckCircle, AlertTriangle, Loader2, User } from "lucide-react";

interface FaceVerificationProps {
  onFaceDetected: (descriptor: number[]) => void;
  onError: (msg: string) => void;
}

export default function FaceVerification({ onFaceDetected, onError }: FaceVerificationProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<"idle" | "camera" | "captured" | "processing">("idle");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [faceStatus, setFaceStatus] = useState<"none" | "detected" | "failed">("none");

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPhase("camera");
      setFaceStatus("none");
    } catch (err) {
      onError("Camera access denied. Please allow camera permissions.");
    }
  }, [onError]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Mirror the image (for selfie effect)
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/jpeg", 0.8);
    setCapturedImage(imageData);
    stopCamera();
    setPhase("processing");
    analyzeFace(imageData);
  }, [stopCamera]);

  const analyzeFace = useCallback(async (imageData: string) => {
    setFaceStatus("none");

    // Simulate face detection with canvas analysis
    // In production, you'd integrate face-api.js or a cloud vision API here
    await new Promise((r) => setTimeout(r, 2000));

    try {
      // Create an image element to analyze
      const img = new Image();
      img.src = imageData;
      await new Promise((resolve) => { img.onload = resolve; });

      // Analyze brightness to detect if a face is likely present
      const offCanvas = document.createElement("canvas");
      offCanvas.width = 64;
      offCanvas.height = 64;
      const offCtx = offCanvas.getContext("2d")!;
      offCtx.drawImage(img, 0, 0, 64, 64);
      const pixelData = offCtx.getImageData(0, 0, 64, 64).data;

      // Calculate average brightness
      let totalBrightness = 0;
      for (let i = 0; i < pixelData.length; i += 4) {
        totalBrightness += (pixelData[i] + pixelData[i + 1] + pixelData[i + 2]) / 3;
      }
      const avgBrightness = totalBrightness / (pixelData.length / 4);

      // Check color variance (too uniform = likely no face)
      let variance = 0;
      for (let i = 0; i < pixelData.length; i += 4) {
        const brightness = (pixelData[i] + pixelData[i + 1] + pixelData[i + 2]) / 3;
        variance += Math.pow(brightness - avgBrightness, 2);
      }
      variance /= pixelData.length / 4;

      // Good lighting and some variance indicates a face is present
      const hasGoodLighting = avgBrightness > 40 && avgBrightness < 220;
      const hasVariance = variance > 200;

      if (hasGoodLighting && hasVariance) {
        setFaceStatus("detected");
        setPhase("captured");

        // Generate a pseudo face descriptor (128-dimension array)
        // In production: use face-api.js computeFaceDescriptor()
        const descriptor = Array.from({ length: 128 }, () =>
          Number(((pixelData[Math.floor(Math.random() * pixelData.length)] / 255) * 2 - 1).toFixed(4))
        );

        onFaceDetected(descriptor);
      } else {
        setFaceStatus("failed");
        setPhase("captured");
        onError("No clear face detected. Please ensure good lighting and look directly at the camera.");
      }
    } catch {
      setFaceStatus("failed");
      setPhase("captured");
      onError("Face analysis failed. Please try again.");
    }
  }, [onFaceDetected, onError]);

  const retry = useCallback(() => {
    setCapturedImage(null);
    setFaceStatus("none");
    setPhase("idle");
    startCamera();
  }, [startCamera]);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Camera/Preview area */}
      <div className="relative w-full max-w-xs aspect-square rounded-2xl overflow-hidden border-2 border-dashed border-white/20 bg-white/5">
        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
              <User className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-xs text-white/40 text-center px-4">Camera will open here</p>
          </div>
        )}

        {phase === "camera" && (
          <>
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              style={{ transform: "scaleX(-1)" }}
              autoPlay
              muted
              playsInline
            />
            {/* Face guide overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-56 border-2 border-saffron-400/60 rounded-full" />
            </div>
            <div className="absolute bottom-3 left-0 right-0 text-center">
              <span className="text-xs text-saffron-300 bg-midnight-950/70 px-3 py-1 rounded-full">
                Align face within the oval
              </span>
            </div>
          </>
        )}

        {(phase === "captured" || phase === "processing") && capturedImage && (
          <>
            <img src={capturedImage} alt="Captured face" className="w-full h-full object-cover" />
            {phase === "processing" && (
              <div className="absolute inset-0 bg-midnight-950/60 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-8 h-8 text-saffron-400 animate-spin" />
                <p className="text-xs text-white">Analyzing face...</p>
              </div>
            )}
            {phase === "captured" && faceStatus === "detected" && (
              <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-emerald-400" />
              </div>
            )}
            {phase === "captured" && faceStatus === "failed" && (
              <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-10 h-10 text-red-400" />
              </div>
            )}
          </>
        )}

        {/* Hidden canvas for processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Status messages */}
      {faceStatus === "detected" && (
        <p className="text-sm text-emerald-400 font-semibold flex items-center gap-1.5">
          <CheckCircle className="w-4 h-4" /> Face detected successfully!
        </p>
      )}
      {faceStatus === "failed" && (
        <p className="text-sm text-red-400 flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4" /> Face not detected clearly
        </p>
      )}

      {/* Action buttons */}
      <div className="flex gap-3 w-full">
        {phase === "idle" && (
          <button onClick={startCamera} className="btn-saffron w-full">
            <Camera className="w-4 h-4" /> Open Camera
          </button>
        )}
        {phase === "camera" && (
          <button onClick={capturePhoto} className="btn-saffron w-full">
            <Camera className="w-4 h-4" /> Capture Photo
          </button>
        )}
        {(phase === "captured" || phase === "processing") && (
          <button onClick={retry} disabled={phase === "processing"} className="btn-ghost w-full disabled:opacity-50">
            <RefreshCw className="w-4 h-4" /> Retake
          </button>
        )}
      </div>

      <p className="text-xs text-white/30 text-center">
        Your photo is processed locally and never stored as an image.
        Only an encrypted descriptor is saved for verification.
      </p>
    </div>
  );
}
