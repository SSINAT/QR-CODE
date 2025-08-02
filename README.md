# Advanced QR Code Generator

A professional, full-stack QR code generator built with Next.js 14, featuring templates, bulk processing, custom styling, and file uploads.

## 🚀 Features

### 🎯 Core Functionality
- **Single QR Code Generation**: Create QR codes from URLs, text, or uploaded images
- **Template System**: Pre-built templates for common use cases (social media, business, WiFi, etc.)
- **Bulk Processing**: Generate up to 50 QR codes simultaneously
- **Custom Styling**: Full customization of colors, size, error correction, and margins
- **File Upload**: Upload images and generate QR codes linking to them

### 🎨 Templates Available
- **Website**: General website or landing page
- **Social Media**: Instagram, Twitter/X, Facebook, LinkedIn, YouTube
- **Business**: Email addresses, phone numbers
- **WiFi**: Network credentials sharing
- **And more...**

### 🛠️ Technical Features
- **Next.js 14 App Router**: Modern React framework with server-side rendering
- **TypeScript**: Full type safety throughout the application
- **Tailwind CSS**: Responsive, modern UI design
- **shadcn/ui**: High-quality, accessible UI components
- **File Upload API**: Secure file handling with validation
- **QR Code Library**: High-quality QR code generation with customization

## 📦 Installation

1. **Clone or download the project**
2. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`
3. **Run the development server**:
   \`\`\`bash
   npm run dev
   \`\`\`
4. **Open your browser** and navigate to `http://localhost:3000`

## 🎯 Usage

### Single QR Code Generation
1. Navigate to the "Single QR Code" tab
2. Choose between URL/Text input or file upload
3. Enter your content or select a file
4. Click "Generate QR Code"
5. Download your QR code as PNG

### Using Templates
1. Go to the "Templates" tab
2. Select a template (Website, Social Media, Email, etc.)
3. Fill in the required information
4. Generate and download your QR code

### Bulk Processing
1. Switch to the "Bulk Processing" tab
2. Enter multiple URLs (one per line)
3. Optional: Add labels using format `URL,Label`
4. Click "Generate All QR Codes"
5. Download individual QR codes or all at once

### Custom Styling
1. Visit the "Custom Styling" tab
2. Adjust colors, size, error correction level
3. Toggle margin settings
4. See live preview of your changes
5. Apply to any generated QR code

## 🔧 Configuration

### File Upload Settings
- **Maximum file size**: 10MB
- **Supported formats**: PNG, JPG, JPEG, GIF, WebP, BMP
- **Storage location**: `public/uploads/`

### QR Code Settings
- **Size range**: 100px - 400px
- **Error correction levels**: L (7%), M (15%), Q (25%), H (30%)
- **Color customization**: Full hex color support
- **Margin control**: Optional white space around QR code

## 📁 Project Structure

\`\`\`
├── app/
│   ├── api/
│   │   └── upload/
│   │       └── route.ts          # File upload API endpoint
│   ├── globals.css               # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Main application
├── components/
│   └── ui/                      # shadcn/ui components
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── select.tsx
│       ├── slider.tsx
│       ├── tabs.tsx
│       └── textarea.tsx
├── public/
│   └── uploads/                 # Uploaded files storage
├── next.config.mjs              # Next.js configuration
├── package.json                 # Dependencies and scripts
├── tailwind.config.ts           # Tailwind CSS configuration
└── tsconfig.json               # TypeScript configuration
\`\`\`

## 🚀 Deployment

### Deploy to Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy with one click
4. Your QR generator will be live!

### Deploy to Other Platforms
The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🔒 Security Features

- **File validation**: Strict file type and size checking
- **Secure uploads**: UUID-based file naming prevents conflicts
- **Input sanitization**: All user inputs are validated
- **Security headers**: XSS protection and content type validation

## 🎨 Customization

### Adding New Templates
Edit the `QR_TEMPLATES` array in `app/page.tsx`:

\`\`\`typescript
{
  id: "custom",
  name: "Custom Template",
  icon: <YourIcon className="w-4 h-4" />,
  placeholder: "Enter your format",
  description: "Description of your template",
  prefix: "optional-prefix:"
}
\`\`\`

### Styling Modifications
- Modify `app/globals.css` for global styles
- Update Tailwind classes in components
- Customize color schemes in the styling tab

## 📊 Features Overview

| Feature | Description | Status |
|---------|-------------|--------|
| Single QR Generation | Create individual QR codes | ✅ Complete |
| Template System | Pre-built templates for common uses | ✅ Complete |
| Bulk Processing | Generate multiple QR codes at once | ✅ Complete |
| Custom Styling | Full appearance customization | ✅ Complete |
| File Upload | Upload and link to images | ✅ Complete |
| Download Options | PNG download for all QR codes | ✅ Complete |
| Responsive Design | Works on all device sizes | ✅ Complete |
| Error Handling | Comprehensive validation and feedback | ✅ Complete |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

If you encounter any issues:
1. Check the console for error messages
2. Ensure all dependencies are installed
3. Verify file permissions for uploads directory
4. Check Next.js and React versions compatibility

## 🔮 Future Enhancements

- [ ] QR code analytics and tracking
- [ ] Logo embedding in QR codes
- [ ] SVG and PDF export formats
- [ ] QR code history and management
- [ ] Team collaboration features
- [ ] API endpoints for programmatic access
- [ ] Advanced batch operations
- [ ] QR code scanning functionality

---

**Built with ❤️ using Next.js 14, TypeScript, and Tailwind CSS**
