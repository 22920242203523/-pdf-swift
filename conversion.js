"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const promises_1 = __importDefault(require("fs/promises"));
const conversion_1 = require("../services/conversion");
const router = express_1.default.Router();
// Multer storage configuration
const storage = multer_1.default.diskStorage({
    destination: async (req, file, cb) => {
        const uploadDir = path_1.default.join(__dirname, '../../uploads');
        try {
            await promises_1.default.mkdir(uploadDir, { recursive: true });
            cb(null, uploadDir);
        }
        catch (error) {
            cb(error, '');
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${file.fieldname}-${uniqueSuffix}.pdf`);
    }
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});
// Conversion endpoint
router.post('/convert', upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const { removeWatermark } = req.body;
        const pdfPath = req.file.path;
        const fileName = path_1.default.basename(req.file.originalname, '.pdf');
        // Convert PDF to PPTX
        const pptxPath = await (0, conversion_1.convertPdfToPptx)(pdfPath, {
            removeWatermark: removeWatermark === 'true' || removeWatermark === true
        });
        // Send the PPTX file for download
        res.download(pptxPath, `${fileName}.pptx`, async (err) => {
            // Clean up files after download
            try {
                await promises_1.default.unlink(pdfPath);
                await promises_1.default.unlink(pptxPath);
            }
            catch (cleanupError) {
                console.error('Error cleaning up files:', cleanupError);
            }
            if (err) {
                console.error('Error sending file:', err);
                res.status(500).json({ error: 'Error sending file' });
            }
        });
    }
    catch (error) {
        console.error('Conversion error:', error);
        res.status(500).json({ error: 'Conversion failed' });
    }
});
// Watermark detection endpoint
router.post('/detect-watermark', upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        // TODO: Implement actual watermark detection
        // For now, return a random result for demo purposes
        const hasWatermark = Math.random() > 0.5;
        // Clean up the file
        await promises_1.default.unlink(req.file.path);
        res.json({ hasWatermark });
    }
    catch (error) {
        console.error('Watermark detection error:', error);
        res.status(500).json({ error: 'Watermark detection failed' });
    }
});
exports.default = router;
//# sourceMappingURL=conversion.js.map