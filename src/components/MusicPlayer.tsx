import '../App.css'
import React, { useEffect, useRef, useState } from "react";
import './Musicplays.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBackward, faForward, faPause, faPlay, faVolumeHigh, faVolumeLow, faVolumeXmark } from '@fortawesome/free-solid-svg-icons';


const MusicPlayer: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [trackIndex, setTrackIndex] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationIdRef = useRef<number | null>(null);

  const playlist = [
    { scr: "/music/Tear.m4a", title: 'Tear', artist: 'rap line BTS' },
    { scr: "/music/00_00(Zero O'Clock).m4a", title: "00:00(Zero O'Clock)", artist: 'vocol line BTS' },
    { scr: "/music/Epiphany.m4a", title: 'Epiphany', artist: 'JIN' },
  ];
  useEffect(() => {
    const audio = audioRef.current;
    const canvas = canvasRef.current;

    if (!audio || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;

      const audioCtx = new AudioCtx();
      const src = audioCtx.createMediaElementSource(audio);
      const analyser = audioCtx.createAnalyser();

      src.connect(analyser);
      analyser.connect(audioCtx.destination);

      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.92;

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;
    }

    const analyser = analyserRef.current!;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;

    const draw = () => {
      animationIdRef.current = requestAnimationFrame(draw);

      // const bgColor = "#C6CFFF";
      // const useSolidBackground = true;

      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      // if (useSolidBackground) {
      // ctx.fillStyle = bgColor;
      //   ctx.fillRect(0, 0, WIDTH, HEIGHT);
      // }


      // ถ้ายังไม่เล่นเพลง / pause / จบแล้ว → ไม่ต้องวาดแท่งอะไรเลย
      if (audio.paused || audio.ended) {
        // ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        return;
      }

      // ตอนกำลังเล่นเพลง → ดึงข้อมูลความถี่มาวาดแท่ง
      analyser.getByteFrequencyData(dataArray);

      const centerY = HEIGHT / 2;
      const barWidth = 3;
      const gap = 2;
      const step = barWidth + gap;
      const maxBars = Math.floor(WIDTH / step);

      const slice = Math.floor(bufferLength / maxBars);

      let x = 0;

      for (let i = 0; i < maxBars; i++) {
        const v = dataArray[i * slice] / 255;

        const barHeight = Math.max(4, v * 40);

        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fillRect(x, centerY - barHeight / 2, barWidth, barHeight);

        x += step;
      }

    };

    draw();

    return () => {
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current!;
    const update = () =>
      setProgress((audio.currentTime / audio.duration) * 100 || 0);

    audio.addEventListener("timeupdate", update);
    return () => audio.removeEventListener("timeupdate", update);
  }, []);

  useEffect(() => {
    const audio = audioRef.current!;
    const handleEnded = () => nextSong();
    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [trackIndex]);

  const togglePlay = () => {
    const audio = audioRef.current!;
    if (isPlaying) audio.pause();
    else audio.play();
    setIsPlaying(!isPlaying);
  };

  const nextSong = () => {
    const next = (trackIndex + 1) % playlist.length;
    setTrackIndex(next);
    audioRef.current!.src = playlist[next].scr;
    audioRef.current!.play();
    setIsPlaying(true);
  };

  const prevSong = () => {
    const prev = (trackIndex - 1 + playlist.length) % playlist.length;
    setTrackIndex(prev);
    audioRef.current!.src = playlist[prev].scr;
    audioRef.current!.play();
    setIsPlaying(true);
  };

  const getVolumeIcon = () => {
    if (volume === 0) return faVolumeXmark;
    if (volume < 0.5) return faVolumeLow;
    return faVolumeHigh
  }

  return (
    <div
      style={{
        padding: 16,
        backgroundColor:  "rgba(255, 255, 255, 0.4)"
      }}
    > 
      <canvas
        ref={canvasRef}
        width={500}
        height={200}
        style={{
          width: "100%",
          borderRadius: 8,
        }}
      />

      <audio ref={audioRef} src={playlist[0].scr} />
      <p style={{ textAlign: 'start' }}>{playlist[trackIndex].title}</p>
      <p style={{ textAlign: 'start', marginBottom: 5 }}>{playlist[trackIndex].artist}</p>
      <div
        className="progress"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const percent = (e.clientX - rect.left) / rect.width;
          audioRef.current!.currentTime =
          percent * audioRef.current!.duration;
        }}
      >
      <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="controls">
        <button onClick={prevSong}><FontAwesomeIcon icon={faBackward} className='text-zinc-700' /></button>
        <button onClick={togglePlay} >{isPlaying ? <FontAwesomeIcon icon={faPause} className='text-zinc-700' /> : <FontAwesomeIcon icon={faPlay} className='text-zinc-700' />}</button>
        <button onClick={nextSong}><FontAwesomeIcon icon={faForward} className='text-zinc-700' /></button>
      </div>

      

      <div className="flex items-center gap-2 w-full">
        <FontAwesomeIcon
          icon={getVolumeIcon()}
          className="text-zinc-700 text-lg w-5 mr-2"
          onClick={() => {
            if (volume > 0) {
              setVolume(0);
              audioRef.current!.volume = 0;
            } else {
              setVolume(1)
              audioRef.current!.volume = 1;
            }
          }}
        />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => {
            const v = Number(e.target.value);
            setVolume(v);
            audioRef.current!.volume = v;
          }}
          className="flex-1 accent-zinc-700"
        />
      </div>
    </div>
  );
};

export default MusicPlayer;
