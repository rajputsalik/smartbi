/**
 * Dataset model - stores metadata and processed rows per upload
 */
const mongoose = require('mongoose');

const dataRowSchema = new mongoose.Schema(
  {
    date: Date,
    sales: Number,
    profit: Number,
    region: String,
    productCategory: String,
    quantity: Number,
    // Store raw values for flexibility
    raw: mongoose.Schema.Types.Mixed,
  },
  { _id: false }
);

const datasetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      default: 'Untitled Dataset',
    },
    originalFileName: String,
    columnMapping: {
      date: String,
      sales: String,
      profit: String,
      region: String,
      productCategory: String,
      quantity: String,
    },
    rows: [dataRowSchema],
    stats: {
      totalRows: Number,
      cleanedRows: Number,
      uploadedAt: Date,
    },
  },
  { timestamps: true }
);

// Index for fast queries by user and date range
datasetSchema.index({ userId: 1, 'rows.date': 1 });
datasetSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Dataset', datasetSchema);
