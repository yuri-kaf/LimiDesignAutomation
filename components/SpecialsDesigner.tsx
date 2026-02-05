
import React, { useState, useEffect } from 'react';
import { MenuEditor } from './MenuEditor';
import { CanvasRenderer } from './CanvasRenderer';
import { NumberPicker } from './NumberPicker';
import { MenuItem } from '../types';
import { 
  Download, 
  Image as ImageIcon, 
  RotateCcw,
  ChevronRight,
  Monitor,
  Sparkles,
  Layers
} from 'lucide-react';

const STORAGE_KEYS = {
  BACKGROUND: 'bhatti_chulo_background',
  BRUSHES: 'bhatti_chulo_brushes',
  ITEMS: 'bhatti_chulo_items'
};

const DEFAULT_ITEMS: MenuItem[] = [
  { id: 1, text: 'Cocktail' },
  { id: 2, text: 'Red Wine' },
  { id: 3, text: 'Love Bug' },
  { id: 4, text: 'Watermelon Mohito' },
  { id: 5, text: 'Moktail' },
  { id: 6, text: 'Strawberry Flavoured Hukka' },
];

export const SpecialsDesigner: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>(DEFAULT_ITEMS);
  const [background, setBackground] = useState<string | null>(null);
  const [slotIcons, setSlotIcons] = useState<(string | null)[]>(new Array(6).fill(null));
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const savedBg = localStorage.getItem(STORAGE_KEYS.BACKGROUND);
    const savedBrushes = localStorage.getItem(STORAGE_KEYS.BRUSHES);
    const savedItems = localStorage.getItem(STORAGE_KEYS.ITEMS);

    if (savedBg) setBackground(savedBg);
    if (savedBrushes) {
      try {
        setSlotIcons(JSON.parse(savedBrushes));
      } catch (e) {
        console.error("Failed to load saved brushes");
      }
    }
    if (savedItems) {
      try {
        setItems(JSON.parse(savedItems));
      } catch (e) {
        console.error("Failed to load saved items");
      }
    }
  }, []);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleItemsChange = (newItems: MenuItem[]) => {
    setItems(newItems);
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(newItems));
  };

  const handleBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setBackground(base64);
        localStorage.setItem(STORAGE_KEYS.BACKGROUND, base64);
      } catch (err) {
        console.error("Error converting background:", err);
      }
    }
  };

  const handleSlotIconChange = async (index: number, fileOrUrl: File | string | null) => {
    const newSlots = [...slotIcons];
    if (fileOrUrl instanceof File) {
      try {
        const base64 = await fileToBase64(fileOrUrl);
        newSlots[index] = base64;
      } catch (err) {
        console.error("Error converting brush:", err);
      }
    } else {
      newSlots[index] = fileOrUrl;
    }
    setSlotIcons(newSlots);
    localStorage.setItem(STORAGE_KEYS.BRUSHES, JSON.stringify(newSlots));
  };

  const handleDownload = () => {
    setIsExporting(true);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all designs and cached images?")) {
      setItems(DEFAULT_ITEMS);
      setSlotIcons(new Array(6).fill(null));
      setBackground(null);
      localStorage.removeItem(STORAGE_KEYS.BACKGROUND);
      localStorage.removeItem(STORAGE_KEYS.BRUSHES);
      localStorage.removeItem(STORAGE_KEYS.ITEMS);
    }
  };

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-neutral-500 uppercase">
            <span>Bhatti Chulo</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-yellow-500">Specials Designer</span>
          </div>
          <h2 className="text-4xl font-black uppercase tracking-tighter">Bhatti Chulo Today Special</h2>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-[11px] font-bold border border-white/5 uppercase tracking-wider text-neutral-400"
          >
            <RotateCcw className="w-3 h-3" /> Reset Project
          </button>
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black px-6 py-3 rounded-full font-black text-xs transition-all shadow-xl shadow-yellow-500/20 uppercase tracking-widest"
          >
            <Download className="w-4 h-4" /> Export Graphic
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-8">
          {/* Step 1: Background */}
          <section className="bg-neutral-900/40 rounded-[2.5rem] p-8 border border-white/5 space-y-6 shadow-2xl backdrop-blur-sm">
            <h3 className="text-xs font-black flex items-center gap-2 text-neutral-400 uppercase tracking-[0.2em]">
              <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white">01</span>
              Background
            </h3>
            <div className="relative group rounded-3xl overflow-hidden cursor-pointer">
              <input 
                type="file" 
                onChange={handleBackgroundUpload}
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="h-32 border-2 border-dashed border-white/10 group-hover:border-yellow-500/50 rounded-3xl flex flex-col items-center justify-center transition-all bg-white/5">
                {background ? (
                  <div className="relative w-full h-full">
                    <img src={background} alt="Background" className="w-full h-full object-cover opacity-60" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-xs font-black uppercase tracking-widest text-white">Change Background</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <ImageIcon className="w-6 h-6 text-neutral-600 mx-auto mb-2" />
                    <span className="text-[10px] text-neutral-500 font-black uppercase tracking-widest">Upload Background Image</span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Step 2: Brush Assets */}
          <section className="bg-neutral-900/40 rounded-[2.5rem] p-8 border border-white/5 space-y-6 shadow-2xl backdrop-blur-sm">
            <h3 className="text-xs font-black flex items-center gap-2 text-neutral-400 uppercase tracking-[0.2em]">
              <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white">02</span>
              Numbering Brushes
            </h3>
            <NumberPicker slotIcons={slotIcons} onSlotChange={handleSlotIconChange} />
          </section>

          {/* Step 3: Specials Editor */}
          <section className="bg-neutral-900/40 rounded-[2.5rem] p-8 border border-white/5 space-y-6 shadow-2xl backdrop-blur-sm">
            <h3 className="text-xs font-black flex items-center gap-2 text-neutral-400 uppercase tracking-[0.2em]">
              <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white">03</span>
              Daily Menu Items
            </h3>
            <MenuEditor items={items} onChange={handleItemsChange} />
          </section>
        </div>

        <div className="lg:col-span-7">
          <div className="sticky top-12 space-y-8">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_12px_rgba(234,179,8,0.6)] animate-pulse"></div>
                <span className="text-[11px] font-black text-neutral-400 uppercase tracking-[0.3em]">Design Engine Active</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-bold text-neutral-600 uppercase tracking-widest">
                <Monitor className="w-4 h-4" /> 1080x1080 Digital Asset
              </div>
            </div>
            
            <div className="relative rounded-[3.5rem] p-3 bg-gradient-to-br from-white/10 to-transparent shadow-2xl">
              <div className="relative rounded-[3rem] overflow-hidden border border-white/10 bg-neutral-900 aspect-square w-full shadow-inner transition-transform duration-700 hover:scale-[1.01]">
                <CanvasRenderer 
                  items={items} 
                  backgroundUrl={background} 
                  numberIcons={slotIcons as string[]} 
                  isExporting={isExporting}
                  onExportComplete={() => setIsExporting(false)}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 rounded-[2rem] bg-white/5 border border-white/5 space-y-3 group hover:bg-white/[0.08] transition-all">
                <div className="flex items-center gap-2 text-[10px] font-black text-yellow-500 uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" /> Local Caching
                </div>
                <p className="text-[11px] text-neutral-500 leading-relaxed font-medium">Your numbering brushes and background are saved locally. Reload the page at any time without losing your work.</p>
              </div>
              <div className="p-6 rounded-[2rem] bg-white/5 border border-white/5 space-y-3 group hover:bg-white/[0.08] transition-all">
                <div className="flex items-center gap-2 text-[10px] font-black text-yellow-500 uppercase tracking-widest">
                  <Layers className="w-3.5 h-3.5" /> Layout Logic
                </div>
                <p className="text-[11px] text-neutral-500 leading-relaxed font-medium">Auto-balancing columns with a 420px top offset. Maintains a strict 40px right margin for professional consistency.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
