import { useRef, useEffect, useState, useCallback } from "react";
import Hls from "hls.js";

interface VideoPlayerProps {
  src: string;
  poster?: string;
  resolutions?: { label: string; width: number; height: number }[];
  className?: string;
}

export default function VideoPlayer({ src, poster, resolutions = [], className = "" }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [quality, setQuality] = useState<number>(-1);
  const [availableQualities, setAvailableQualities] = useState<{ index: number; label: string; height: number }[]>([]);
  const [showMenu, setShowMenu] = useState(false);
  const [networkSpeed, setNetworkSpeed] = useState<string>("");

  const measureSpeed = useCallback(() => {
    if ("connection" in navigator) {
      const conn = (navigator as any).connection;
      const speed = conn?.downlink;
      if (speed) {
        if (speed < 1) setNetworkSpeed("Slow");
        else if (speed < 5) setNetworkSpeed("Medium");
        else if (speed < 20) setNetworkSpeed("Fast");
        else setNetworkSpeed("Very Fast");
      }
    }
  }, []);

  useEffect(() => {
    measureSpeed();
    const interval = setInterval(measureSpeed, 5000);
    return () => clearInterval(interval);
  }, [measureSpeed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    if (src.endsWith(".m3u8")) {
      if (Hls.isSupported()) {
        if (hlsRef.current) {
          hlsRef.current.destroy();
        }
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 30,
          maxBufferLength: 30,
          maxMaxBufferLength: 60,
          abrEwmaDefaultEstimate: 500000,
          abrBandWidthFactor: 0.9,
          abrBandWidthUpFactor: 0.95,
        });
        hlsRef.current = hls;
        hls.loadSource(src);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          const levels = hls.levels.map((level, index) => ({
            index,
            label: level.name || `${level.height}p`,
            height: level.height,
          }));
          setAvailableQualities(levels);
        });

        hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
          setQuality(data.level);
        });

        video.play().catch(() => {});
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;
      }
    } else {
      video.src = src;
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [src]);

  const switchQuality = (index: number) => {
    if (hlsRef.current) {
      if (index === -1) {
        hlsRef.current.currentLevel = -1;
      } else {
        hlsRef.current.currentLevel = index;
      }
      setQuality(index);
      setShowMenu(false);
    }
  };

  const currentLabel = quality === -1
    ? "Auto"
    : availableQualities.find((q) => q.index === quality)?.label || `Level ${quality}`;

  return (
    <div className="relative group">
      <video
        ref={videoRef}
        controls
        className={`w-full ${className}`}
        poster={poster}
        playsInline
      />
      {availableQualities.length > 1 && (
        <div className="absolute bottom-14 right-2 z-10">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="px-2 py-1 bg-black/70 text-white text-xs rounded hover:bg-black/90 transition-colors flex items-center gap-1"
          >
            <span>{currentLabel}</span>
            {networkSpeed && (
              <span className="text-[10px] opacity-60 ml-1">{networkSpeed}</span>
            )}
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
              <div className="absolute bottom-full right-0 mb-1 bg-black/90 rounded-lg overflow-hidden z-50 min-w-[120px]">
                <button
                  onClick={() => switchQuality(-1)}
                  className={`w-full px-3 py-1.5 text-xs text-left hover:bg-white/10 transition-colors ${quality === -1 ? "text-blue-400" : "text-white"}`}
                >
                  Auto ({networkSpeed || "Auto"})
                </button>
                {availableQualities.map((q) => (
                  <button
                    key={q.index}
                    onClick={() => switchQuality(q.index)}
                    className={`w-full px-3 py-1.5 text-xs text-left hover:bg-white/10 transition-colors ${quality === q.index ? "text-blue-400" : "text-white"}`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
