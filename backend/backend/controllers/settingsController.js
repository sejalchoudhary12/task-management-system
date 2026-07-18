// ─────────────────────────────────────────────
// controllers/settingsController.js
// ─────────────────────────────────────────────
 
const Settings = require('../models/Settings');
 
// ─── GET SETTINGS ─────────────────────────────
// GET /api/settings
// Any logged-in user can view settings
exports.getSettings = async (req, res) => {
  try {
    // findOne() without filter → returns the first (and only) settings document
    let settings = await Settings.findOne();
 
    // If no settings exist yet, create default settings automatically
    if (!settings) {
      settings = await Settings.create({});
    }
 
    res.status(200).json({ settings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 
// ─── UPDATE SETTINGS ──────────────────────────
// PUT /api/settings
// Admin only
exports.updateSettings = async (req, res) => {
  try {
    // findOneAndUpdate:
    // {}               → find the first document (our singleton)
    // req.body         → the fields to update
    // { new: true }    → return the updated version
    // { upsert: true } → if no settings doc exists, CREATE one
    const settings = await Settings.findOneAndUpdate(
      {},
      req.body,
      { new: true, upsert: true, runValidators: true }
    );
 
    res.status(200).json({ message: 'Settings updated', settings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
 