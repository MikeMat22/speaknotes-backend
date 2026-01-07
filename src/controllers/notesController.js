const prisma = require('../config/database');
const path = require('path');
const fs = require('fs');
const { transcribeAudio } = require('../services/whisperService');
const { generateSummaryAndTags } = require('../services/summaryService');

// POST /notes - Upload new audio note
const createNote = async (req, res) => {
    try {
      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          error: 'No audio file provided'
        });
      }
  
      const { title } = req.body;
      const audioUrl = `/uploads/audio/${req.file.filename}`;
  
      // Create note in database (without transcript first)
      const note = await prisma.note.create({
        data: {
          title: title || null,
          audioUrl,
          userId: req.user.id
        }
      });
  
      // Process audio in background
      transcribeAudio(audioUrl)
        .then(async (transcript) => {
          // Update note with transcript
          await prisma.note.update({
            where: { id: note.id },
            data: { transcript }
          });
          console.log(`Transcription completed for note ${note.id}`);
  
          // Generate summary and tags
          const { summary, tags } = await generateSummaryAndTags(transcript);
          await prisma.note.update({
            where: { id: note.id },
            data: { summary, tags }
          });
          console.log(`Summary and tags generated for note ${note.id}`);
        })
        .catch((error) => {
          console.error(`Processing failed for note ${note.id}:`, error);
        });
  
      res.status(201).json({
        message: 'Note created successfully. Processing in progress.',
        note
      });
  
    } catch (error) {
      console.error('Create note error:', error);
      res.status(500).json({
        error: 'Internal server error'
      });
    }
  };

// GET /notes - Get all notes for current user
const getNotes = async (req, res) => {
  try {
    const notes = await prisma.note.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ notes });

  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// GET /notes/:id - Get single note
const getNote = async (req, res) => {
  try {
    const { id } = req.params;

    const note = await prisma.note.findUnique({
      where: { id: parseInt(id) }
    });

    if (!note) {
      return res.status(404).json({
        error: 'Note not found'
      });
    }

    // Check if note belongs to current user
    if (note.userId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    res.json({ note });

  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// DELETE /notes/:id - Delete note
const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;

    const note = await prisma.note.findUnique({
      where: { id: parseInt(id) }
    });

    if (!note) {
      return res.status(404).json({
        error: 'Note not found'
      });
    }

    // Check if note belongs to current user
    if (note.userId !== req.user.id) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    // Delete audio file from disk
    const filePath = path.join(__dirname, '../../', note.audioUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete note from database
    await prisma.note.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      message: 'Note deleted successfully'
    });

  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

module.exports = {
  createNote,
  getNotes,
  getNote,
  deleteNote
};