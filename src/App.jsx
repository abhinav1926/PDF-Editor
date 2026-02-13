import React, { useState } from 'react';
import PDFUploader from './components/PDFUploader';
import Toolbar from './components/Toolbar';
import PDFEditor from './components/Editor/PDFEditor';

function App() {
  const [file, setFile] = useState(null);
  const [activeTool, setActiveTool] = useState('pen');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(3);
  const [editorRef, setEditorRef] = useState(null);

  const handleUpload = (uploadedFile) => {
    setFile(uploadedFile);
  };

  const handleDownload = () => {
    if (editorRef) {
      editorRef.savePDF();
    }
  };

  const handleClear = () => {
    if (editorRef) {
      editorRef.clearAll();
    }
  };

  return (
    <div className="min-h-screen font-sans text-gray-900 bg-[#F3F4F6] selection:bg-indigo-100 selection:text-indigo-900">

      {/* Background Mesh Gradient */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-20 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <header className="fixed top-0 w-full z-40 px-6 py-4 bg-white/70 backdrop-blur-md border-b border-white/40 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              PDF<span className="font-light">Editor</span>
            </h1>
          </div>

          {file && (
            <button
              onClick={() => setFile(null)}
              className="text-sm font-medium text-gray-500 hover:text-gray-900 px-4 py-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              Close Editor
            </button>
          )}
        </div>
      </header>

      <main className="relative z-10 flex-1 h-screen overflow-hidden pt-20">
        {!file ? (
          <div className="h-full flex flex-col items-center justify-center p-6 animate-fade-in-up">
            <div className="max-w-xl w-full">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">
                  Edit PDFs <span className="text-indigo-600">Simply.</span>
                </h2>
                <p className="text-lg text-gray-500">
                  Secure, fast, and beautiful. Annotate documents directly in your browser without any uploads to servers.
                </p>
              </div>
              <PDFUploader onUpload={handleUpload} />
            </div>
          </div>
        ) : (
          <>
            <div className="h-full overflow-y-auto overflow-x-hidden pb-40 px-4 custom-scrollbar">
              <div className="max-w-5xl mx-auto py-8">
                <PDFEditor
                  file={file}
                  activeTool={activeTool}
                  color={color}
                  brushSize={brushSize}
                  onInit={setEditorRef}
                />
              </div>
            </div>

            <Toolbar
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              color={color}
              setColor={setColor}
              brushSize={brushSize}
              setBrushSize={setBrushSize}
              onDownload={handleDownload}
              onClear={handleClear}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
