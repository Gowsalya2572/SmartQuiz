const { extractContent, deleteFile, validateURL } = require('../services/extractionService');
const path = require('path');

// ─── POST /api/extract/file ───────────────────────────────────
// exports.extractFile = async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ success: false, message: 'No file uploaded' });
//     }

//     const ext = req.file.originalname.split('.').pop().toLowerCase();
//     const type = ext === 'pdf' ? 'pdf' : ext === 'docx' ? 'docx' : 'txt';

//     const content = await extractContent({ type, filePath: req.file.path });

//     // Clean up file after extraction
//     await deleteFile(req.file.path);

//     res.json({
//       success: true,
//       content,
//       wordCount: content.split(/\s+/).length,
//       sourceType: type,
//       originalName: req.file.originalname,
//     });
//   } catch (err) {
//     if (req.file) await deleteFile(req.file.path).catch(() => {});
//     next(err);
//   }
// };

// const fs = require('fs').promises;

// exports.extractFile = async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'No file uploaded',
//       });
//     }

//     const ext = req.file.originalname
//       .split('.')
//       .pop()
//       .toLowerCase();

//     const allowedTypes = ['pdf', 'docx', 'txt'];

//     if (!allowedTypes.includes(ext)) {
//       return res.status(400).json({
//         success: false,
//         message: 'Only PDF, DOCX and TXT files are supported',
//       });
//     }

//     // Supports both Multer memoryStorage and diskStorage
//     const buffer = req.file.buffer ||
//       (req.file.path ? await fs.readFile(req.file.path) : null);

//     if (!buffer) {
//       return res.status(400).json({
//         success: false,
//         message: 'Unable to read uploaded file',
//       });
//     }

//     const content = await extractContent({
//       type: ext,
//       buffer,
//     });

//     return res.json({
//       success: true,
//       content,
//       wordCount: content.split(/\s+/).length,
//       sourceType: ext,
//       originalName: req.file.originalname,
//     });

//   } catch (err) {
//     console.error('File extraction error:', err);
//     return next(err);

//   } finally {
//     if (req.file?.path) {
//       await deleteFile(req.file.path);
//     }
//   }
// };


exports.extractFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const ext = path.extname(req.file.originalname)
      .toLowerCase()
      .replace('.', '');

    const allowedTypes = ['pdf', 'docx', 'txt'];

    if (!allowedTypes.includes(ext)) {
      return res.status(400).json({
        success: false,
        message: 'Only PDF, DOCX, and TXT files are supported',
      });
    }

    const content = await extractContent({
      type: ext,
      buffer: req.file.buffer,
    });

    return res.json({
      success: true,
      content,
      wordCount: content.split(/\s+/).length,
      sourceType: ext,
      originalName: req.file.originalname,
    });

  } catch (err) {
    // console.error('File extraction failed:', err);

    // return res.status(500).json({
    //   success: false,
    //   message: 'File extraction failed',
    //   error: err.message,
    // });
    console.error('========== FILE EXTRACTION ERROR ==========');
  console.error('Message:', err.message);
  console.error('Stack:', err.stack);
  console.error('File:', req.file?.originalname);
  console.error('Mimetype:', req.file?.mimetype);
  console.error('============================================');

  return res.status(500).json({
    success: false,
    message: 'File extraction failed',
    error: err.message,
  });

  }
};


// ─── POST /api/extract/url ────────────────────────────────────
exports.extractURL = async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ success: false, message: 'URL is required' });
    }

    // Validate first (throws on bad URL/SSRF)
    validateURL(url);

    const content = await extractContent({ type: 'url', url });

    res.json({
      success: true,
      content,
      wordCount: content.split(/\s+/).length,
      sourceType: 'url',
      sourceUrl: url,
    });
  } catch (err) {
    next(err);
  }
};
