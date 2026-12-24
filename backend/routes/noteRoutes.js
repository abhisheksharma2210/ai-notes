const router = require("express").Router();
const Note = require("../models/Note");
const auth = require("../middleware/auth");
const cache = require("../utils/cache");
const summarize = require("../utils/ai");

router.use(auth);

router.get("/", async (req, res) =>
  res.json(await Note.find({ user: req.userId }).sort({ _id: -1 }).limit(50).lean()));

router.post("/", async (req, res) =>
  res.json(await Note.create({ user: req.userId, text: req.body.text })));

router.delete("/:id", async (req, res) => {
  await Note.deleteOne({ _id: req.params.id, user: req.userId });
  res.json({ ok: true });
});
router.put("/:id", async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.user },
    { text: req.body.text, summary: "" },
    { new: true, runValidators: true }
  );
  if (!note) return res.status(404).json({ error: "Not found" });
  res.json(note);
});

router.post("/:id/summarize", async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.userId });
    if (!note) return res.status(404).json({ error: "Not found" });
    if (cache.has(note.text)) return res.json({ summary: cache.get(note.text) });

    note.summary = await summarize(note.text);
    await note.save();
    cache.set(note.text, note.summary);
    res.json({ summary: note.summary });
  } catch (err) {
  console.log("AI error:", err);
  res.status(500).json({ error: "AI failed" });
  }
});

module.exports = router;