
import React from 'react';
import { MenuItem } from '../types';

interface MenuEditorProps {
  items: MenuItem[];
  onChange: (items: MenuItem[]) => void;
}

export const MenuEditor: React.FC<MenuEditorProps> = ({ items, onChange }) => {
  const handleChange = (id: number, text: string) => {
    const newItems = items.map(item => 
      item.id === id ? { ...item, text } : item
    );
    onChange(newItems);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {items.map((item) => (
        <div key={item.id} className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-500 flex items-center gap-1.5 uppercase tracking-wide">
            Item #{item.id}
          </label>
          <div className="relative group">
            <input
              type="text"
              value={item.text}
              onChange={(e) => handleChange(item.id, e.target.value)}
              placeholder={`Special item ${item.id}...`}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all placeholder:text-neutral-600 group-hover:border-white/20"
            />
          </div>
        </div>
      ))}
    </div>
  );
};
