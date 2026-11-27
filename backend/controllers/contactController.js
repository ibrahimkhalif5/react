const Contact = require('../models/Contact');

// Get all contact messages
exports.getAllContacts = async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.status(200).json(contacts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get one contact message by ID
exports.getContactById = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({ message: 'Contact not found' });
        }

        res.status(200).json(contact);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a contact message
exports.createContact = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        if (![name, email, subject, message].every((value) => typeof value === 'string' && value.trim())) {
            return res.status(400).json({ message: 'Name, email, subject, and message are required.' });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({ message: 'Please provide a valid email address.' });
        }

        const contact = new Contact({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() });
        const savedContact = await contact.save();

        res.status(201).json({ message: 'Message saved successfully.', contact: savedContact });
    } catch (error) {
        const isValidationError = error.name === 'ValidationError' || error.name === 'CastError';
        res.status(isValidationError ? 400 : 500).json({
            message: isValidationError ? error.message : 'Unable to save your message. Please try again.',
        });
    }
};

// Update a contact message
exports.updateContact = async (req, res) => {
    try {
        if (typeof req.body.isRead !== 'boolean') {
            return res.status(400).json({ message: 'Message status must be read or unread.' });
        }
        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            { $set: { isRead: req.body.isRead } },
            { returnDocument: 'after', runValidators: true }
        );

        if (!contact) {
            return res.status(404).json({ message: 'Contact not found' });
        }

        res.status(200).json(contact);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete one contact message
exports.deleteContact = async (req, res) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);

        if (!contact) {
            return res.status(404).json({ message: 'Contact not found' });
        }

        res.status(200).json({ message: 'Contact deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete all contact messages
exports.deleteAllContacts = async (req, res) => {
    try {
        await Contact.deleteMany();
        res.status(200).json({ message: 'All contacts deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
