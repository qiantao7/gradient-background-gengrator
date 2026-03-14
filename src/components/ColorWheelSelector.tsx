import React, { useEffect, useRef, useState } from 'react';
import iro from '@jaames/iro';
import { colord } from 'colord';

interface ColorWheelSelectorProps {
  colors: string[];
  onChange: (colors: string[]) => void;
  mode: 'free' | 'recommended';
}

const ColorWheelSelector: React.FC<ColorWheelSelectorProps> = ({ colors, onChange, mode }) => {
  const el = useRef<HTMLDivElement>(null);
  const colorPicker = useRef<iro.ColorPicker | null>(null);
  const isInternalChange = useRef(false);

  // Initialize the color picker
  useEffect(() => {
    if (!el.current) return;

    // Create a new color picker instance
    // We only want 2 colors for this selector as per requirements
    // Ensure we have at least 2 colors, defaulting if not
    const initialColors = colors.length >= 2 ? colors.slice(0, 2) : ['#ff0000', '#0000ff'];
    
    colorPicker.current = iro.ColorPicker(el.current, {
      width: 280,
      color: initialColors[0], // primary color
      colors: initialColors,   // array of colors
      borderWidth: 2,
      borderColor: "#fff",
      layout: [
        { 
          component: iro.ui.Wheel,
          options: {}
        },
        { 
          component: iro.ui.Slider,
          options: {
            sliderType: 'hue'
          }
        },
        { 
          component: iro.ui.Slider,
          options: {
            sliderType: 'saturation'
          }
        },
        { 
          component: iro.ui.Slider,
          options: {
            sliderType: 'value'
          }
        }
      ]
    });

    // Cleanup
    return () => {
      // There is no explicit destroy method in typical usage, but we can clear the container
      if (el.current) el.current.innerHTML = '';
      colorPicker.current = null;
    };
  }, []); // Run once on mount

  // Handle color changes
  useEffect(() => {
    if (!colorPicker.current) return;

    const onColorChange = (color: iro.Color) => {
      if (isInternalChange.current) return;

      const currentColors = colorPicker.current?.colors.map(c => c.hexString) || [];
      
      if (mode === 'recommended') {
        // In recommended mode, the first color drives the second
        // Check which color changed. iro.Color object has an index property if part of a collection?
        // Actually, iro passes the specific color object that changed.
        // We need to find its index.
        const changedIndex = color.index;

        if (changedIndex === 0) {
           // Primary color changed, update secondary
           const primary = colord(color.hexString);
           // Algorithm: Split Complementary (150 degrees)
           const recommended = primary.rotate(150).toHex();
           
           // We need to update the second handle programmatically
           // But we can't just set state here because that would trigger the external update effect
           // We need to update the picker's internal state AND call onChange
           
           // Update internal state of the second handle without firing another event loop if possible
           // iro.js doesn't easily allow "silent" updates to one handle while dragging another
           // But we can try setting the color of the second handle
           
           // Let's just calculate the new colors array and pass it up
           const newColors = [color.hexString, recommended];
           onChange(newColors);
        } else {
           // Secondary color changed... in recommended mode, maybe we don't allow this?
           // Or we allow it and it switches to 'free'? 
           // For now, let's enforce the recommendation if the user explicitly drags the second one?
           // No, usually "recommended" implies the system controls it.
           // If user drags the second one, they might want to fine-tune.
           // Let's just let it update the state for now, but maybe snap back if they drag the first one again.
           onChange(currentColors);
        }
      } else {
        // Free mode
        onChange(currentColors);
      }
    };

    colorPicker.current.on('color:change', onColorChange);
    colorPicker.current.on('input:change', onColorChange);

    return () => {
      colorPicker.current?.off('color:change', onColorChange);
      colorPicker.current?.off('input:change', onColorChange);
    };
  }, [mode, onChange]);

  // Sync external props with internal state
  useEffect(() => {
    if (!colorPicker.current) return;
    
    // Check if colors match internal state to avoid loop
    const currentInternal = colorPicker.current.colors.map(c => c.hexString);
    const propsColors = colors.slice(0, 2);
    
    // Simple equality check
    const isDifferent = propsColors.some((c, i) => c !== currentInternal[i]) || propsColors.length !== currentInternal.length;

    if (isDifferent) {
      isInternalChange.current = true;
      colorPicker.current.setColors(propsColors);
      isInternalChange.current = false;
    }
  }, [colors]);

  return (
    <div className="flex flex-col items-center space-y-4">
       <div ref={el} className="p-4 bg-card rounded-xl shadow-inner border border-border" />
       <div className="text-sm text-muted-foreground">
         {mode === 'recommended' ? (
           <span className="flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
             AI Recommendation Active
           </span>
         ) : (
           <span>Free Selection Mode</span>
         )}
       </div>
    </div>
  );
};

export default ColorWheelSelector;
