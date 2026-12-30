import React, { useRef, useEffect, useState, useCallback } from 'react';

const WHEEL_SIZE = 184;
const RADIUS = WHEEL_SIZE / 2;

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 27, g: 122, b: 67 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// HSV <-> RGB gives the classic circular color wheel (white center, vivid rim, brightness slider)
function hsvToRgb(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;

  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }

  return { h, s, v };
}

function hexToHsv(hex) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHsv(r, g, b);
}

function hsvToHex(h, s, v) {
  const { r, g, b } = hsvToRgb(h, s, v);
  return rgbToHex(r, g, b);
}

export default function ColorWheelPicker({ color, onChange, presets = [] }) {
  const canvasRef = useRef(null);
  const isDraggingRef = useRef(false);

  const [hsv, setHsv] = useState(() => hexToHsv(color));
  const [hexInput, setHexInput] = useState(color);

  // Sync internal HSV when parent passes a new valid hex color (e.g. preset click or edit modal open)
  useEffect(() => {
    setHexInput(color);
    if (/^#[0-9a-fA-F]{6}$/.test(color)) {
      const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);
      if (currentHex.toLowerCase() !== color.toLowerCase()) {
        setHsv(hexToHsv(color));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color]);

  // Draw the smooth circular color wheel on canvas (brightness controlled by v)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(WHEEL_SIZE, WHEEL_SIZE);
    const data = image.data;

    for (let y = 0; y < WHEEL_SIZE; y++) {
      for (let x = 0; x < WHEEL_SIZE; x++) {
        const dx = x - RADIUS;
        const dy = y - RADIUS;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * WHEEL_SIZE + x) * 4;

        if (dist <= RADIUS) {
          let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          if (angle < 0) angle += 360;
          const sat = Math.min(dist / RADIUS, 1);
          const { r, g, b } = hsvToRgb(angle, sat, hsv.v);

          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          // Soft anti-aliased edge
          data[idx + 3] = dist > RADIUS - 1 ? Math.round((RADIUS - dist) * 255) : 255;
        } else {
          data[idx + 3] = 0;
        }
      }
    }

    ctx.putImageData(image, 0, 0);
  }, [hsv.v]);

  const pickFromPointer = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = WHEEL_SIZE / rect.width;
    const scaleY = WHEEL_SIZE / rect.height;
    const dx = (clientX - rect.left) * scaleX - RADIUS;
    const dy = (clientY - rect.top) * scaleY - RADIUS;

    let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    const dist = Math.min(Math.sqrt(dx * dx + dy * dy), RADIUS);
    const sat = dist / RADIUS;

    const next = { h: angle, s: sat, v: hsv.v };
    setHsv(next);
    const nextHex = hsvToHex(next.h, next.s, next.v);
    setHexInput(nextHex);
    onChange(nextHex);
  }, [hsv.v, onChange]);

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    pickFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    pickFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    isDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleBrightnessChange = (e) => {
    const nextV = parseFloat(e.target.value);
    const next = { ...hsv, v: nextV };
    setHsv(next);
    const nextHex = hsvToHex(next.h, next.s, next.v);
    setHexInput(nextHex);
    onChange(nextHex);
  };

  const handleHexChange = (e) => {
    const val = e.target.value;
    setHexInput(val);
    onChange(val);
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      setHsv(hexToHsv(val));
    }
  };

  // Handle position in percentages so it stays aligned at any rendered size
  const rad = (hsv.h * Math.PI) / 180;
  const thumbX = 50 + Math.cos(rad) * hsv.s * 50;
  const thumbY = 50 + Math.sin(rad) * hsv.s * 50;
  const fullBrightHex = hsvToHex(hsv.h, hsv.s, 1);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
      <div className="flex flex-col sm:flex-row items-center gap-5">
        {/* Interactive Color Wheel */}
        <div
          className="relative shrink-0 rounded-full shadow-md ring-2 ring-white touch-none select-none cursor-crosshair"
          style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <canvas
            ref={canvasRef}
            width={WHEEL_SIZE}
            height={WHEEL_SIZE}
            className="block w-full h-full rounded-full"
          />
          {/* Draggable indicator dot */}
          <span
            className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(15,23,42,0.55),0_2px_4px_rgba(0,0,0,0.3)]"
            style={{
              left: `${thumbX}%`,
              top: `${thumbY}%`,
              backgroundColor: hsvToHex(hsv.h, hsv.s, hsv.v),
            }}
          />
        </div>

        {/* Right Controls: Brightness, Preview/Hex & Presets */}
        <div className="flex-1 w-full space-y-4">
          {/* Brightness slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Brightness
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                {Math.round(hsv.v * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.01"
              value={hsv.v}
              onChange={handleBrightnessChange}
              className="w-full h-3 rounded-full appearance-none cursor-pointer border border-slate-200/80"
              style={{
                background: `linear-gradient(to right, #000000, ${fullBrightHex})`,
              }}
              aria-label="Color brightness"
            />
          </div>

          {/* Live Color Preview + Hex Code */}
          <div className="flex items-center gap-2.5">
            <span
              className="h-9 w-9 rounded-lg border border-slate-200 shadow-xs shrink-0"
              style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(hexInput) ? hexInput : hsvToHex(hsv.h, hsv.s, hsv.v) }}
            />
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
                Hex Code
              </span>
              <input
                type="text"
                value={hexInput}
                onChange={handleHexChange}
                maxLength={7}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-700 uppercase focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition duration-150"
                placeholder="#1b7a43"
                aria-label="Accent color hex code"
              />
            </div>
          </div>

          {/* Quick Presets */}
          {presets.length > 0 && (
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Quick Colors
              </span>
              <div className="flex flex-wrap gap-2">
                {presets.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => {
                      setHsv(hexToHsv(c.value));
                      setHexInput(c.value);
                      onChange(c.value);
                    }}
                    style={{ backgroundColor: c.value }}
                    className={`h-6 w-6 rounded-full transition-all duration-150 cursor-pointer shrink-0 ${
                      hexInput.toLowerCase() === c.value.toLowerCase()
                        ? 'ring-2 ring-slate-500 ring-offset-2 scale-110'
                        : 'hover:scale-110'
                    }`}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
