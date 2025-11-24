# Admin Interface Documentation

## Overview
The admin interface provides a comprehensive content management system for Truong Blog, allowing administrators and editors to manage posts, users, media, and site settings.

## Authentication & Authorization

### User Roles
- **Admin**: Full access to all features
- **Editor**: Can create/edit posts, manage comments, upload media
- **Author**: Can create/edit own posts only

### Login Process
1. Navigate to `/admin`
2. Enter email and password
3. System validates credentials
4. JWT token stored in httpOnly cookie
5. Redirect to admin dashboard

## Admin Dashboard (`/admin`)

### Overview Cards
- **Total Posts**: Count of all posts
- **Published Posts**: Count of published posts
- **Draft Posts**: Count of draft posts
- **Total Comments**: Count of all comments
- **Pending Comments**: Count of pending comments
- **Total Users**: Count of all users

### Recent Activity
- Latest posts created/updated
- Recent comments
- User registrations
- System notifications

### Quick Actions
- Create new post
- Upload media
- View pending comments
- Manage users

## Post Management (`/admin/posts`)

### Post List View
- **Columns**: Title, Author, Status, Published Date, Actions
- **Filters**: Status, Author, Date Range, Tags
- **Search**: Search by title or content
- **Sorting**: By date, title, status, author
- **Pagination**: 20 posts per page

### Post Editor (`/admin/posts/new` & `/admin/posts/[id]/edit`)

#### Form Fields
- **Title**: Required text input
- **Slug**: Auto-generated from title, editable
- **Content**: Rich text editor with markdown support
- **Excerpt**: Textarea for post summary
- **Featured Image**: File upload with preview
- **Additional Images**: Multiple file upload
- **Status**: Draft, Published, Archived
- **Publish Date**: Date/time picker
- **Tags**: Multi-select dropdown with create option
- **Categories**: Multi-select dropdown
- **SEO Settings**: Meta title, description, keywords

#### Rich Text Editor Features
- **Toolbar**: Bold, italic, underline, strikethrough
- **Headings**: H1-H6
- **Lists**: Ordered and unordered
- **Links**: Insert/edit links
- **Images**: Insert images from media library
- **Code**: Inline and block code
- **Tables**: Insert/edit tables
- **Markdown**: Toggle markdown mode
- **Preview**: Live preview of content

#### Auto-save
- Saves draft every 30 seconds
- Shows save status indicator
- Warns before leaving unsaved changes

### Post Actions
- **View**: Open post in new tab
- **Edit**: Open in editor
- **Duplicate**: Create copy of post
- **Delete**: Move to trash (soft delete)
- **Publish/Unpublish**: Toggle publication status

## Tag Management (`/admin/tags`)

### Tag List
- **Columns**: Name, Slug, Color, Post Count, Actions
- **Search**: Search by name
- **Sorting**: By name, post count, date created

### Tag Form
- **Name**: Required text input
- **Slug**: Auto-generated from name
- **Description**: Optional textarea
- **Color**: Color picker for tag display

### Tag Actions
- **Edit**: Modify tag details
- **Delete**: Remove tag (with post count warning)
- **Merge**: Merge with another tag

## Media Library (`/admin/media`)

### File Browser
- **Grid View**: Thumbnail grid with file details
- **List View**: Detailed list with metadata
- **Search**: Search by filename or alt text
- **Filter**: By file type, date, size
- **Sorting**: By name, date, size, type

### File Details
- **Preview**: Image/video preview
- **Metadata**: File size, dimensions, type, upload date
- **Alt Text**: Accessibility description
- **Usage**: List of posts using the file

### Upload Interface
- **Drag & Drop**: Drag files to upload area
- **File Picker**: Click to select files
- **Multiple Upload**: Upload multiple files at once
- **Progress**: Upload progress indicator
- **Validation**: File type and size validation

### File Actions
- **Download**: Download original file
- **Edit**: Edit alt text and metadata
- **Delete**: Remove file (with usage warning)
- **Copy URL**: Copy file URL to clipboard

## Comment Management (`/admin/comments`)

### Comment List
- **Columns**: Author, Content Preview, Post, Status, Date, Actions
- **Filters**: Status, Post, Date Range
- **Search**: Search by author name or content
- **Bulk Actions**: Approve, reject, mark as spam

### Comment Details
- **Author Info**: Name, email, IP address
- **Content**: Full comment text
- **Post Context**: Link to related post
- **Replies**: Nested comment threads
- **Moderation History**: Status changes

