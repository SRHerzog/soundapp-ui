import { useRef, useState, useCallback } from 'react';

interface SpectrumAnalyzerProps {
  width?: number;
  height?: number;
}

export function SpectrumAnalyzer({ width = 800, height = 400 }: SpectrumAnalyzerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeAudio = useCallback(async (file: File) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioContext = new AudioContext();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      const fftSize = 2048;
      const hopSize = fftSize / 4;
      const sampleRate = audioBuffer.sampleRate;
      const channelData = audioBuffer.getChannelData(0);
      const duration = audioBuffer.duration;

      const numFrames = Math.floor((channelData.length - fftSize) / hopSize) + 1;
      const numBins = fftSize / 2;

      const spectrogram: number[][] = [];

      const offlineCtx = new OfflineAudioContext(1, channelData.length, sampleRate);
      const analyser = offlineCtx.createAnalyser();
      analyser.fftSize = fftSize;
      analyser.smoothingTimeConstant = 0;

      for (let frame = 0; frame < numFrames; frame++) {
        const startSample = frame * hopSize;
        const frameBuffer = offlineCtx.createBuffer(1, fftSize, sampleRate);
        const frameData = frameBuffer.getChannelData(0);

        for (let i = 0; i < fftSize; i++) {
          const windowValue = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));
          frameData[i] = (channelData[startSample + i] || 0) * windowValue;
        }

        const tempCtx = new OfflineAudioContext(1, fftSize, sampleRate);
        const tempAnalyser = tempCtx.createAnalyser();
        tempAnalyser.fftSize = fftSize;
        tempAnalyser.smoothingTimeConstant = 0;

        const source = tempCtx.createBufferSource();
        source.buffer = frameBuffer;
        source.connect(tempAnalyser);
        tempAnalyser.connect(tempCtx.destination);
        source.start(0);

        await tempCtx.startRendering();

        const frequencyData = new Uint8Array(numBins);
        tempAnalyser.getByteFrequencyData(frequencyData);
        spectrogram.push(Array.from(frequencyData));
      }

      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, width, height);

      const colWidth = width / numFrames;
      const rowHeight = height / numBins;

      for (let x = 0; x < numFrames; x++) {
        for (let y = 0; y < numBins; y++) {
          const value = spectrogram[x][y];
          const intensity = value / 255;

          const r = Math.floor(intensity * 255);
          const g = Math.floor(intensity * 100);
          const b = Math.floor(255 - intensity * 155);

          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.fillRect(
            x * colWidth,
            height - (y + 1) * rowHeight,
            Math.ceil(colWidth),
            Math.ceil(rowHeight)
          );
        }
      }

      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = '12px monospace';
      ctx.fillText(`Duration: ${duration.toFixed(2)}s`, 10, 20);
      ctx.fillText(`Sample Rate: ${sampleRate}Hz`, 10, 36);
      ctx.fillText(`0 Hz`, 10, height - 5);
      ctx.fillText(`${(sampleRate / 2).toFixed(0)} Hz`, 10, 52);

      setIsAnalyzing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze audio');
      setIsAnalyzing(false);
    }
  }, [width, height]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.wav')) {
      setError('Please upload a WAV file');
      return;
    }

    setFileName(file.name);
    analyzeAudio(file);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".wav"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <button
          onClick={handleUploadClick}
          disabled={isAnalyzing}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: isAnalyzing ? '#666' : '#4a90d9',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: isAnalyzing ? 'not-allowed' : 'pointer',
          }}
        >
          {isAnalyzing ? 'Analyzing...' : 'Upload WAV File'}
        </button>
        {fileName && <span style={{ color: '#888' }}>{fileName}</span>}
      </div>

      {error && <div style={{ color: '#ff6b6b' }}>{error}</div>}

      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{
          backgroundColor: '#1a1a2e',
          borderRadius: '8px',
          border: '1px solid #333',
        }}
      />
    </div>
  );
}
