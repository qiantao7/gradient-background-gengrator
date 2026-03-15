'use client';

import { useEffect, useRef } from 'react';
import iro from '@jaames/iro';
import { normalizeHexColor, recommendGradientPair } from '@/lib/colorRecommendation';

type Mode = 'free' | 'recommended';

interface ColorWheelSelectorProps {
  colors: [string, string];
  mode: Mode;
  onChange: (colors: [string, string]) => void;
}

export function ColorWheelSelector({ colors, mode, onChange }: ColorWheelSelectorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pickerRef = useRef<ReturnType<typeof iro.ColorPicker> | null>(null);
  const syncingRef = useRef(false);
  const initialColorsRef = useRef<[string, string]>(colors);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || pickerRef.current) return;

    pickerRef.current = iro.ColorPicker(container, {
      width: 260,
      borderWidth: 2,
      borderColor: '#FFFFFF',
      colors: [initialColorsRef.current[0], initialColorsRef.current[1]],
      layout: [
        {
          component: iro.ui.Wheel
        }
      ]
    });

    const onPickerChange = (changedColor: { hexString: string; index: number }) => {
      if (!pickerRef.current || syncingRef.current) return;

      const current = pickerRef.current.colors.map((color) => normalizeHexColor(color.hexString)) as [string, string];
      const changedIndex = changedColor.index ?? 0;

      if (mode === 'recommended') {
        const primary = changedIndex === 0 ? normalizeHexColor(changedColor.hexString) : current[0];
        const nextPair = recommendGradientPair(primary);
        syncingRef.current = true;
        pickerRef.current.colors[0].hexString = nextPair[0];
        pickerRef.current.colors[1].hexString = nextPair[1];
        syncingRef.current = false;
        onChange(nextPair);
        return;
      }

      onChange([current[0], current[1]]);
    };

    pickerRef.current.on('color:change', onPickerChange);

    return () => {
      if (!pickerRef.current) return;
      pickerRef.current.off('color:change', onPickerChange);
      pickerRef.current = null;
      container.innerHTML = '';
    };
  }, [mode, onChange]);

  useEffect(() => {
    if (!pickerRef.current) return;
    const next = mode === 'recommended' ? recommendGradientPair(colors[0]) : colors;
    const current = pickerRef.current.colors.map((color) => normalizeHexColor(color.hexString));
    if (current[0] === next[0] && current[1] === next[1]) return;
    syncingRef.current = true;
    pickerRef.current.colors[0].hexString = next[0];
    pickerRef.current.colors[1].hexString = next[1];
    syncingRef.current = false;
  }, [colors, mode]);

  return <div ref={containerRef} className="mx-auto" />;
}
