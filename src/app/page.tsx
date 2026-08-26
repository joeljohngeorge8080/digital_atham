'use client';

import { useState, useRef, useCallback } from 'react';
import { PALETTES, PaletteKey, StyleKey } from '@/lib/svgGenerator';

// ─── Types ────────────────────────────────────────────────────────────────────
type GenerationState = 'idle' | 'loading' | 'done' | 'error';

interface Result {
  type: 'svg' | 'image';
  data: string;
}

// ─── Style options ─────────────────────────────────────────────────────────
const STYLES: { key: StyleKey; icon: string; label: string }[] = [
  { key: 'layered', icon: '🌸', label: 'Layered' },
  { key: 'dense',   icon: '🌺', label: 'Dense' },
  { key: 'sparse',  icon: '🌼', label: 'Sparse' },
];

// ─── Download helpers ──────────────────────────────────────────────────────
function downloadSVG(svgString: string) {
  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pookkalam-${Date.now()}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadPNG(svgString: string | null, imgSrc: string | null) {
  const size = 800;

  if (imgSrc) {
    // AI-generated image: just download via link
    const a = document.createElement('a');
    a.href = imgSrc;
    a.download = `pookkalam-${Date.now()}.png`;
    a.target = '_blank';
    a.click();
    return;
  }

  if (!svgString) return;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const img = new Image();
  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);

  img.onload = () => {
    ctx.fillStyle = '#0C3A18';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    URL.revokeObjectURL(url);
    const a = document.createElement('a');
    a.download = `pookkalam-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };
  img.src = url;
}

// ─── Main Component ────────────────────────────────────────────────────────
export default function Home() {
  const [palette, setPalette] = useState<PaletteKey>('traditional');
  const [style, setStyle] = useState<StyleKey>('layered');
  const [rings, setRings] = useState(5);
  const [useAI, setUseAI] = useState(false);
  const [prompt, setPrompt] = useState('Traditional Kerala Onam Pookkalam, top-down view, circular mandala, colorful flowers in concentric rings, marigold yellow orange red, green leaf border');
  const [state, setState] = useState<GenerationState>('idle');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');

  const svgRef = useRef<HTMLDivElement>(null);

  const ringsPct = ((rings - 3) / 4) * 100;

  const generate = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: useAI ? prompt : '', rings, palette, style }),
      });
      if (!res.ok) throw new Error('Server error');
      const data: Result = await res.json();
      setResult(data);
      setState('done');
    } catch (e) {
      setError('Generation failed. Please try again.');
      setState('error');
    }
  }, [useAI, prompt, rings, palette, style]);

  const canDownload = state === 'done' && result !== null;
  const currentSVG = result?.type === 'svg' ? result.data : null;
  const currentImg = result?.type === 'image' ? result.data : null;

  return (
    <div className="app-wrapper">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-logo">
          <span className="header-icon">🌸</span>
          <div>
            <div className="header-title">Digital Atham</div>
            <div className="header-subtitle">Onam Pookkalam Generator</div>
          </div>
        </div>
        <span className="header-badge">✨ Onam 2025</span>
      </header>

      {/* ── Main ── */}
      <main className="main">
        {/* ── Controls ── */}
        <div className="controls-panel">

          {/* Palette */}
          <div className="card">
            <div className="card-title">🎨 Colour Palette</div>
            <div className="palette-grid">
              {(Object.keys(PALETTES) as PaletteKey[]).map((pk) => (
                <button
                  key={pk}
                  className={`palette-option${palette === pk ? ' active' : ''}`}
                  onClick={() => setPalette(pk)}
                >
                  <div className="palette-swatches">
                    {PALETTES[pk].colors.slice(0, 5).map((c, i) => (
                      <div key={i} className="swatch" style={{ background: c }} />
                    ))}
                  </div>
                  {PALETTES[pk].name}
                </button>
              ))}
            </div>
          </div>

          {/* Style + Rings */}
          <div className="card">
            <div className="card-title">🌺 Pattern Style</div>
            <div className="style-grid">
              {STYLES.map((s) => (
                <button
                  key={s.key}
                  className={`style-btn${style === s.key ? ' active' : ''}`}
                  onClick={() => setStyle(s.key)}
                >
                  <span className="style-icon">{s.icon}</span>
                  {s.label}
                </button>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem' }}>
              <div className="slider-row">
                <span className="slider-label">Rings</span>
                <span className="slider-value">{rings}</span>
              </div>
              <input
                type="range"
                min={3}
                max={7}
                value={rings}
                style={{ '--pct': `${ringsPct}%` } as React.CSSProperties}
                onChange={(e) => setRings(Number(e.target.value))}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.3rem', fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>
                <span>3 (minimal)</span><span>7 (elaborate)</span>
              </div>
            </div>
          </div>

          {/* AI Section */}
          <div className="card">
            <div className="card-title">🤖 AI Generation</div>
            <div className="ai-toggle-row">
              <span className="toggle-label">Use AI Image Model</span>
              <label className="toggle">
                <input type="checkbox" checked={useAI} onChange={(e) => setUseAI(e.target.checked)} />
                <div className="toggle-track" />
                <div className="toggle-thumb" />
              </label>
            </div>

            {useAI && (
              <div className="ai-prompt-area">
                <span className="ai-prompt-label">Describe your Pookkalam</span>
                <textarea
                  className="ai-prompt-input"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Traditional Kerala Onam Pookkalam, top-down view..."
                />
                <p className="ai-hint">
                  Set your API key in <code>.env.local</code> → <code>AI_API_KEY=</code>.
                  Uses <a href="https://www.together.ai/" target="_blank" rel="noopener">Together AI</a> FLUX model by default.
                  Falls back to SVG if key is absent.
                </p>
              </div>
            )}

            {!useAI && (
              <p className="ai-hint" style={{ marginTop: '0.25rem' }}>
                SVG mode active — no API key needed. Enable AI mode above to generate photo-realistic images.
              </p>
            )}
          </div>

          {/* Generate Button */}
          <button
            className="btn-generate"
            onClick={generate}
            disabled={state === 'loading'}
          >
            {state === 'loading' ? (
              <><span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#1a0a00', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Generating…</>
            ) : (
              <>🌸 Generate Pookkalam</>
            )}
          </button>

          {state === 'error' && (
            <div style={{ fontSize: '0.8rem', color: '#ff6b6b', textAlign: 'center' }}>{error}</div>
          )}
        </div>

        {/* ── Preview ── */}
        <div className="preview-panel">
          <div className="card preview-card" ref={svgRef}>
            {state === 'loading' && (
              <div className="spinner-wrap">
                <div className="spinner" />
                <span>{useAI ? 'Generating AI image…' : 'Drawing pookkalam…'}</span>
              </div>
            )}

            {state === 'done' && result && (
              <div className="preview-svg-wrapper">
                {result.type === 'svg' ? (
                  <div dangerouslySetInnerHTML={{ __html: result.data }} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={result.data} alt="AI generated Pookkalam" />
                )}
              </div>
            )}

            {(state === 'idle' || state === 'error') && (
              <div className="preview-placeholder">
                <div className="placeholder-icon">🌸</div>
                <div className="placeholder-text">Your Pookkalam will appear here</div>
                <div style={{ fontSize: '0.78rem', marginTop: '0.25rem', opacity: 0.6 }}>
                  Choose your settings and click Generate
                </div>
              </div>
            )}
          </div>

          {/* Download */}
          <div className="card">
            <div className="card-title">⬇️ Download</div>
            <div className="download-row">
              <button
                className="btn-download"
                disabled={!canDownload}
                onClick={() => downloadPNG(currentSVG, currentImg)}
                title="Download as PNG image"
              >
                🖼️ PNG Image
              </button>
              <button
                className="btn-download svg"
                disabled={!canDownload || result?.type !== 'svg'}
                onClick={() => currentSVG && downloadSVG(currentSVG)}
                title={result?.type !== 'svg' ? 'SVG not available for AI images' : 'Download as scalable SVG'}
              >
                📐 SVG Vector
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="info-strip">
            <div className="info-dot" />
            <span>
              <strong style={{ color: 'rgba(255,215,0,0.7)' }}>SVG mode</strong> works instantly without any API key.
              For AI photos, add your <strong style={{ color: 'rgba(255,215,0,0.7)' }}>Together AI</strong> key to <code style={{ fontFamily: 'monospace', opacity: 0.8 }}>.env.local</code> and restart the server.
            </span>
          </div>
        </div>
      </main>

      <footer className="footer">
        Made with <span>♥</span> for Onam &mdash; Digital Atham 2025
      </footer>
    </div>
  );
}
