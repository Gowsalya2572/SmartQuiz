const { extractContent, deleteFile, validateURL } = require('../services/extractionService');
const path = require('path');

// ─── POST /api/extract/file ───────────────────────────────────
exports.extractFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const ext = req.file.originalname.split('.').pop().toLowerCase();
    const type = ext === 'pdf' ? 'pdf' : ext === 'docx' ? 'docx' : 'txt';

    const content = await extractContent({ type, filePath: req.file.path });

    // Clean up file after extraction
    await deleteFile(req.file.path);

    res.json({
      success: true,
      content,
      wordCount: content.split(/\s+/).length,
      sourceType: type,
      originalName: req.file.originalname,
    });
  } catch (err) {
    if (req.file) await deleteFile(req.file.path).catch(() => {});
    next(err);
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
