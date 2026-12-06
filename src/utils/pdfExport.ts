import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

/**
 * Cleanly generates and downloads an official multi-page A4 PDF contract.
 * - Uses html2canvas-pro to seamlessly support Tailwind v4 OKLCH / modern CSS.
 * - Sets allowTaint: false and useCORS: true to prevent browser SecurityError during toDataURL export.
 * - Slices content at natural section boundaries to prevent splitting Amharic text, tables, and signatures.
 * - Eliminates box-shadow and JPEG compression artifacts to keep pages clean and free of unwanted lines.
 */
export async function generateCleanContractPdf(
  docElement: HTMLElement,
  fileName: string
): Promise<Blob> {
  // Store natural breakpoints measured directly inside the cloned 800px document layout
  const naturalBreakPoints: number[] = [];

  const canvas = await html2canvas(docElement, {
    scale: 2, // High resolution (300 DPI equivalent for A4 print)
    useCORS: true,
    allowTaint: false, // Disallow tainted canvas to guarantee toDataURL succeeds
    logging: false,
    backgroundColor: '#ffffff',
    windowWidth: 1200,
    imageTimeout: 15000,
    onclone: (clonedDoc) => {
      // 1. Hide any active modals, floating overlays, toasts, headers, or footers in the clone
      const overlays = clonedDoc.querySelectorAll('.fixed, [role="dialog"], header, footer');
      overlays.forEach((el) => {
        (el as HTMLElement).style.display = 'none';
      });

      // 2. Normalize printable container for standard A4 proportions (800px wide)
      const clonedContainer = clonedDoc.getElementById('printable-contract-document');
      if (clonedContainer) {
        clonedContainer.style.width = '800px';
        clonedContainer.style.maxWidth = '800px';
        clonedContainer.style.margin = '0 auto';
        clonedContainer.style.padding = '32px 36px';
        clonedContainer.style.border = 'none';
        clonedContainer.style.borderRadius = '0';
        clonedContainer.style.boxShadow = 'none';
        clonedContainer.style.backgroundColor = '#ffffff';

        // 3. Remove all box-shadows and text-shadows to prevent dark line/border artifacts
        const allDescendants = clonedContainer.querySelectorAll('*');
        allDescendants.forEach((child) => {
          const htmlEl = child as HTMLElement;
          if (htmlEl.style) {
            htmlEl.style.boxShadow = 'none';
            htmlEl.style.textShadow = 'none';
          }
        });

        // 4. Record natural section break coordinates in container-relative CSS pixels
        const containerRect = clonedContainer.getBoundingClientRect();
        const candidateElements = clonedContainer.querySelectorAll(
          'section, h1, h2, h3, table, tr, .border-t-2, .border-b-2'
        );

        candidateElements.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const bottomRel = Math.round(rect.bottom - containerRect.top);
          if (bottomRel > 50) {
            naturalBreakPoints.push(bottomRel);
          }
        });
      }
    },
  });

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  if (canvasWidth === 0 || canvasHeight === 0) {
    throw new Error('Canvas render produced an empty image.');
  }

  // Standard A4 aspect ratio (297mm height / 210mm width = ~1.4142857)
  const a4Ratio = 297 / 210;
  const pageCanvasHeight = Math.floor(canvasWidth * a4Ratio);

  // Map measured break points from 800px CSS coordinate space to canvas pixel coordinates
  const scaleRatio = canvasWidth / 800;
  const canvasBreakPoints = naturalBreakPoints
    .map((bp) => Math.round(bp * scaleRatio))
    .filter((y) => y > 0 && y < canvasHeight)
    .sort((a, b) => a - b);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  let currentY = 0;
  let pageIndex = 0;

  // Process and export each A4 page slice
  while (currentY < canvasHeight) {
    // If the remaining sliver is less than 20 canvas pixels, finish
    if (canvasHeight - currentY <= 20) {
      break;
    }

    pageIndex++;
    const idealCutY = currentY + pageCanvasHeight;
    let actualCutY = idealCutY;

    if (idealCutY < canvasHeight) {
      // Find a natural section boundary in the bottom 30% window of the page
      const minAcceptableBreak = currentY + Math.floor(pageCanvasHeight * 0.70);
      const suitableBreaks = canvasBreakPoints.filter(
        (bp) => bp >= minAcceptableBreak && bp <= idealCutY
      );

      if (suitableBreaks.length > 0) {
        // Cut right after the last fitting section with a small margin (6px)
        actualCutY = Math.max(...suitableBreaks) + 6;
      }
    } else {
      actualCutY = canvasHeight;
    }

    // Safety constraints
    if (actualCutY > canvasHeight) actualCutY = canvasHeight;

    // Guarantee forward progress by at least 150px
    if (actualCutY <= currentY + 100 && currentY + 100 < canvasHeight) {
      actualCutY = Math.min(canvasHeight, idealCutY);
    }

    const sliceHeight = actualCutY - currentY;
    if (sliceHeight <= 10) break;

    // Dedicated pure-white canvas for this exact A4 page
    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvasWidth;
    pageCanvas.height = pageCanvasHeight;
    const ctx = pageCanvas.getContext('2d');
    if (!ctx) break;

    // Fill white background to avoid transparent or grey edge artifacts
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

    // Draw only this page slice
    ctx.drawImage(
      canvas,
      0,
      currentY,
      canvasWidth,
      sliceHeight,
      0,
      0,
      canvasWidth,
      sliceHeight
    );

    if (pageIndex > 1) {
      pdf.addPage();
    }

    // Lossless PNG prevents dark compression lines along borders
    const pageDataUrl = pageCanvas.toDataURL('image/png');
    pdf.addImage(pageDataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');

    currentY = actualCutY;
  }

  let pdfBlob: Blob;
  try {
    pdfBlob = pdf.output('blob');
  } catch {
    pdfBlob = new Blob([pdf.output('arraybuffer')], { type: 'application/pdf' });
  }

  // Trigger PDF file download with fallback for mobile WebViews
  try {
    pdf.save(fileName);
  } catch (saveErr) {
    console.warn('pdf.save direct call failed, using blob link fallback:', saveErr);
    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 3000);
  }

  return pdfBlob;
}

