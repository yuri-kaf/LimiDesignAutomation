
import React from 'react';
import { Upload, X } from 'lucide-react';

interface NumberPickerProps {
  slotIcons: (string | null)[];
  onSlotChange: (index: number, fileOrUrl: File | string | null) => void;
}

export const NumberPicker: React.FC<NumberPickerProps> = ({ slotIcons, onSlotChange }) => {
  const handleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSlotChange(index, file);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {slotIcons.map((url, index) => (
        <div key={index} className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-500 uppercase flex justify-between">
            <span>Slot {index + 1}</span>
            {url && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onSlotChange(index, null);
                }}
                className="text-red-400 hover:text-red-300 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </label>
          <div className="relative aspect-square rounded-xl border border-white/10 bg-white/5 hover:border-yellow-500/50 transition-all flex items-center justify-center overflow-hidden group">
            {url ? (
              <img src={url} alt={`Brush ${index + 1}`} className="w-full h-full object-contain p-2" />
            ) : (
              <div className="flex flex-col items-center">
                <Upload className="w-4 h-4 text-neutral-600 mb-1 group-hover:text-neutral-400 transition-colors" />
                <span className="text-[9px] text-neutral-600 group-hover:text-neutral-400 font-bold uppercase tracking-widest">Upload</span>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => handleFileChange(index, e)}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
          </div>
        </div>
      ))}
    </div>
  );
};
