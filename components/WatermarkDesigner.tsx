
import React, { useState, useCallback, useRef } from 'react';
import JSZip from 'jszip';
import { 
  Upload, 
  Trash2, 
  Download, 
  Stamp, 
  Image as ImageIcon,
  ChevronRight,
  FileArchive,
  Loader2,
  Settings2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface QueuedImage {
  id: string;
  file: File;
  preview: string;
}

const LOGO_POSITIONS = [
  { id: 'top-left', label: 'Top Left' },
  { id: 'top-right', label: 'Top Right' },
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'bottom-right', label: 'Bottom Right' },
  { id: 'center', label: 'Center' },
];

export const WatermarkDesigner: React.FC = () => {
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [logo, setLogo] = useState<string | null>(localStorage.getItem('bc_watermark_logo'));
  const [logoPosition, setLogoPosition] = useState('bottom-right');
  const [logoScale, setLogoScale] = useState(15); // % of image width
  const [logoOpacity, setLogoOpacity] = useState(80);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processProgress, setProcessProgress] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setLogo(base64);
        localStorage.setItem('bc_watermark_logo', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const processFiles = async (files: FileList | File[]) => {
    const newImages: QueuedImage[] = [];
    for (const file of Array.from(files)) {
      if (file.type.includes('image')) {
        newImages.push({
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: URL.createObjectURL(file)
        });
      } else if (file.name.endsWith('.zip')) {
        const zip = new JSZip();
        try {
          const contents = await zip.loadAsync(file);
          // Cast the entries to [string, any] to avoid unknown type inference for zipEntry properties
          for (const [filename, zipEntry] of Object.entries(contents.files) as [string, any][]) {
            if (!zipEntry.dir && filename.match(/\.(jpg|jpeg|png|webp)$/i)) {
              const blob = await zipEntry.async('blob');
              const newFile = new File([blob], filename, { type: `image/${filename.split('.').pop()}` });
              newImages.push({
                id: Math.random().toString(36).substr(2, 9),
                file: newFile,
                preview: URL.createObjectURL(blob)
              });
            }
          }
        } catch (err) {
          console.error("Zip processing failed:", err);
          alert("Could not process zip file. Please ensure it is a valid archive.");
        }
      }
    }
    setImages(prev => [...prev, ...newImages]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(e.target.files);
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const clearQueue = () => {
    if (window.confirm("Are you sure you want to clear the entire image queue?")) {
      setImages([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const applyWatermark = async (sourceImage: QueuedImage, logoBase64: string): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = sourceImage.preview;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error("Failed to get context"));
          return;
        }

        ctx.drawImage(img, 0, 0);

        const logoImg = new Image();
        logoImg.src = logoBase64;
        logoImg.onload = () => {
          const lScale = logoScale / 100;
          const targetWidth = canvas.width * lScale;
          const targetHeight = (logoImg.height / logoImg.width) * targetWidth;
          
          let x = 0, y = 0;
          const margin = canvas.width * 0.03;

          switch (logoPosition) {
            case 'top-left': x = margin; y = margin; break;
            case 'top-right': x = canvas.width - targetWidth - margin; y = margin; break;
            case 'bottom-left': x = margin; y = canvas.height - targetHeight - margin; break;
            case 'bottom-right': x = canvas.width - targetWidth - margin; y = canvas.height - targetHeight - margin; break;
            case 'center': x = (canvas.width - targetWidth) / 2; y = (canvas.height - targetHeight) / 2; break;
          }

          // Save state to add drop shadow logic
          ctx.save();
          
          // Add a blurred black shadow/glow behind the logo for visibility on bright backgrounds
          ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
          ctx.shadowBlur = targetWidth * 0.08; // Proportional blur
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
          
          ctx.globalAlpha = logoOpacity / 100;
          ctx.drawImage(logoImg, x, y, targetWidth, targetHeight);
          
          ctx.restore();

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Blob conversion failed"));
          }, 'image/png', 0.95);
        };
      };
      img.onerror = () => reject(new Error("Image failed to load"));
    });
  };

  const handleExport = async () => {
    if (images.length === 0 || !logo) return;
    setIsProcessing(true);
    setProcessProgress(0);

    try {
      if (images.length === 1) {
        const watermarkedBlob = await applyWatermark(images[0], logo);
        const link = document.createElement('a');
        link.href = URL.createObjectURL(watermarkedBlob);
        link.download = `bc_branded_${images[0].file.name.split('.')[0]}.png`;
        link.click();
      } else {
        const zip = new JSZip();
        for (let i = 0; i < images.length; i++) {
          const blob = await applyWatermark(images[i], logo);
          zip.file(`bc_branded_${images[i].file.name.split('.')[0]}.png`, blob);
          setProcessProgress(Math.round(((i + 1) / images.length) * 100));
        }
        const content = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = `BC_Branded_Batch_${new Date().getTime()}.zip`;
        link.click();
      }
    } catch (err) {
      console.error("Export failed:", err);
      alert("Something went wrong during the branding process. Check console for details.");
    } finally {
      setIsProcessing(false);
      setProcessProgress(0);
    }
  };

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-neutral-500 uppercase">
            <span>Bhatti Chulo</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-yellow-500">BC Image Watermark</span>
          </div>
          <h2 className="text-4xl font-black uppercase tracking-tighter">Bulk Branding Automation</h2>
        </div>
        <div className="flex items-center gap-3">
          {images.length > 0 && (
            <button 
              onClick={clearQueue}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-[11px] font-bold border border-white/5 uppercase tracking-wider text-neutral-400"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Queue
            </button>
          )}
          <button 
            disabled={images.length === 0 || !logo || isProcessing}
            onClick={handleExport}
            className="flex items-center gap-2 bg-yellow-500 disabled:bg-neutral-800 disabled:text-neutral-500 hover:bg-yellow-400 text-black px-6 py-3 rounded-full font-black text-xs transition-all shadow-xl shadow-yellow-500/20 uppercase tracking-widest min-w-[180px] justify-center"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isProcessing ? `Branding ${processProgress}%` : `Export ${images.length} Branded Assets`}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4 space-y-8">
          {/* Step 1: Logo */}
          <section className="bg-neutral-900/40 rounded-[2.5rem] p-8 border border-white/5 space-y-6 shadow-2xl backdrop-blur-sm">
            <h3 className="text-xs font-black flex items-center gap-2 text-neutral-400 uppercase tracking-[0.2em]">
              <span className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[10px] text-white">01</span>
              Brand Signature
            </h3>
            <div className="relative group rounded-3xl overflow-hidden cursor-pointer">
              <input 
                type="file" 
                onChange={handleLogoUpload}
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="h-44 border-2 border-dashed border-white/10 group-hover:border-yellow-500/50 rounded-3xl flex flex-col items-center justify-center transition-all bg-white/5">
                {logo ? (
                  <div className="relative p-8 flex items-center justify-center h-full w-full">
                    <img src={logo} alt="Logo" className="max-h-full max-w-full object-contain" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-xs font-black uppercase tracking-widest text-white">Replace Signature</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center px-6">
                    <Stamp className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
                    <span className="text-[10px] text-neutral-500 font-black uppercase tracking-widest leading-relaxed block">Upload Bhatti Chulo Logo<br/>(PNG with Transparency)</span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Watermark Settings */}
          <section className="bg-neutral-900/40 rounded-[2.5rem] p-8 border border-white/5 space-y-8 shadow-2xl backdrop-blur-sm">
            <h3 className="text-xs font-black flex items-center gap-2 text-neutral-400 uppercase tracking-[0.2em]">
              <Settings2 className="w-4 h-4 text-yellow-500" />
              Signature Controls
            </h3>
            
            <div className="space-y-4">
              <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest block">Anchoring</label>
              <div className="grid grid-cols-2 gap-2">
                {LOGO_POSITIONS.map(pos => (
                  <button
                    key={pos.id}
                    onClick={() => setLogoPosition(pos.id)}
                    className={`px-3 py-2.5 text-[10px] font-bold rounded-xl border transition-all ${
                      logoPosition === pos.id 
                      ? 'bg-yellow-500 text-black border-yellow-500' 
                      : 'bg-white/5 border-white/10 text-neutral-400 hover:border-white/20'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-7">
              <div className="space-y-3.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Scale Ratio</label>
                  <span className="text-[10px] font-bold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded">{logoScale}%</span>
                </div>
                <input 
                  type="range" min="5" max="50" step="1" 
                  value={logoScale} 
                  onChange={(e) => setLogoScale(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                />
              </div>

              <div className="space-y-3.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Opacity Depth</label>
                  <span className="text-[10px] font-bold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded">{logoOpacity}%</span>
                </div>
                <input 
                  type="range" min="10" max="100" step="1" 
                  value={logoOpacity} 
                  onChange={(e) => setLogoOpacity(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                />
              </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <section className="bg-neutral-900/40 rounded-[3rem] p-10 border border-white/5 min-h-[600px] shadow-2xl backdrop-blur-sm flex flex-col">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-6">
              <h3 className="text-xs font-black flex items-center gap-3 text-neutral-400 uppercase tracking-[0.2em]">
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                Input Asset Queue ({images.length})
              </h3>
              <div className="flex gap-4 w-full sm:w-auto">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 sm:flex-none px-7 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95"
                >
                  <Upload className="w-4 h-4" /> Import Media / Zip
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  multiple 
                  accept="image/*,.zip"
                  className="hidden"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {images.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center space-y-8 opacity-20">
                  <div className="w-32 h-32 rounded-full border-2 border-dashed border-white/30 flex items-center justify-center animate-pulse">
                    <FileArchive className="w-12 h-12 text-white" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-lg font-black uppercase tracking-tighter">Queue Empty</p>
                    <p className="text-[10px] uppercase tracking-[0.3em] font-medium max-w-[280px] leading-relaxed">Drag and drop photos or upload a zip archive to begin bulk branding.</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {images.map(img => (
                    <div key={img.id} className="group relative aspect-square rounded-[2rem] overflow-hidden bg-black/40 border border-white/5 hover:border-white/20 transition-all">
                      <img src={img.preview} alt="Preview" className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-all" />
                      
                      {/* Live Logo Preview Overlay */}
                      {logo && (
                        <div className={`absolute pointer-events-none transition-all duration-300 opacity-80`} style={{
                          width: `${logoScale}%`,
                          opacity: logoOpacity / 100,
                          top: logoPosition.includes('top') ? '7%' : logoPosition === 'center' ? '50%' : 'auto',
                          bottom: logoPosition.includes('bottom') ? '7%' : 'auto',
                          left: logoPosition.includes('left') ? '7%' : logoPosition === 'center' ? '50%' : 'auto',
                          right: logoPosition.includes('right') ? '7%' : 'auto',
                          transform: logoPosition === 'center' ? 'translate(-50%, -50%)' : 'none'
                        }}>
                          {/* CSS drop-shadow-xl provides the live preview of the black shadow glow */}
                          <img src={logo} className="w-full h-auto object-contain drop-shadow-[0_0_15px_rgba(0,0,0,0.8)]" />
                        </div>
                      )}

                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => removeImage(img.id)}
                          className="w-10 h-10 rounded-full bg-red-500/90 backdrop-blur-md flex items-center justify-center text-white shadow-xl hover:bg-red-500 hover:scale-110 active:scale-95 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {images.length > 0 && !isProcessing && (
              <div className="mt-10 pt-8 border-t border-white/5 flex items-center gap-5">
                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] text-white font-black uppercase tracking-widest">Ready for Branding</p>
                  <p className="text-[9px] text-neutral-500 uppercase tracking-widest">Signature will be applied with a visibility glow at {logoOpacity}% opacity.</p>
                </div>
              </div>
            )}

            {!logo && images.length > 0 && (
              <div className="mt-10 pt-8 border-t border-white/5 flex items-center gap-5 text-yellow-500">
                <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] font-black uppercase tracking-widest">Logo Missing</p>
                  <p className="text-[9px] uppercase tracking-widest opacity-70">Please upload a brand signature in Step 01 to enable export.</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
