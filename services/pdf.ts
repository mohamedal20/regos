import { MissingItem, Reservation } from '../types';
import { translations, Language } from '../utils/translations';

declare const window: Window & { jspdf: any };

// Use jsDelivr as primary for better CDN performance/CORS, fallback to raw GitHub
const FONT_URLS = [
  'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/amiri/Amiri-Regular.ttf',
  'https://raw.githubusercontent.com/google/fonts/main/ofl/amiri/Amiri-Regular.ttf'
];
const FONT_NAME = 'Amiri';
const FONT_FILE = 'Amiri-Regular.ttf';
const STORAGE_KEY_FONT = 'regus_pdf_font_amiri_v6'; // Bump version to force refresh

// Helper to fetch font and convert to clean Base64
async function fetchFontAsBase64(): Promise<string> {
  let lastError;
  
  for (const url of FONT_URLS) {
    try {
      console.log(`Attempting to fetch font from: ${url}`);
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const buffer = await response.arrayBuffer();
      // Basic validation: font file should be at least 10KB
      if (buffer.byteLength < 10000) {
        throw new Error('Fetched file is too small to be a font');
      }

      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return window.btoa(binary);
    } catch (e) {
      console.warn(`Failed to fetch font from ${url}`, e);
      lastError = e;
    }
  }
  throw lastError || new Error('All font sources failed');
}

async function prepareDocWithFont(doc: any): Promise<boolean> {
  let fontBase64 = localStorage.getItem(STORAGE_KEY_FONT);

  if (!fontBase64) {
    try {
      fontBase64 = await fetchFontAsBase64();
      if (fontBase64) {
        try {
          localStorage.setItem(STORAGE_KEY_FONT, fontBase64);
        } catch (e) {
          console.warn('LocalStorage full, font not cached');
        }
      }
    } catch (e) {
      console.error("CRITICAL: Could not load Arabic font.", e);
      return false;
    }
  }

  if (fontBase64) {
    try {
      doc.addFileToVFS(FONT_FILE, fontBase64);
      doc.addFont(FONT_FILE, FONT_NAME, 'normal');
      doc.setFont(FONT_NAME);
      return true;
    } catch (e) {
      console.error('Error adding font to jsPDF:', e);
      // If adding fails, maybe cache is corrupt? Clear it.
      localStorage.removeItem(STORAGE_KEY_FONT);
      return false;
    }
  }
  return false;
}

// Simple helper to detect Arabic
const isArabic = (text: string) => /[\u0600-\u06FF]/.test(text);

// We rely on the PDF viewer to handle BiDi (Right-to-Left) rendering for the text content.
const processText = (text: string) => {
  return text || '';
};

// Helper to convert 24h string (13:00) to 12h AM/PM (01:00 PM)
const formatTime12Hour = (timeStr: string): string => {
  if (!timeStr) return '';
  const [hourStr, minuteStr] = timeStr.split(':');
  const hour = parseInt(hourStr, 10);
  
  if (isNaN(hour)) return timeStr;

  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  
  // Pad minute if needed (though HTML time input usually gives 2 digits)
  return `${hour12}:${minuteStr} ${suffix}`;
};

