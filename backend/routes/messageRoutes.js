const express = require("express");
const router = express.Router();
const {
  sendMessage,
  getConversation,
  getRoomMessages,
  getConversations,
} = require("../controllers/messageController");
const { auth } = require("../middleware/auth");

router.get("/conversations", auth, getConversations);
router.get("/conversation/:userId", auth, getConversation);
router.get("/room/:roomId", auth, getRoomMessages);
router.post("/", auth, sendMessage);

module.exports = router;
