import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Camera,
  CameraOff,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Smartphone,
  Activity,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { supabase } from '../lib/supabase'; // Apne supabase client path ke mutabiq adjust karein

const API_URL = 'http://localhost:8000/detect';

export default function Dashboard() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const streakRef = useRef(0);
  const lastCaptureTimeRef = useRef(0);
  const isProcessingRef = useRef(false);
const isMonitoringRef = useRef(false);

  const [isMonitoring, setIsMonitoring] = useState(false);
  const [status, setStatus] = useState('Idle');
  const [error, setError] = useState('');
  const [fps, setFps] = useState(0);
  const [detectedCount, setDetectedCount] = useState(0);
  const [evidenceLogs, setEvidenceLogs] = useState([]);
  const [activePopup, setActivePopup] = useState(null);
  const [userEmail, setUserEmail] = useState('');

  // Logged-in examiner info
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data?.user?.email) {
        setUserEmail(data.user.email);
      }
    };
    getUser();

    return () => {
      stopMonitoring();
    };
  }, []);

  const handleLogout = async () => {
    stopMonitoring();
    await supabase.auth.signOut();
    navigate('/login');
  };

  const startMonitoring = async () => {
  setError('');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: false,
    });

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }

    setIsMonitoring(true);
    isMonitoringRef.current = true;
    setStatus('Monitoring');
    streakRef.current = 0;

    // Sequential loop: lag khatam karne ke liye setInterval ki jagah direct call
    processFrame();
  } catch (err) {
    setError('Camera access denied or webcam not found.');
  }
};

  const stopMonitoring = () => {
  isMonitoringRef.current = false;
  isProcessingRef.current = false;
  if (intervalRef.current) {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }
  if (videoRef.current && videoRef.current.srcObject) {
    videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
    videoRef.current.srcObject = null;
  }
  setIsMonitoring(false);
  setStatus('Idle');
  setDetectedCount(0);
  setFps(0);
  streakRef.current = 0;
  if (canvasRef.current) {
    canvasRef.current.getContext('2d').clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  }
};

  const processFrame = async () => {
  if (!isMonitoringRef.current || isProcessingRef.current) return;
  const video = videoRef.current;
  if (!video || video.readyState !== 4) {
    requestAnimationFrame(processFrame);
    return;
  }

  isProcessingRef.current = true;
  const startTime = performance.now();

  const SEND_W = 416;
const SEND_H = Math.round((video.videoHeight / video.videoWidth) * SEND_W) || 312;

const offscreen = document.createElement('canvas');
offscreen.width = SEND_W;
offscreen.height = SEND_H;
offscreen.getContext('2d').drawImage(video, 0, 0, SEND_W, SEND_H);

  offscreen.toBlob(
    async (blob) => {
      try {
        if (!blob || !isMonitoringRef.current) return;
        const formData = new FormData();
        formData.append('file', blob, 'frame.jpg');

        const res = await fetch(API_URL, { method: 'POST', body: formData });
        if (!res.ok) throw new Error('AI server error');
        const data = await res.json();

        const detections = data.detections || data.boxes || [];
        drawBoxes(detections, video.videoWidth, video.videoHeight, offscreen);

        const elapsed = (performance.now() - startTime) / 1000;
        setFps(elapsed > 0 ? Math.min(30, 1 / elapsed).toFixed(1) : '0.0');
      } catch (err) {
        setStatus('AI Server Offline');
      } finally {
        isProcessingRef.current = false;
        if (isMonitoringRef.current) {
          requestAnimationFrame(processFrame); // Foran agla frame
        }
      }
    },
    'image/jpeg',
    0.7
  );
};
  const drawBoxes = (detections, vidW, vidH, offscreen) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = vidW;
    canvas.height = vidH;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, vidW, vidH);

    setDetectedCount(detections.length);

    if (detections.length > 0) {
      streakRef.current += 1;

      detections.forEach((det) => {
       const scaleX = vidW / 416;
const scaleY = vidH / (Math.round((vidH / vidW) * 416) || 312);

const x1 = (det.x1 ?? det.bbox?.[0] ?? 0) * scaleX;
const y1 = (det.y1 ?? det.bbox?.[1] ?? 0) * scaleY;
const x2 = (det.x2 ?? det.bbox?.[2] ?? 0) * scaleX;
const y2 = (det.y2 ?? det.bbox?.[3] ?? 0) * scaleY;
        const rawConf = det.confidence ?? det.conf ?? det.score ?? 0;
const conf = rawConf > 0 ? Math.round(rawConf <= 1 ? rawConf * 100 : rawConf) : 0;
const label = `${det.label || 'Mobile Phone'} (${conf}%)`;

        // Red Bounding Box
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

        // Label Background
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 14px sans-serif';
        const textWidth = ctx.measureText(label).width;
        ctx.fillRect(x1, Math.max(0, y1 - 26), textWidth + 12, 26);

        // Label Text
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, x1 + 6, Math.max(18, y1 - 8));
      });

      // 4-Frame Confirmation & 5-Second Cooldown before Auto-Screenshot
      const now = Date.now();
      if (streakRef.current >= 2 && now - lastCaptureTimeRef.current > 5000) {
        lastCaptureTimeRef.current = now;
        setStatus('Alert: Phone Detected');

        // Annotated Screenshot capture karein
        const snapCtx = offscreen.getContext('2d');
        snapCtx.drawImage(canvas, 0, 0);
        const imageData = offscreen.toDataURL('image/jpeg', 0.85);

        const newEvidence = {
          id: now,
          time: new Date().toLocaleTimeString(),
          count: detections.length,
          image: imageData,
        };

        setEvidenceLogs((prev) => [newEvidence, ...prev]);
        setActivePopup(newEvidence);
      }
    } else {
      streakRef.current = Math.max(0, streakRef.current - 1);
      if (streakRef.current === 0) {
        setStatus('Monitoring');
      }
    }
  };

  const clearEvidence = () => {
    setEvidenceLogs([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans relative">
      {/* Soft Pastel Header Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-56 bg-gradient-to-tr from-violet-100/70 via-fuchsia-50/50 to-sky-100/50 blur-3xl opacity-70" />

      {/* Top Navbar */}
      <header className="relative z-10 bg-white/90 backdrop-blur border-b border-slate-200/80 sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-violet-500/30">
              <ShieldAlert className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900">
                Ai<span className="font-normal text-slate-600">Proctor</span>
              </span>
              <span className="hidden sm:inline-block ml-2.5 text-xs text-slate-400">
                Examiner Monitoring Dashboard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {userEmail && (
              <span className="hidden md:inline-block text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                {userEmail}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-6">
        {/* Top Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-slate-500">System Status</span>
              {status.includes('Alert') ? (
                <AlertTriangle className="w-4 h-4 text-rose-500" />
              ) : (
                <CheckCircle2 className={`w-4 h-4 ${isMonitoring ? 'text-emerald-500' : 'text-slate-400'}`} />
              )}
            </div>
            <p
              className={`text-sm font-bold ${
                status.includes('Alert')
                  ? 'text-rose-600'
                  : isMonitoring
                  ? 'text-emerald-600'
                  : 'text-slate-700'
              }`}
            >
              {status}
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-slate-500">Phones in Frame</span>
              <Smartphone className="w-4 h-4 text-violet-500" />
            </div>
            <p className="text-xl font-bold text-slate-900">{detectedCount}</p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-slate-500">Captured Evidence</span>
              <ImageIcon className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-xl font-bold text-slate-900">{evidenceLogs.length}</p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-slate-500">Inference Rate</span>
              <Activity className="w-4 h-4 text-sky-500" />
            </div>
            <p className="text-xl font-bold text-slate-900">{fps} FPS</p>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Main Grid: Live Feed + Captured Evidence */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Live Webcam Feed */}
          <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Live Webcam Monitoring</h2>
                <p className="text-xs text-slate-500">
                  Real-time YOLOv8s dual-model mobile phone detection
                </p>
              </div>

              {!isMonitoring ? (
                <button
                  onClick={startMonitoring}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition cursor-pointer shadow-md shadow-violet-600/20"
                >
                  <Camera className="w-4 h-4" />
                  Start Webcam
                </button>
              ) : (
                <button
                  onClick={stopMonitoring}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer shadow-md shadow-rose-600/20"
                >
                  <CameraOff className="w-4 h-4" />
                  Stop Monitoring
                </button>
              )}
            </div>

            {/* Video + Canvas Overlay Container */}
            <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                muted
                playsInline
                className="w-full h-full object-contain"
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              />

              {!isMonitoring && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-900/95">
                  <Camera className="w-12 h-12 mb-3 opacity-50" />
                  <p className="text-sm font-medium">Webcam is currently offline</p>
                  <p className="text-xs mt-1 text-slate-500">
                    Click &quot;Start Webcam&quot; to begin live proctoring
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Captured Alert Evidence Panel */}
          <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm flex flex-col max-h-[600px]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Captured Alert Evidence</h2>
                <p className="text-xs text-slate-500">Auto-saved violation screenshots</p>
              </div>
              {evidenceLogs.length > 0 && (
                <button
                  onClick={clearEvidence}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  title="Clear logs"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {evidenceLogs.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl p-6">
                  <ShieldAlert className="w-8 h-8 mb-2 opacity-40" />
                  <p className="text-sm font-medium text-slate-500">No violations detected</p>
                  <p className="text-xs mt-1">
                    Screenshots will automatically appear here when a phone is confirmed.
                  </p>
                </div>
              ) : (
                evidenceLogs.map((log) => (
                  <div
                    key={log.id}
                    className="border border-rose-200/70 bg-rose-50/40 rounded-2xl overflow-hidden cursor-pointer hover:border-rose-300 transition"
                    onClick={() => setActivePopup(log)}
                  >
                    <img
                      src={log.image}
                      alt="Violation Evidence"
                      className="w-full h-36 object-cover bg-slate-900"
                    />
                    <div className="p-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-rose-700">
                        {log.count} Mobile Phone{log.count > 1 ? 's' : ''}
                      </span>
                      <span className="text-slate-500">{log.time}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Auto-Alert Popup Modal */}
      {activePopup && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-rose-200">
            <div className="flex items-center justify-between px-5 py-3.5 bg-rose-600 text-white">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <span className="font-bold text-sm">Suspicious Activity Alert!</span>
              </div>
              <button
                onClick={() => setActivePopup(null)}
                className="p-1 hover:bg-rose-700 rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              <img
                src={activePopup.image}
                alt="Detected Violation"
                className="w-full rounded-xl border border-slate-200 mb-4 bg-slate-900"
              />
              <div className="flex items-center justify-between text-sm mb-4">
                <span className="font-semibold text-slate-800">
                  Detected: {activePopup.count} Mobile Phone{activePopup.count > 1 ? 's' : ''}
                </span>
                <span className="text-slate-500 text-xs">{activePopup.time}</span>
              </div>
              <button
                onClick={() => setActivePopup(null)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
              >
                Dismiss Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}