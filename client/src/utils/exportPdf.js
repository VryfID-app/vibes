import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportReportPdf(elementId, address) {
  // Prefer the dedicated high-contrast PDF layout; fall back to the web element
  const el = document.getElementById('pdf-layout-capture') || document.getElementById(elementId);
  if (!el) return;

  const prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'visible';

  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#FFFFFF',
    logging: false,
    windowWidth: 720,
  });

  document.body.style.overflow = prevOverflow;

  const imgData = canvas.toDataURL('image/jpeg', 0.95);
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 0;
  const usableW = pageW - margin * 2;
  const imgH = (canvas.height * usableW) / canvas.width;

  let yOffset = 0;
  let pageNum = 0;

  const startY = 0;
  const firstPageImgH = pageH;

  while (yOffset < imgH) {
    if (pageNum > 0) pdf.addPage();

    const srcY = (yOffset / imgH) * canvas.height;
    const sliceH = pageH;
    const srcH = (sliceH / imgH) * canvas.height;

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = Math.min(srcH, canvas.height - srcY);
    const ctx = sliceCanvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
    ctx.drawImage(canvas, 0, srcY, canvas.width, sliceCanvas.height, 0, 0, canvas.width, sliceCanvas.height);

    const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.95);
    const renderH = (sliceCanvas.height * usableW) / canvas.width;
    pdf.addImage(sliceData, 'JPEG', 0, 0, usableW, renderH);

    yOffset += sliceH;
    pageNum++;
  }

  const fileName = `vibes-report-${(address || 'report').replace(/[^a-z0-9]/gi, '-').toLowerCase().slice(0, 40)}.pdf`;
  pdf.save(fileName);
}
