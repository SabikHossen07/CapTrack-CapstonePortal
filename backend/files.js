const express = require('express');
const router = express.Router();
const GroupFile = require('../models/GroupFile');
const auth = require('../middleware/auth');

// Get files for a project
router.get('/:projectId', auth, async (req, res) => {
    try {
        const files = await GroupFile.find({ project: req.params.projectId }).sort({ createdAt: -1 });
        res.json(files);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Upload a file (simulated, no real file upload handling just db tracking)
router.post('/:projectId', auth, async (req, res) => {
    try {
        const { name, size, folder } = req.body;
        const file = new GroupFile({
            project: req.params.projectId,
            name,
            size,
            folder
        });
        await file.save();
        res.json(file);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
