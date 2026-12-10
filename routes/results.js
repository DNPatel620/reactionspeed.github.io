const express = require('express');

const router = express.Router();
const fields = ['game', 'mode', 'trialsMs', 'falseStarts'];

// Shared by preview and the future saved-result route.
function scoreReactionTest(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== fields.length ||
      !fields.every((field) => Object.hasOwn(input, field))) {
    return null;
  }
  if (input.game !== 'reaction' || input.mode !== 'normal' ||
      !Array.isArray(input.trialsMs) || input.trialsMs.length !== 5 ||
      !input.trialsMs.every((time) => Number.isInteger(time) && time >= 100 && time <= 2000) ||
      !Number.isSafeInteger(input.falseStarts) || input.falseStarts < 0) {
    return null;
  }
  const sorted = [...input.trialsMs].sort((a, b) => a - b);
  return { scoreMs: sorted[2], trialCount: 5 };
}

router.post('/tests/preview', (req, res) => {
  const contentType = req.get('content-type') || '';
  if (!/^application\/json(?:\s*;|\s*$)/i.test(contentType)) {
    return res.status(415).json({
      error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Send a JSON request body.' }
    });
  }
  const result = scoreReactionTest(req.body);
  if (!result) {
    return res.status(400).json({
      error: { code: 'INVALID_INPUT', message: 'Send five whole-number reaction times from 100 to 2000 ms and a valid false-start count.' }
    });
  }
  return res.json(result);
});

module.exports = { router, scoreReactionTest };
