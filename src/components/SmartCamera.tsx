import React, { useEffect, useRef, useState } from 'react';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { Rating } from '../types';
import { cn } from '../lib/utils';
import { Camera as CameraIcon, CameraOff, Loader2 } from 'lucide-react';

interface SmartCameraProps {
  onRating: (rating: Rating) => void;
  isActive: boolean;
  isFlipped: boolean;
}

export const SmartCamera: React.FC<SmartCameraProps> = ({ onRating, isActive, isFlipped }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastActionTimeRef = useRef(0);
  const [currentPose, setCurrentPose] = useState<string>('Trung tâm');

  useEffect(() => {
    if (!isActive || !videoRef.current) return;

    const faceMesh = new FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMesh.onResults((results) => {
      if (!isLoaded) setIsLoaded(true);
      
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        const landmarks = results.multiFaceLandmarks[0];
        
        const nose = landmarks[1];
        const leftEye = landmarks[33];
        const rightEye = landmarks[263];
        const chin = landmarks[152];
        const forehead = landmarks[10];
        const topLip = landmarks[13];
        const bottomLip = landmarks[14];
        
        // Horizontal (Yaw) - Turn head left/right
        const eyeCenter = (leftEye.x + rightEye.x) / 2;
        const yaw = nose.x - eyeCenter;
        
        // Vertical (Pitch) - Nod up/down
        const faceHeight = chin.y - forehead.y;
        const noseRelativeY = (nose.y - forehead.y) / faceHeight;

        // Roll (Tilt) - Lean head left/right
        const roll = leftEye.y - rightEye.y;

        // Mouth Open
        const mouthOpen = bottomLip.y - topLip.y;
        
        // Thresholds
        const YAW_THRESHOLD = 0.05;
        const PITCH_THRESHOLD = 0.65;
        const ROLL_THRESHOLD = 0.05;
        const MOUTH_THRESHOLD = 0.04;
        
        const now = Date.now();
        const COOLDOWN = 2000;

        if (isFlipped && now - lastActionTimeRef.current > COOLDOWN) {
          if (yaw < -YAW_THRESHOLD) {
            setCurrentPose('Nghiêng Trái -> Rất khó');
            onRating('hard');
            lastActionTimeRef.current = now;
          } else if (yaw > YAW_THRESHOLD) {
            setCurrentPose('Nghiêng Phải -> Dễ quá');
            onRating('easy');
            lastActionTimeRef.current = now;
          } else if (noseRelativeY > PITCH_THRESHOLD) {
            setCurrentPose('Cúi Đầu -> Tạm được');
            onRating('medium');
            lastActionTimeRef.current = now;
          } else if (Math.abs(roll) > ROLL_THRESHOLD) {
            setCurrentPose('Nghiêng Đầu -> Tạm được');
            onRating('medium');
            lastActionTimeRef.current = now;
          } else if (mouthOpen > MOUTH_THRESHOLD) {
            setCurrentPose('Há Miệng -> Tạm được');
            onRating('medium');
            lastActionTimeRef.current = now;
          } else {
            setCurrentPose('Trung tâm');
          }
        } else {
          if (yaw < -YAW_THRESHOLD) setCurrentPose('Nghiêng Trái');
          else if (yaw > YAW_THRESHOLD) setCurrentPose('Nghiêng Phải');
          else if (noseRelativeY > PITCH_THRESHOLD) setCurrentPose('Cúi Đầu');
          else if (Math.abs(roll) > ROLL_THRESHOLD) setCurrentPose('Nghiêng Đầu');
          else if (mouthOpen > MOUTH_THRESHOLD) setCurrentPose('Há Miệng');
          else setCurrentPose('Trung tâm');
        }
      }
    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current) {
          await faceMesh.send({ image: videoRef.current });
        }
      },
      width: 640,
      height: 480,
    });

    camera.start().catch((err) => {
      console.error('Camera error:', err);
      setError('Không thể truy cập camera. Vui lòng cấp quyền.');
    });

    return () => {
      camera.stop();
      faceMesh.close();
    };
  }, [isActive, isFlipped, onRating]);

  if (!isActive) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-32 h-24 md:w-48 md:h-36 bg-black rounded-lg overflow-hidden border-2 border-blue-500 shadow-2xl group">
      <video
        ref={videoRef}
        className="w-full h-full object-cover scale-x-[-1]"
        playsInline
        muted
      />
      <canvas ref={canvasRef} className="hidden" />
      
      {!isLoaded && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 text-white p-2 text-center">
          <Loader2 className="w-6 h-6 animate-spin mb-1" />
          <span className="text-[10px]">Đang khởi tạo AI...</span>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/80 text-white p-2 text-center">
          <CameraOff className="w-6 h-6 mb-1" />
          <span className="text-[10px]">{error}</span>
        </div>
      )}

      {isLoaded && (
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] md:text-[10px] py-1 px-2 flex justify-between items-center">
          <span className="truncate">{currentPose}</span>
          <div className="flex gap-1">
            <div className={cn("w-1.5 h-1.5 rounded-full", isFlipped ? "bg-green-500 animate-pulse" : "bg-yellow-500")} />
          </div>
        </div>
      )}
      
      <div className="absolute top-1 left-1 bg-blue-600 text-white text-[8px] px-1 rounded font-bold">
        SMART MODE
      </div>
    </div>
  );
};
