<?php
/**
 * Example mail configuration for the Pisairtel contact form.
 * Copy this file to mail.config.php and fill in real SMTP credentials.
 * mail.config.php is gitignored to protect passwords.
 */
return [
    'use_smtp' => true,
    'host' => 'smtp.example.com',
    'port' => 587,
    'encryption' => 'tls',
    'username' => 'your-smtp-username@example.com',
    'password' => 'your-smtp-password-or-app-password',
    'from_email' => 'noreply@pisairtel.com',
    'from_name' => 'Pisairtel Contact Form',
    'to_email' => 'info@pisairtel.com',
    'to_name' => 'Pisairtel Team',
];
