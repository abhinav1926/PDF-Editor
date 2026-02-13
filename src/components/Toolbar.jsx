import React, { useState } from 'react';
import { Pen, Highlighter, Type, Eraser, Download, Trash2, Palette, Minus, Plus } from 'lucide-react';

export default function Toolbar({
    activeTool,
    setActiveTool,
    color,
    setColor,
    brushSize,
    setBrushSize,
    onDownload,
    onClear
}) {
    const tools = [
        { id: 'pen', icon: Pen, label: 'Pen' },
        { id: 'highlighter', icon: Highlighter, label: 'Highlighter' },
        { id: 'text', icon: Type, label: 'Text' },
        { id: 'eraser', icon: Eraser, label: 'Eraser' },
    ];

    const colors = [
        '#000000', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6',
    ];

    const [showColorPicker, setShowColorPicker] = useState(false);

    return (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 flex flex-col items-center gap-4 transition-all duration-300">

            {/* Dynamic Settings Popup */}
            {(activeTool === 'pen' || activeTool === 'highlighter' || activeTool === 'text') && (
                <div className="flex items-center gap-4 bg-white/90 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl px-5 py-3 animate-fade-in-up">
                    {/* Color Picker */}
                    <div className="flex items-center gap-1.5 ">
                        {colors.map((c) => (
                            <button
                                key={c}
                                onClick={() => setColor(c)}
                                className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-gray-900 scale-110' : 'border-transparent'
                                    }`}
                                style={{ backgroundColor: c }}
                                title={c}
                            />
                        ))}
                        <div className="w-px h-6 bg-gray-300 mx-2" />
                        {/* Brush Size */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setBrushSize(Math.max(1, brushSize - 1))}
                                className="p-1 hover:bg-gray-200 rounded-full text-gray-600"
                            >
                                <Minus size={14} />
                            </button>
                            <div className="w-16 h-1 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gray-900 rounded-full transition-all duration-200"
                                    style={{ width: `${(brushSize / 20) * 100}%` }}
                                />
                            </div>
                            <button
                                onClick={() => setBrushSize(Math.min(20, brushSize + 1))}
                                className="p-1 hover:bg-gray-200 rounded-full text-gray-600"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Dock */}
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-2xl border border-white/40 shadow-2xl rounded-2xl px-3 py-2.5">
                <div className="flex items-center gap-1">
                    {tools.map((tool) => (
                        <button
                            key={tool.id}
                            onClick={() => setActiveTool(tool.id)}
                            className={`group relative p-3 rounded-xl transition-all duration-200 ${activeTool === tool.id
                                    ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30 scale-105'
                                    : 'text-gray-500 hover:bg-gray-100/50 hover:text-gray-900'
                                }`}
                        >
                            <tool.icon className="w-5 h-5" />
                            <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                {tool.label}
                            </span>
                        </button>
                    ))}
                </div>

                <div className="w-px h-8 bg-gray-300 mx-2" />

                <div className="flex items-center gap-1">
                    <button
                        onClick={onClear}
                        className="group relative p-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        <Trash2 className="w-5 h-5" />
                        <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                            Clear Page
                        </span>
                    </button>

                    <button
                        onClick={onDownload}
                        className="flex items-center gap-2 pl-3 pr-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-black transition-all active:scale-95 shadow-lg"
                    >
                        <Download className="w-4 h-4" />
                        <span className="text-sm font-semibold">Save</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