export const exportMissingItemsPDF = async (items: MissingItem[], lang: Language) => {
  if (!window.jspdf) {
    alert('jsPDF library not loaded');
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const t = translations[lang];

  const fontLoaded = await prepareDocWithFont(doc);
  if (!fontLoaded && lang === 'ar') {
    alert('Arabic font failed to load. The PDF may not display text correctly. Check your internet connection.');
  }

  const isRtl = lang === 'ar';

  const tableColumn = [
    processText(t.missingItems.table.item),
    processText(t.missingItems.table.category),
    processText(t.missingItems.table.qty),
    processText(t.missingItems.table.priority),
    processText(t.missingItems.table.recorded),
    processText(t.missingItems.table.notes)
  ];

  if (isRtl) {
    tableColumn.reverse();
  }

  const tableRows: any[] = [];

  items.forEach(item => {
    const translatedCategory = t.enums[item.category] || item.category;
    const translatedPriority = t.enums[item.priority] || item.priority;

    const row = [
      processText(item.name),
      processText(translatedCategory),
      item.quantity,
      processText(translatedPriority),
      processText(item.dateRecorded),
      processText(item.notes)
    ];

    if (isRtl) {
      row.reverse();
    }
    tableRows.push(row);
  });

  // Header
  doc.setFontSize(18);
  if (fontLoaded) doc.setFont(FONT_NAME, 'normal');
  
  const title = processText(t.missingItems.title);
  doc.text(title, isRtl ? 195 : 14, 15, { align: isRtl ? 'right' : 'left' });
  
  // Subheader
  doc.setFontSize(10);
  const subtitle = processText(`${t.common.generatedOn}: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`);
  doc.text(subtitle, isRtl ? 195 : 14, 22, { align: isRtl ? 'right' : 'left' });

  doc.autoTable({
    startY: 28,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    styles: { 
      font: fontLoaded ? FONT_NAME : 'helvetica', 
      fontStyle: 'normal',
      overflow: 'linebreak',
      halign: isRtl ? 'right' : 'left',
      fontSize: 9,
      cellPadding: 3
    },
    headStyles: { 
      fillColor: [30, 41, 59],
      font: fontLoaded ? FONT_NAME : 'helvetica', 
      halign: isRtl ? 'right' : 'left',
      fontStyle: 'normal'
    },
  });

  doc.save(`missing_items_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const exportReservationsPDF = async (reservations: Reservation[], lang: Language) => {
  if (!window.jspdf) {
    alert('jsPDF library not loaded');
    return;
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('l'); 
  const t = translations[lang];

  const fontLoaded = await prepareDocWithFont(doc);
  if (!fontLoaded && lang === 'ar') {
    alert('Arabic font failed to load. The PDF may not display text correctly. Check your internet connection.');
  }

  const isRtl = lang === 'ar';

  const tableColumn = [
    processText(t.reservations.table.name),
    processText(t.reservations.table.contact),
    processText(t.reservations.table.type),
    processText(t.reservations.table.room),
    processText(t.reservations.table.date),
    processText(t.reservations.table.time),
    processText(t.reservations.table.notes)
  ];

  if (isRtl) {
    tableColumn.reverse();
  }
  
  const tableRows: any[] = [];

  reservations.forEach(res => {
    const translatedType = t.enums[res.type] || res.type;
    
    // Apply 12-hour format here
    const timeRange = `${formatTime12Hour(res.startTime)} - ${formatTime12Hour(res.endTime)}`;

    const row = [
      processText(res.fullName),
      `${res.phone}\n${res.email}`,
      processText(translatedType),
      processText(res.roomNumber),
      res.date,
      timeRange,
      processText(res.notes)
    ];

    if (isRtl) {
      row.reverse();
    }
    tableRows.push(row);
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(18);
  if (fontLoaded) doc.setFont(FONT_NAME, 'normal');
  
  const title = processText(t.reservations.title);
  doc.text(title, isRtl ? pageWidth - 14 : 14, 15, { align: isRtl ? 'right' : 'left' });
  
  // Subheader
  doc.setFontSize(10);
  const subtitle = processText(`${t.common.generatedOn}: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`);
  doc.text(subtitle, isRtl ? pageWidth - 14 : 14, 22, { align: isRtl ? 'right' : 'left' });

  doc.autoTable({
    startY: 28,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    styles: { 
      font: fontLoaded ? FONT_NAME : 'helvetica', 
      fontStyle: 'normal',
      overflow: 'linebreak',
      halign: isRtl ? 'right' : 'left',
      fontSize: 9,
      cellPadding: 3
    },
    headStyles: { 
      fillColor: [30, 41, 59],
      font: fontLoaded ? FONT_NAME : 'helvetica', 
      halign: isRtl ? 'right' : 'left',
      fontStyle: 'normal'
    },
  });

  doc.save(`reservations_${new Date().toISOString().split('T')[0]}.pdf`);
};