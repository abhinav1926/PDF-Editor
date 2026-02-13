import React, { useCallback, useState } from 'react';
import { Upload, FileText, ArrowUp } from 'lucide-react';

export default function PDFUploader({ onUpload }) {
    const [isDragging, setIsDragging] = useState(false);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type === 'application/pdf') {
                onUpload(file);
            } else {
                alert('Please upload a PDF file');
            }
        }
    }, [onUpload]);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.type === 'application/pdf') {
                onUpload(file);
            } else {
                alert('Please upload a PDF file');
            }
        }
    };

    return (
        <div
            className={`group relative flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 ${isDragging
                    ? 'border-indigo-500 bg-indigo-50/50 scale-[1.02]'
                    : 'border-indigo-200/60 bg-white/50 hover:bg-white/80 hover:border-indigo-400 hover:shadow-xl'
                }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => document.getElementById('pdf-upload-input').click()}
        >
            <div className={`flex flex-col items-center justify-center pt-5 pb-6 transition-all duration-300 ${isDragging ? 'scale-110' : ''}`}>
                <div className="w-20 h-20 mb-6 rounded-full bg-gradient-to-tr from-indigo-100 to-purple-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Upload className={`w-8 h-8 text-indigo-600 transition-all duration-300 ${isDragging ? 'animate-bounce' : ''}`} />
                </div>

                <p className="mb-3 text-xl font-medium text-gray-800">
                    Upload your PDF
                </p>
                <p className="mb-6 text-sm text-gray-500 max-w-[200px] text-center leading-relaxed">
                    Drag and drop or click here to start editing immediately
                </p>

                <div className="px-4 py-2 bg-white border border-gray-200 rounded-full shadow-sm text-xs font-medium text-gray-500 flex items-center gap-2 group-hover:border-indigo-300 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Supports PDF files
                </div>
            </div>

            <input
                id="pdf-upload-input"
                type="file"
                className="hidden"
                accept="application/pdf"
                onChange={handleFileInput}
            />
        </div>
    );
}
