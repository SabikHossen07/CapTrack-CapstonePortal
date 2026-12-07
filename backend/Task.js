const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['todo', 'inProgress', 'completed'],
        default: 'todo'
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Low'
    },
    due: {
        type: String, // String representation e.g. "Oct 25" or "No Date"
        default: "No Date"
    },
    assignedTo: {
        type: String, // User's name or empty
        default: "Unassigned"
    }
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);
