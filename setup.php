<?php
/**
 * Portfolio Website - Setup Script
 * Run this script once to set up the database.
 * Usage: php setup.php (command line) or access via browser
 */

echo "============================================\n";
echo "  Portfolio Website - Setup & Installation  \n";
echo "============================================\n\n";

// Database configuration
$host = readline("Database host [localhost]: ") ?: 'localhost';
$dbname = readline("Database name [portfolio_db]: ") ?: 'portfolio_db';
$username = readline("Database username [root]: ") ?: 'root';
$password = readline("Database password []: ");

echo "\n--- Connecting to MySQL...\n";

try {
    $pdo = new PDO("mysql:host=$host", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);

    // Create database
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbname` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "✓ Database '$dbname' created or already exists.\n";

    $pdo->exec("USE `$dbname`");

    // Create tables
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
    ");
    echo "✓ Table 'users' created.\n";

    $pdo->exec("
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
        ) ENGINE=InnoDB
    ");
    echo "✓ Table 'projects' created.\n";

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS about (
            id INT AUTO_INCREMENT PRIMARY KEY,
            content TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
    ");
    echo "✓ Table 'about' created.\n";

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS skills (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            icon VARCHAR(50) DEFAULT 'code',
            category VARCHAR(50) DEFAULT 'frontend'
        ) ENGINE=InnoDB
    ");
    echo "✓ Table 'skills' created.\n";

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS social_links (
            id INT AUTO_INCREMENT PRIMARY KEY,
            platform VARCHAR(50) NOT NULL,
            url VARCHAR(500) NOT NULL,
            icon VARCHAR(50) DEFAULT 'fab fa-link'
        ) ENGINE=InnoDB
    ");
    echo "✓ Table 'social_links' created.\n";

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS contact_info (
            id INT AUTO_INCREMENT PRIMARY KEY,
            label VARCHAR(100) NOT NULL,
            value VARCHAR(500) NOT NULL,
            icon VARCHAR(50) DEFAULT 'fas fa-info'
        ) ENGINE=InnoDB
    ");
    echo "✓ Table 'contact_info' created.\n";

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(255) NOT NULL,
            subject VARCHAR(255) DEFAULT '',
            message TEXT NOT NULL,
            is_read TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
    ");
    echo "✓ Table 'messages' created.\n";

    // Insert sample data
    echo "\n--- Inserting sample data...\n";

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE username = 'admin'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $adminPassword = readline("Set admin password [admin123]: ") ?: 'admin123';
        $hash = password_hash($adminPassword, PASSWORD_DEFAULT);
        $pdo->prepare("INSERT INTO users (username, password) VALUES (?, ?)")->execute(['admin', $hash]);
        echo "✓ Admin user created (username: admin, password: $adminPassword)\n";
    } else {
        echo "• Admin user already exists.\n";
    }

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM about");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO about (id, content) VALUES (1, 'Welcome to my portfolio! I am a passionate full-stack developer...')");
        echo "✓ Default about content inserted.\n";
    }

    // Skills start empty — manage from the admin panel

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM social_links");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("
            INSERT INTO social_links (platform, url, icon) VALUES
            ('GitHub', 'https://github.com', 'fab fa-github'),
            ('LinkedIn', 'https://linkedin.com', 'fab fa-linkedin-in'),
            ('Twitter', 'https://twitter.com', 'fab fa-twitter')
        ");
        echo "✓ Sample social links inserted.\n";
    }

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM contact_info");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("
            INSERT INTO contact_info (label, value, icon) VALUES
            ('Email', 'hello@example.com', 'fas fa-envelope'),
            ('Phone', '+1 (555) 123-4567', 'fas fa-phone'),
            ('Location', 'San Francisco, CA', 'fas fa-map-marker-alt')
        ");
        echo "✓ Sample contact info inserted.\n";
    }

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM projects");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("
            INSERT INTO projects (title, description, category, project_date) VALUES
            ('E-Commerce Platform', 'A full-stack e-commerce platform built with React and Node.js.', 'Web Development', '2025-12-15'),
            ('Mobile Fitness App', 'Cross-platform fitness tracking mobile application built with Flutter.', 'Mobile App', '2025-09-10'),
            ('AI Chat Interface', 'An intelligent chatbot interface powered by OpenAI API.', 'AI/ML', '2025-06-20')
        ");
        echo "✓ Sample projects inserted.\n";
    }

    echo "\n============================================\n";
    echo "  Setup Complete!                          \n";
    echo "============================================\n\n";
    echo "Next steps:\n";
    echo "1. Update api/config.php with your database credentials if needed.\n";
    echo "2. Open the site in your browser.\n";
    echo "3. Access admin panel at: /admin/\n";
    echo "4. Login with: admin / [your-password]\n";
    echo "5. Start managing your portfolio from the admin panel!\n\n";

} catch (PDOException $e) {
    echo "\n✗ ERROR: " . $e->getMessage() . "\n\n";
    echo "Troubleshooting:\n";
    echo "- Make sure MySQL is running\n";
    echo "- Check your database credentials\n";
    echo "- Verify the host is correct\n\n";
    exit(1);
}
