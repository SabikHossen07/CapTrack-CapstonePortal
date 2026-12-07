const mongoose = require('mongoose');

const GroupFileSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    size: {
        type: String,
        default: '0 KB'
    },
    folder: {
        type: String,
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('GroupFile', GroupFileSchema);
