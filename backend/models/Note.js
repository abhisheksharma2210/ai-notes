const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, index: true }, // index: तेज़ query
  text: { type: String, required: true, maxlength: 2000 },
  summary: String,
},
{ timestamps: true }
);
module.exports = mongoose.model("Note", schema);