# Portfolio Website with Admin Panel

A modern, responsive portfolio website with a full-featured admin panel. Built with HTML, CSS, JavaScript, and PHP.

## Features

### Frontend Portfolio
- Modern dark theme with gradient accents
- Fully responsive (desktop, tablet, mobile)
- Hero section with typewriter effect
- About Me section (dynamic content from admin)
- Skills section with category filtering and animations
- Portfolio/Projects section with filtering and detail modal
- Contact form with validation (messages stored in database)
- Social media links
- Smooth scroll navigation
- Scroll-triggered animations
- SEO-friendly structure
- Fast loading with lazy image loading

### Admin Panel
- Secure login with PHP sessions
- Dashboard with statistics overview
- Projects CRUD (add, edit, delete with image upload)
- About Me text editor
- Skills management (add, edit, delete)
- Social links management
- Contact information management
- Messages inbox (view, mark read, delete)

## Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache with mod_rewrite (or any PHP-compatible web server)
- PHP extensions: PDO, mysqli, session, json

## Installation

### Option 1: Quick Setup (Recommended)

1. **Extract files** to your web server directory (e.g., `htdocs`, `www`, or `public_html`)

2. **Run the setup script** from command line:
   ```
   php setup.php
   ```
   Follow the prompts to set up the database and create your admin account.

### Option 2: Manual Setup

1. **Extract files** to your web server directory

2. **Create the database**:
   - Open phpMyAdmin or your MySQL client
   - Run the `database.sql` file to create all tables and sample data
   - Or manually: `mysql -u root -p < database.sql`

3. **Configure database connection**:
   - Open `api/config.php`
   - Update `$host`, `$dbname`, `$username`, `$password` if needed

4. **Set admin password**:
   - After creating the database, you need to set an admin password
   - Run: `php -r "echo password_hash('your-password', PASSWORD_DEFAULT);"`
   - Copy the hash and update it in the database: `UPDATE users SET password = 'hash' WHERE username = 'admin';`
   - Or use the web setup page described below.

### Option 3: Web Browser Setup

If you can't use the command line:
1. Place files in your web server directory
2. Import `database.sql` through phpMyAdmin
3. Update `api/config.php` with your DB credentials
4. Create an admin password hash at: https://www.php.net/password_hash
5. Insert into users table manually

## Usage

### Admin Panel Access

Open `/admin/` in your browser (e.g., `http://localhost/portfolio/admin/`)

**Default login:** `admin` / `admin123`
(Change this immediately after first login!)

### Managing Content

**Projects:**
- Go to Projects section in admin panel
- Click "Add Project" to create a new project
- Fill in title, description, category, date, and project link
- Upload an image using the drag-and-drop upload area
- Edit or delete existing projects using the action buttons

**About Me:**
- Go to About Me section
- Edit the text content
- Click "Save"

**Skills:**
- Go to Skills section
- Add new skills with name, category, and Font Awesome icon
- Edit or delete existing skills

**Social Links:**
- Add social media platforms with URLs and icons
- These appear in the hero section and contact area

**Contact Info:**
- Update email, phone, and location displayed on the contact section

**Messages:**
- View messages sent from the contact form
- Mark as read or delete

## File Structure

```
/
├── index.html              # Main portfolio page
├── database.sql            # Database schema + sample data
├── setup.php               # Interactive setup script
├── .htaccess               # Apache configuration
├── README.md               # This file
│
├── api/                    # PHP API endpoints
│   ├── config.php          # Database connection & helpers
│   ├── login.php           # Login authentication
│   ├── logout.php          # Logout
│   ├── check-auth.php      # Session check
│   ├── projects.php        # Projects CRUD
│   ├── about.php           # About content management
│   ├── skills.php          # Skills CRUD
│   ├── social.php          # Social links CRUD
│   ├── contact.php         # Contact info + message handling
│   ├── messages.php        # Messages management
│   └── upload.php          # Image upload handler
│
├── admin/                  # Admin panel
│   ├── index.html          # Admin SPA
│   ├── login.html          # Login page
│   ├── css/
│   │   └── admin.css       # Admin styles
│   └── js/
│       └── admin.js        # Admin functionality
│
├── assets/                 # Frontend assets
│   ├── css/
│   │   └── style.css       # Portfolio styles
│   └── js/
│       └── main.js         # Portfolio functionality
│
└── uploads/                # Uploaded images
```

## Customization

### Changing Colors

Edit CSS custom properties in `assets/css/style.css`:

```css
:root {
    --bg-primary: #0a0a0f;
    --bg-secondary: #12121a;
    --accent-1: #6c5ce7;
    --accent-2: #a29bfe;
    --accent-teal: #00cec9;
    /* ... */
}
```

### Changing Hero Content

The hero name, greeting, and description are in `index.html`. The typewriter words are in `assets/js/main.js`.

### Adding Custom Fonts

Update the Google Fonts import in `assets/css/style.css` and `admin/css/admin.css`.

## Security Notes

1. **Change the default password** immediately after first login
2. The `.htaccess` file protects sensitive files
3. Uploaded files are restricted to image types only
4. Session-based authentication protects all write operations
5. SQL injection is prevented via prepared statements

## Troubleshooting

**"Database connection failed"**
- Verify MySQL is running
- Check credentials in `api/config.php`
- Ensure the database exists

**"401 Unauthorized"**
- Login session expired
- Clear cookies and login again

**Image upload fails**
- Check `uploads/` directory has write permissions (775)
- File size limit is 5MB
- Allowed types: JPG, PNG, GIF, WebP, SVG

**Admin login doesn't work**
- Run the setup script again
- Or manually update password hash in the users table

## License

MIT License - feel free to use, modify, and distribute.

## Support

For questions or issues, please open an issue on the repository.
