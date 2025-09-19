const Contact = require('../models/Contact'); // Add this import at the top
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  }
});

exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ 
        success: false,
        error: "Missing required fields" 
      });
    }

    // Save to database
    const contact = await Contact.create({
      name,
      email,
      phone: phone || null,
      subject,
      message
    });

    // Email content
    const mailOptions = {
      from: `"Your App Name" <${process.env.GMAIL_USER}>`,
      to: 'gungunsharma0502@gmail.com',
      subject: `New Contact: ${subject}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `
    };

    // Send email
    await transporter.sendMail(mailOptions);

    res.status(201).json({
      success: true,
      message: "Thank you for contacting us!",
      data: contact
    });

  } catch (error) {
    console.error("Contact form error:", error);
    res.status(500).json({ 
      success: false,
      error: "Failed to process your request",
      details: error.message 
    });
  }
};