### Comment Actions
- **Approve**: Make comment visible
- **Reject**: Hide comment
- **Spam**: Mark as spam
- **Reply**: Respond to comment
- **Delete**: Permanently remove

## User Management (`/admin/users`)

### User List
- **Columns**: Name, Email, Role, Posts Count, Last Login, Actions
- **Filters**: Role, Status, Date Range
- **Search**: Search by name or email

### User Form
- **Personal Info**: Name, email, bio
- **Authentication**: Password (for new users)
- **Role**: Admin, Editor, Author
- **Social Links**: Twitter, GitHub, LinkedIn, etc.
- **Avatar**: Profile picture upload

### User Actions
- **Edit**: Modify user details
- **Reset Password**: Send password reset email
- **Suspend**: Temporarily disable account
- **Delete**: Permanently remove user

## Settings (`/admin/settings`)

### General Settings
- **Site Information**: Name, description, URL
- **Contact Info**: Email, phone, address
- **Social Media**: Links to social profiles
- **Analytics**: Google Analytics, tracking codes

### Content Settings
- **Posts Per Page**: Number of posts on blog listing
- **Comments**: Enable/disable comments, moderation
- **Newsletter**: Integration settings
- **SEO**: Default meta tags, sitemap settings

### Appearance Settings
- **Theme**: Light/dark mode settings
- **Colors**: Brand colors, accent colors
- **Fonts**: Font family, sizes
- **Logo**: Site logo upload

### Security Settings
- **Password Policy**: Minimum requirements
- **Session Timeout**: Auto-logout duration
- **Two-Factor Auth**: Enable/disable 2FA
- **API Keys**: External service keys

## Navigation

### Main Navigation
- **Dashboard**: Overview and quick actions
- **Posts**: Post management
- **Tags**: Tag management
- **Media**: Media library
- **Comments**: Comment moderation
- **Users**: User management
- **Settings**: Site configuration

### User Menu
- **Profile**: Edit user profile
- **Settings**: User preferences
- **Logout**: Sign out

## Responsive Design

### Mobile Layout
- **Collapsible Sidebar**: Hamburger menu
- **Touch-Friendly**: Large buttons and inputs
- **Swipe Gestures**: Navigate between items
- **Optimized Forms**: Stacked layout

### Tablet Layout
- **Sidebar**: Collapsible navigation
- **Two-Column**: Content and sidebar
- **Touch Targets**: Appropriate sizing

### Desktop Layout
- **Full Sidebar**: Always visible navigation
- **Multi-Column**: Efficient use of space
- **Keyboard Shortcuts**: Power user features

## Keyboard Shortcuts

- **Ctrl/Cmd + N**: New post
- **Ctrl/Cmd + S**: Save post
- **Ctrl/Cmd + P**: Preview post
- **Ctrl/Cmd + K**: Search
- **Esc**: Close modal/dialog
- **Tab**: Navigate form fields
- **Enter**: Submit form

## Accessibility

### WCAG Compliance
- **Keyboard Navigation**: All features accessible via keyboard
- **Screen Reader**: Proper ARIA labels and roles
- **Color Contrast**: Sufficient contrast ratios
- **Focus Indicators**: Clear focus states

### Features
- **Alt Text**: Required for all images
- **Headings**: Proper heading hierarchy
- **Form Labels**: Clear, descriptive labels
- **Error Messages**: Accessible error reporting

## Performance

### Optimization
- **Lazy Loading**: Load content as needed
- **Image Optimization**: Compress and resize images
- **Caching**: Cache frequently accessed data
- **Pagination**: Limit data loading

### Monitoring
- **Loading States**: Show progress indicators
- **Error Handling**: Graceful error recovery
- **Offline Support**: Basic offline functionality
- **Performance Metrics**: Track load times

## Security

### Authentication
- **JWT Tokens**: Secure session management
- **Password Hashing**: bcrypt encryption
- **Rate Limiting**: Prevent brute force attacks
- **Session Timeout**: Automatic logout

### Authorization
- **Role-Based Access**: Granular permissions
- **API Protection**: Secure API endpoints
- **File Upload**: Validate file types and sizes
- **Input Sanitization**: Prevent XSS attacks

## Backup & Recovery

### Data Backup
- **Automatic Backups**: Daily database backups
- **File Backups**: Media file backups
- **Export Options**: Export posts and settings
- **Version History**: Track changes

### Recovery Options
- **Restore Points**: Restore to previous state
- **Selective Restore**: Restore specific items
- **Import/Export**: Migrate data between instances
- **Emergency Access**: Admin recovery procedures
