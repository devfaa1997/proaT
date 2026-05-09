-- Portfolio Website Database Schema
-- Run this file to set up the database

CREATE DATABASE IF NOT EXISTS portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE portfolio_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Admin user is auto-created on first login via api/login.php
-- Username and password are set at first login attempt

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) DEFAULT 'Uncategorized',
    project_date DATE,
    image VARCHAR(255),
    link VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Sample project
INSERT IGNORE INTO projects (id, title, description, category, project_date, image, link) VALUES
(1, 'E-Commerce Platform', 'A full-stack e-commerce platform built with React and Node.js. Features include user authentication, product management, shopping cart, and payment integration.', 'Web Development', '2025-12-15', '', 'https://example.com'),
(2, 'Mobile Fitness App', 'A cross-platform mobile application for fitness tracking built with Flutter. Includes workout plans, progress tracking, and social features.', 'Mobile App', '2025-09-10', '', 'https://example.com'),
(3, 'AI Chat Interface', 'An intelligent chatbot interface powered by OpenAI API. Features real-time responses, context awareness, and multi-language support.', 'AI/ML', '2025-06-20', '', 'https://example.com');

-- About table
CREATE TABLE IF NOT EXISTS about (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO about (id, content) VALUES
(1, 'I am a passionate full-stack developer with over 3 years of experience building modern web applications. I specialize in creating responsive, user-friendly interfaces using cutting-edge technologies. My expertise spans across frontend frameworks, backend development, and cloud infrastructure.\n\nI believe in writing clean, maintainable code and delivering exceptional user experiences. When I''m not coding, you''ll find me exploring new technologies, contributing to open-source projects, or sharing knowledge through technical writing.');

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50) DEFAULT 'code',
    category VARCHAR(50) DEFAULT 'frontend'
) ENGINE=InnoDB;

-- Skills start empty — manage them from the admin panel

-- Social links table
CREATE TABLE IF NOT EXISTS social_links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    platform VARCHAR(50) NOT NULL,
    url VARCHAR(500) NOT NULL,
    icon VARCHAR(50) DEFAULT 'fab fa-link'
) ENGINE=InnoDB;

INSERT IGNORE INTO social_links (id, platform, url, icon) VALUES
(1, 'GitHub', 'https://github.com', 'fab fa-github'),
(2, 'LinkedIn', 'https://linkedin.com', 'fab fa-linkedin-in'),
(3, 'Twitter', 'https://twitter.com', 'fab fa-twitter');

-- Contact info table
CREATE TABLE IF NOT EXISTS contact_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    label VARCHAR(100) NOT NULL,
    value VARCHAR(500) NOT NULL,
    icon VARCHAR(50) DEFAULT 'fas fa-info'
) ENGINE=InnoDB;

INSERT IGNORE INTO contact_info (id, label, value, icon) VALUES
(1, 'Email', 'hello@example.com', 'fas fa-envelope'),
(2, 'Phone', '+1 (555) 123-4567', 'fas fa-phone'),
(3, 'Location', 'San Francisco, CA', 'fas fa-map-marker-alt');

-- Messages table (from contact form)
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) DEFAULT '',
    message TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
