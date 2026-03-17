const Message = require("../models/Message");
const User = require("../models/User");

// @desc    Send message
// @route   POST /api/messages
exports.sendMessage = async (req, res) => {
  try {
    const { receiver_id, room_id, content } = req.body;
    const message = await Message.create({
      sender_id: req.user._id,
      receiver_id,
      room_id: room_id || "",
      content,
    });
    const populated = await message.populate(
      "sender_id",
      "full_name avatar_url",
    );
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get conversation with a user
// @route   GET /api/messages/conversation/:userId
exports.getConversation = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender_id: req.user._id, receiver_id: req.params.userId },
        { sender_id: req.params.userId, receiver_id: req.user._id },
      ],
    })
      .populate("sender_id", "full_name avatar_url")
      .sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      {
        sender_id: req.params.userId,
        receiver_id: req.user._id,
        is_read: false,
      },
      { is_read: true },
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get group chat messages
// @route   GET /api/messages/room/:roomId
exports.getRoomMessages = async (req, res) => {
  try {
    const messages = await Message.find({ room_id: req.params.roomId })
      .populate("sender_id", "full_name avatar_url")
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get list of conversations
// @route   GET /api/messages/conversations
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get distinct users the current user has chatted with
    const sent = await Message.find({
      sender_id: userId,
      room_id: "",
    }).distinct("receiver_id");
    const received = await Message.find({
      receiver_id: userId,
      room_id: "",
    }).distinct("sender_id");

    const contactIds = [
      ...new Set([
        ...sent.map((s) => s.toString()),
        ...received.map((r) => r.toString()),
      ]),
    ];
    const contacts = await User.find({ _id: { $in: contactIds } }).select(
      "full_name avatar_url",
    );

    const conversations = [];
    for (const contact of contacts) {
      const lastMessage = await Message.findOne({
        $or: [
          { sender_id: userId, receiver_id: contact._id },
          { sender_id: contact._id, receiver_id: userId },
        ],
      }).sort({ createdAt: -1 });

      const unread = await Message.countDocuments({
        sender_id: contact._id,
        receiver_id: userId,
        is_read: false,
      });

      conversations.push({
        user: contact,
        lastMessage,
        unreadCount: unread,
      });
    }

    conversations.sort(
      (a, b) =>
        new Date(b.lastMessage?.createdAt) - new Date(a.lastMessage?.createdAt),
    );
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
