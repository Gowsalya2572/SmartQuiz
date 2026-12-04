// const fs      = require('fs').promises;
// const path    = require('path');
// const axios   = require('axios');
// const cheerio = require('cheerio');

// const { CanvasFactory } = require('pdf-parse/worker');
// const { PDFParse } = require('pdf-parse');

// // ─── SSRF Protection: block private/loopback IPs ─────────────
// const { isIP } = require('net');
// const isPrivateIP = (hostname) => {
//   if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname)) return true;
//   return false;
// };

// const validateURL = (rawUrl) => {
//   let parsed;
//   try {
//     parsed = new URL(rawUrl);
//   } catch {
//     throw new Error('Invalid URL format');
//   }
//   if (!['http:', 'https:'].includes(parsed.protocol)) {
//     throw new Error('Only HTTP and HTTPS URLs are allowed');
//   }
//   if (isPrivateIP(parsed.hostname)) {
//     throw new Error('URL points to a private or restricted network address');
//   }
//   return parsed;
// };

// // ─── PDF ──────────────────────────────────────────────────────
// // const extractFromPDF = async (filePath) => {
// //   const pdfParse = require('pdf-parse');
// //   const buffer   = await fs.readFile(filePath);
// //   const data     = await pdfParse(buffer);
// //   return data.text?.trim() || '';
// // };

// // const extractFromPDF = async (filePath) => {
// //   const { PDFParse } = require("pdf-parse");

// //   const buffer = await fs.readFile(filePath);

// //   const parser = new PDFParse({
// //     data: new Uint8Array(buffer),
// //   });

// //   try {
// //     const result = await parser.getText();

// //     return result.text?.trim() || "";
// //   } finally {
// //     await parser.destroy();
// //   }
// // };
// const extractFromPDF = async (buffer) => {
//   const parser = new PDFParse({
//     data: new Uint8Array(buffer),
//     CanvasFactory,
//   });

//   try {
//     const result = await parser.getText();
//     return result.text?.trim() || '';
//   } finally {
//     await parser.destroy();
//   }
// };


// // ─── DOCX ─────────────────────────────────────────────────────
// const extractFromDOCX = async (filePath) => {
//   const mammoth = require('mammoth');
//   const result  = await mammoth.extractRawText({ path: filePath });
//   return result.value?.trim() || '';
// };

// // ─── TXT ──────────────────────────────────────────────────────
// const extractFromTXT = async (filePath) => {
//   const content = await fs.readFile(filePath, 'utf-8');
//   return content.trim();
// };

// // ─── URL ──────────────────────────────────────────────────────
// const extractFromURL = async (rawUrl) => {
//   const parsed = validateURL(rawUrl);

//   const response = await axios.get(parsed.href, {
//     timeout: 15000,
//     maxContentLength: 5 * 1024 * 1024, // 5 MB max
//     headers: {
//       'User-Agent': 'SmartQuiz-Bot/1.0 (Educational Content Extractor)',
//       Accept: 'text/html,application/xhtml+xml',
//     },
//     maxRedirects: 5,
//   });

//   const $ = cheerio.load(response.data);

//   // Remove non-content elements
//   $('script, style, noscript, nav, footer, header, aside, iframe, [role="navigation"], [aria-hidden="true"]').remove();

//   // Extract meaningful text from content areas
//   const content = $('article, main, .content, #content, .post, .entry, body')
//     .first()
//     .text()
//     || $('body').text();

//   return content
//     .replace(/\s+/g, ' ')
//     .trim()
//     .slice(0, 50000); // cap at 50k chars
// };

// // ─── Dispatcher ───────────────────────────────────────────────
// const extractContent = async (source) => {
//   const { type, filePath, url } = source;
//   let text = '';

//   switch (type) {
//     case 'pdf':  text = await extractFromPDF(filePath);  break;
//     case 'docx': text = await extractFromDOCX(filePath); break;
//     case 'txt':  text = await extractFromTXT(filePath);  break;
//     case 'url':  text = await extractFromURL(url);       break;
//     default:     throw new Error(`Unsupported source type: ${type}`);
//   }

//   if (!text || text.length < 100) {
//     throw new Error('Content is too short to generate meaningful questions. Please provide a document with more content.');
//   }

//   return text;
// };

// // ─── Cleanup uploaded file ────────────────────────────────────
// const deleteFile = async (filePath) => {
//   try {
//     await fs.unlink(filePath);
//   } catch {
//     /* ignore cleanup errors */
//   }
// };

// module.exports = { extractContent, deleteFile, validateURL };




const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const cheerio = require('cheerio');
const mammoth = require('mammoth');

// Load worker before PDFParse.
const { CanvasFactory } = require('pdf-parse/worker');
const { PDFParse } = require('pdf-parse');

// ─── SSRF Protection ──────────────────────────────────────────
const isPrivateIP = (hostname) => {
  if (
    /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname)
  ) {
    return true;
  }

  return false;
};

const validateURL = (rawUrl) => {
  let parsed;

  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are allowed');
  }

  if (isPrivateIP(parsed.hostname)) {
    throw new Error('URL points to a private or restricted network address');
  }

  return parsed;
};

// ─── PDF ──────────────────────────────────────────────────────
const extractFromPDF = async (buffer) => {
  const parser = new PDFParse({
    data: new Uint8Array(buffer),
    CanvasFactory,
  });

  try {
    const result = await parser.getText();
    return result.text?.trim() || '';
  } finally {
    await parser.destroy();
  }
};

// ─── DOCX ─────────────────────────────────────────────────────
const extractFromDOCX = async (buffer) => {
  const result = await mammoth.extractRawText({ buffer });
  return result.value?.trim() || '';
};

// ─── TXT ──────────────────────────────────────────────────────
const extractFromTXT = (buffer) => {
  return buffer.toString('utf-8').trim();
};

// ─── URL ──────────────────────────────────────────────────────
const extractFromURL = async (rawUrl) => {
  const parsed = validateURL(rawUrl);

  const response = await axios.get(parsed.href, {
    timeout: 15000,
    maxContentLength: 5 * 1024 * 1024,
    headers: {
      'User-Agent': 'SmartQuiz-Bot/1.0 (Educational Content Extractor)',
      Accept: 'text/html,application/xhtml+xml',
    },
    maxRedirects: 5,
  });

  const $ = cheerio.load(response.data);

  $('script, style, noscript, nav, footer, header, aside, iframe, [role="navigation"], [aria-hidden="true"]').remove();

  const content =
    $('article, main, .content, #content, .post, .entry, body')
      .first()
      .text() || $('body').text();

  return content
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50000);
};

// ─── Dispatcher ───────────────────────────────────────────────
const extractContent = async (source) => {
  const { type, buffer, url } = source;
  let text = '';

  if (type !== 'url' && !Buffer.isBuffer(buffer)) {
    throw new Error('Uploaded file buffer is missing or invalid');
  }

  switch (type) {
    case 'pdf':
      text = await extractFromPDF(buffer);
      break;

    case 'docx':
      text = await extractFromDOCX(buffer);
      break;

    case 'txt':
      text = extractFromTXT(buffer);
      break;

    case 'url':
      text = await extractFromURL(url);
      break;

    default:
      throw new Error(`Unsupported source type: ${type}`);
  }

  if (!text || text.length < 100) {
    throw new Error(
      'Content is too short to generate meaningful questions. Please provide a document with more content.'
    );
  }

  return text;
};

// ─── Cleanup uploaded file ────────────────────────────────────
const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch {
    // Ignore cleanup errors
  }
};

module.exports = {
  extractContent,
  deleteFile,
  validateURL,
};
