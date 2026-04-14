// routes/groupRoutes.js - Group routes
const express = require('express');
const router = express.Router();
const {
  createGroup,
  getGroups,
  discoverGroups,
  getGroupById,
  joinGroup,
  leaveGroup,
  updateGroup,
  deleteGroup,
} = require('../controllers/groupController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createGroupSchema } = require('../validators/groupValidator');

// All group routes are protected
router.use(protect);

router.post('/', validate(createGroupSchema), createGroup);
router.get('/', getGroups);
router.get('/discover', discoverGroups);
router.get('/:id', getGroupById);
router.post('/:id/join', joinGroup);
router.post('/:id/leave', leaveGroup);
router.put('/:id', updateGroup);
router.delete('/:id', deleteGroup);

module.exports = router;
