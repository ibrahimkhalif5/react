const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');

const contactController = require('../controllers/contactController');

// GET all contacts
router.get('/', protect, contactController.getAllContacts);

// GET one contact by ID
router.get('/:id', protect, contactController.getContactById);

// POST create contact
router.post('/', contactController.createContact);

// Only the read state is editable by the administrator.
router.put('/:id', protect, contactController.updateContact);

// DELETE one contact
router.delete('/:id', protect, contactController.deleteContact);

// DELETE all contacts
router.delete('/', protect, contactController.deleteAllContacts);

module.exports = router;
