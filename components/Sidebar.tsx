
import React from 'react';
import { 
  Layers, 
  Sparkles, 
  Stamp, 
  ChevronRight, 
  Settings,
  HelpCircle,
  LayoutDashboard
} from 'lucide-react';
import { FeatureType } from '../App';

interface SidebarProps {
  activeFeature: FeatureType;
  onNavigate: (feature: FeatureType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeFeature, onNavigate }) => {
  return (
    <aside className="w-72 bg-[#0a0a0a] border-r border-white/5 flex flex-col sticky top-0 h-screen z-[60]">
      {/* Brand Header */}
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <Layers className="text-black w-6 h-6" />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-tighter leading-none">Limi Creatives</h1>
            <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest mt-1">Design Automation</p>
          </div>
        </div>
      </div>

      <div className="px-4 flex-1 space-y-8 mt-4 overflow-y-auto pb-6">
        {/* Project Context */}
        <div>
          <label className="px-4 text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] mb-4 block">
            Project: Bhatti Chulo
          </label>
          <div className="space-y-1">
            <button 
              onClick={() => onNavigate('specials')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group ${
                activeFeature === 'specials' 
                ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                : 'text-neutral-400 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <Sparkles className={`w-5 h-5 ${activeFeature === 'specials' ? 'text-yellow-500' : 'text-neutral-600 group-hover:text-neutral-400'}`} />
              <div className="flex-1 text-left">
                <span className="text-xs font-bold block">Specials Designer</span>
                <span className="text-[9px] text-neutral-500 font-medium block">Menu Graphic Automation</span>
              </div>
              {activeFeature === 'specials' && <ChevronRight className="w-4 h-4" />}
            </button>

            <button 
              onClick={() => onNavigate('watermark')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group ${
                activeFeature === 'watermark' 
                ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' 
                : 'text-neutral-400 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <Stamp className={`w-5 h-5 ${activeFeature === 'watermark' ? 'text-yellow-500' : 'text-neutral-600 group-hover:text-neutral-400'}`} />
              <div className="flex-1 text-left">
                <span className="text-xs font-bold block">BC Watermark</span>
                <span className="text-[9px] text-neutral-500 font-medium block">Bulk Image Branding</span>
              </div>
              {activeFeature === 'watermark' && <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* System Groups */}
        <div>
          <label className="px-4 text-[10px] font-black text-neutral-600 uppercase tracking-[0.2em] mb-4 block">
            General
          </label>
          <div className="space-y-1">
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-neutral-400 hover:bg-white/5 hover:text-white transition-all group">
              <LayoutDashboard className="w-5 h-5 text-neutral-600 group-hover:text-neutral-400" />
              <span className="text-xs font-bold">Dashboard</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-neutral-400 hover:bg-white/5 hover:text-white transition-all group">
              <Settings className="w-5 h-5 text-neutral-600 group-hover:text-neutral-400" />
              <span className="text-xs font-bold">System Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="p-6 border-t border-white/5">
        <div className="bg-white/5 rounded-2xl p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center font-black text-black text-xs">
            BC
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold truncate">Bhatti Chulo Admin</p>
            <p className="text-[9px] text-neutral-500 truncate">Automation Role</p>
          </div>
          <HelpCircle className="w-4 h-4 text-neutral-600 hover:text-neutral-400 cursor-pointer" />
        </div>
      </div>
    </aside>
  );
};