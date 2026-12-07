const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const auth = require('../middleware/auth');

// Get messages for a project
router.get('/:projectId', auth, async (req, res) => {
    try {
        const messages = await Message.find({ project: req.params.projectId })
            .populate('sender', 'name role')
            .sort({ createdAt: 1 });
        res.json(messages);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Post a message
router.post('/:projectId', auth, async (req, res) => {
    try {
        const { text } = req.body;
        const message = new Message({
            project: req.params.projectId,
            sender: req.user.id,
            text
        });
        await message.save();
        const populatedMessage = await Message.findById(message._id).populate('sender', 'name role');
        res.json(populatedMessage);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
