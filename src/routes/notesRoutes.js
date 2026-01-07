const express = require('express');
const multer = require('multer');
const path = require('path');
const { createNote, getNotes, getNote, deleteNote } = require('../controllers/notesController');
const authenticate = require('../middleware/authMiddleware');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/audio');
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-originalname
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

// File filter - only allow audio files
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/m4a', 'audio/mp4', 'application/octet-stream'];
    const allowedExtensions = ['.mp3', '.wav', '.m4a'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only MP3, WAV, and M4A are allowed.'), false);
    }
  };

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max file size
  }
});

// All routes require authentication
router.use(authenticate);

// POST /notes - Upload new audio note
router.post('/', upload.single('audio'), createNote);

// GET /notes - Get all notes for current user
router.get('/', getNotes);

// GET /notes/:id - Get single note
router.get('/:id', getNote);

// DELETE /notes/:id - Delete note
router.delete('/:id', deleteNote);

module.exports = router;