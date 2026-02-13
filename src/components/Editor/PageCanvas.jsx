import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react';
import { Canvas, Image as FabricImage, PencilBrush, IText } from 'fabric';

const PageCanvas = forwardRef(({ pdfDoc, pageNum, activeTool, color, brushSize }, ref) => {
    const canvasElRef = useRef(null);
    const fabricRef = useRef(null);
    const [isLoaded, setIsLoaded] = useState(false);

    // Initialize Fabric Canvas and Load PDF Page
    useEffect(() => {
        let isMounted = true;

        const initCanvas = async () => {
            if (!pdfDoc || !canvasElRef.current) return;

            // Dispose existing canvas if any to prevent memory leaks or double initialization
            if (fabricRef.current) {
                fabricRef.current.dispose();
                fabricRef.current = null;
            }

            try {
                const page = await pdfDoc.getPage(pageNum);
                const scale = 1.5;
                const viewport = page.getViewport({ scale });

                // Initialize Fabric Canvas
                const canvas = new Canvas(canvasElRef.current, {
                    width: viewport.width,
                    height: viewport.height,
                    backgroundColor: '#ffffff',
                    selection: true,
                    isDrawingMode: false, // Default to false
                });

                fabricRef.current = canvas;

                // Render PDF page to a temporary canvas
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = viewport.width;
                tempCanvas.height = viewport.height;
                const tempCtx = tempCanvas.getContext('2d');

                await page.render({
                    canvasContext: tempCtx,
                    viewport: viewport
                }).promise;

                // Create fabric Image from the rendered PDF
                const pdfImage = new FabricImage(tempCanvas, {
                    left: 0,
                    top: 0,
                    selectable: false,
                    evented: false,
                    hasControls: false,
                    hasBorders: false,
                    lockMovementX: true,
                    lockMovementY: true,
                });

                canvas.add(pdfImage);
                canvas.sendToBack(pdfImage);

                // Force a render
                canvas.requestRenderAll();

                if (isMounted) setIsLoaded(true);

            } catch (err) {
                console.error(`Error loading page ${pageNum}:`, err);
            }
        };

        initCanvas();

        return () => {
            isMounted = false;
            if (fabricRef.current) {
                fabricRef.current.dispose();
                fabricRef.current = null;
            }
        };
    }, [pdfDoc, pageNum]);


    // Update Tool Settings - This logic runs whenever tool/color/size changes
    useEffect(() => {
        const canvas = fabricRef.current;
        if (!canvas || !isLoaded) return;

        // Reset standard properties
        canvas.isDrawingMode = false;
        canvas.selection = true;
        canvas.defaultCursor = 'default';
        canvas.hoverCursor = 'move';

        // Clear previous event listeners for tools to ensure clean slate
        canvas.off('mouse:down');

        // Configure specific tool
        if (activeTool === 'pen') {
            canvas.isDrawingMode = true;
            // Ensure brush is instantiated
            if (!canvas.freeDrawingBrush) {
                canvas.freeDrawingBrush = new PencilBrush(canvas);
            }
            canvas.freeDrawingBrush.color = color;
            canvas.freeDrawingBrush.width = brushSize;

        } else if (activeTool === 'highlighter') {
            canvas.isDrawingMode = true;
            if (!canvas.freeDrawingBrush) {
                canvas.freeDrawingBrush = new PencilBrush(canvas);
            }

            // Hex to RGBA for opacity
            const r = parseInt(color.slice(1, 3), 16);
            const g = parseInt(color.slice(3, 5), 16);
            const b = parseInt(color.slice(5, 7), 16);
            canvas.freeDrawingBrush.color = `rgba(${r},${g},${b},0.3)`;
            canvas.freeDrawingBrush.width = brushSize * 4;

        } else if (activeTool === 'text') {
            canvas.defaultCursor = 'text';
            canvas.hoverCursor = 'text';
            canvas.selection = false;

            canvas.on('mouse:down', (opt) => {
                // Did we click on an existing object?
                if (opt.target) return;

                const pointer = canvas.getPointer(opt.e);
                const text = new IText('Type...', {
                    left: pointer.x,
                    top: pointer.y,
                    fill: color,
                    fontSize: brushSize * 5,
                });

                canvas.add(text);
                canvas.setActiveObject(text);
                text.enterEditing();
                text.selectAll();
                canvas.requestRenderAll();
            });

        } else if (activeTool === 'eraser') {
            canvas.defaultCursor = 'not-allowed';
            canvas.hoverCursor = 'not-allowed';
            canvas.selection = false;

            canvas.on('mouse:down', (opt) => {
                const target = opt.target;
                // Delete if it's an object and NOT the background PDF image
                // We identified PDF image by having property 'evented: false' usually, 
                // but 'opt.target' checks what was clicked.
                // Since PDF image is 'evented: false' and 'selectable: false',
                // it shouldn't even register as a target in opt.target usually.
                // But just in case, we check.
                if (target) {
                    canvas.remove(target);
                    canvas.requestRenderAll();
                }
            });
        }

        canvas.requestRenderAll();
    }, [activeTool, color, brushSize, isLoaded]); // Re-run when these change


    // Export functionality
    useImperativeHandle(ref, () => ({
        exportPage: () => {
            if (!fabricRef.current) return null;
            return fabricRef.current.toDataURL({
                format: 'png',
                multiplier: 1
            });
        },
        clear: () => {
            if (!fabricRef.current) return;
            const canvas = fabricRef.current;
            const objects = canvas.getObjects();

            // Remove everything except the bottom-most one (PDF)
            // Safest way: check some property we set
            objects.forEach(obj => {
                // If it's NOT the PDF image (which we can identify by it being locked/unselectable)
                // Or simpler: remove all, then re-add PDF? No, expensive.
                // PDF image is selectable: false.
                if (obj.selectable !== false) {
                    canvas.remove(obj);
                }
            });
            canvas.requestRenderAll();
        }
    }));

    return (
        <div className="shadow-xl rounded-lg overflow-hidden mb-8 bg-white" >
            <canvas ref={canvasElRef} />
        </div>
    );
});

export default PageCanvas;
