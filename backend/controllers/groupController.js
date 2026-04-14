// controllers/groupController.js - Group controller
const Group = require('../models/Group');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { getIO, getOnlineUsers } = require('../config/socket');

/**
 * @desc    Create a new group
 * @route   POST /api/groups
 * @access  Private
 */
const createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Create conversation for the group
    const conversation = await Conversation.create({
      participants: [req.user._id],
      isGroup: true,
    });

    // Create group
    const group = await Group.create({
      name,
      description: description || '',
      admin: req.user._id,
      members: [{ userId: req.user._id, role: 'admin' }],
      conversationId: conversation._id,
    });

    // Link conversation to group
    conversation.groupId = group._id;
    await conversation.save();

    await group.populate('members.userId', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      data: group,
    });
  } catch (error) {
    console.error('CreateGroup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get all groups for current user
 * @route   GET /api/groups
 * @access  Private
 */
const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      'members.userId': req.user._id,
    })
      .populate('admin', 'name avatar')
      .populate('members.userId', 'name avatar')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: groups,
    });
  } catch (error) {
    console.error('GetGroups error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get all available groups (for discovery)
 * @route   GET /api/groups/discover
 * @access  Private
 */
const discoverGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      'members.userId': { $ne: req.user._id },
    })
      .populate('admin', 'name avatar')
      .select('name description avatar members createdAt')
      .sort({ createdAt: -1 })
      .limit(20);

    // Add member count
    const groupsWithCount = groups.map((g) => ({
      ...g.toObject(),
      memberCount: g.members.length,
    }));

    res.json({
      success: true,
      data: groupsWithCount,
    });
  } catch (error) {
    console.error('DiscoverGroups error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Get group by ID
 * @route   GET /api/groups/:id
 * @access  Private
 */
const getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admin', 'name avatar')
      .populate('members.userId', 'name avatar role isOnline');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    res.json({
      success: true,
      data: group,
    });
  } catch (error) {
    console.error('GetGroupById error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Join a group
 * @route   POST /api/groups/:id/join
 * @access  Private
 */
const joinGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if already a member
    const isMember = group.members.some(
      (m) => m.userId.toString() === req.user._id.toString()
    );
    if (isMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this group',
      });
    }

    // Add member to group
    group.members.push({ userId: req.user._id, role: 'member' });
    await group.save();

    // Add user to group conversation
    await Conversation.findByIdAndUpdate(group.conversationId, {
      $addToSet: { participants: req.user._id },
    });

    // Notify group admin
    await Notification.create({
      recipient: group.admin,
      type: 'group_join',
      title: 'New Group Member',
      content: `${req.user.name} joined ${group.name}`,
      relatedId: group._id,
    });

    // Emit notification via socket
    try {
      const io = getIO();
      const onlineUsers = getOnlineUsers();
      const adminSocketId = onlineUsers.get(group.admin.toString());
      if (adminSocketId) {
        io.to(adminSocketId).emit('notification', {
          type: 'group_join',
          title: 'New Group Member',
          content: `${req.user.name} joined ${group.name}`,
          relatedId: group._id,
        });
      }
    } catch (e) { /* socket not init */ }

    res.json({
      success: true,
      message: 'Joined group successfully',
    });
  } catch (error) {
    console.error('JoinGroup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Leave a group
 * @route   POST /api/groups/:id/leave
 * @access  Private
 */
const leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Admin cannot leave (must delete group or transfer admin)
    if (group.admin.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Admin cannot leave the group. Delete or transfer ownership first.',
      });
    }

    // Remove member
    group.members = group.members.filter(
      (m) => m.userId.toString() !== req.user._id.toString()
    );
    await group.save();

    // Remove from conversation
    await Conversation.findByIdAndUpdate(group.conversationId, {
      $pull: { participants: req.user._id },
    });

    res.json({
      success: true,
      message: 'Left group successfully',
    });
  } catch (error) {
    console.error('LeaveGroup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

/**
 * @desc    Update group (admin only)
 * @route   PUT /api/groups/:id
 * @access  Private
 */
const updateGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only admin can update the group',
      });
    }

    const { name, description } = req.body;
    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    await group.save();

    res.json({
      success: true,
      message: 'Group updated successfully',
      data: group,
    });
  } catch (error) {
    console.error('UpdateGroup error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

/**
 * @desc    Delete group (admin only)
 * @route   DELETE /api/groups/:id
 * @access  Private
 */
const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    if (group.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only admin can delete the group',
      });
    }

    // Delete associated conversation
    await Conversation.findByIdAndDelete(group.conversationId);
    await Group.findByIdAndDelete(group._id);

    res.json({
      success: true,
      message: 'Group deleted successfully',
    });
  } catch (error) {
    console.error('DeleteGroup error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  createGroup,
  getGroups,
  discoverGroups,
  getGroupById,
  joinGroup,
  leaveGroup,
  updateGroup,
  deleteGroup,
};
