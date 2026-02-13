import React, { useEffect, useState, useRef, useImperativeHandle } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import PageCanvas from './PageCanvas';
import { jsPDF } from 'jspdf';

// Configure worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
).toString();

export default function PDFEditor({ file, activeTool, color, brushSize, onInit }) {
    const [doc, setDoc] = useState(null);
    const [pages, setPages] = useState([]);
    const pageRefs = useRef({});

    useEffect(() => {
        const loadPDF = async () => {
            if (!file) return;

            try {
                const arrayBuffer = await file.arrayBuffer();
                const loadingTask = pdfjsLib.getDocument(arrayBuffer);
                const pdf = await loadingTask.promise;
                setDoc(pdf);

                const pageNumbers = Array.from({ length: pdf.numPages }, (_, i) => i + 1);
                setPages(pageNumbers);
            } catch (error) {
                console.error('Error loading PDF:', error);
            }
        };

        loadPDF();
    }, [file]);

    // Expose methods to parent
    useEffect(() => {
        if (onInit) {
            onInit({
                savePDF: async () => {
                    if (!doc) return;

                    const pdf = new jsPDF();
                    let isFirstPage = true;

                    for (const pageNum of pages) {
                        const pageRef = pageRefs.current[pageNum];
                        if (pageRef) {
                            // Get the canvas data (combined PDF + annotations)
                            // This requires PageCanvas to expose a method to get the image data
                            const imgData = await pageRef.exportPage();

                            if (!isFirstPage) {
                                pdf.addPage();
                            }

                            const pdfWidth = pdf.internal.pageSize.getWidth();
                            const pdfHeight = pdf.internal.pageSize.getHeight();

                            // We assume 'imgData' fits the page or we scale it
                            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                            isFirstPage = false;
                        }
                    }

                    pdf.save('edited_document.pdf');
                },
                clearAll: () => {
                    Object.values(pageRefs.current).forEach(ref => ref?.clear());
                }
            });
        }
    }, [onInit, doc, pages]);

    return (
        <div className="flex flex-col items-center gap-8 w-full">
            {doc && pages.map(pageNum => (
                <PageCanvas
                    key={pageNum}
                    pdfDoc={doc}
                    pageNum={pageNum}
                    activeTool={activeTool}
                    color={color}
                    brushSize={brushSize}
                    ref={(el) => pageRefs.current[pageNum] = el}
                />
            ))}
        </div>
    );
}
