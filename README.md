# 🎆 Diwali Welcome Page 🎆

A beautiful, responsive Diwali-themed welcome page built with Flask backend and modern frontend technologies.

## Features

- ✨ **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- 🎨 **Beautiful Animations** - Floating diyas, particles, and fireworks
- 🎵 **Background Music** - Optional festive music with toggle
- ♿ **Accessibility** - Screen reader support, skip animations, keyboard navigation
- 🚀 **Fast Loading** - Optimized for performance (<2s load time)
- 🎯 **Interactive** - Click anywhere for fireworks, dynamic greetings
- 🌙 **Modern Stack** - Flask backend with RESTful API

## Quick Start

### Prerequisites
- Python 3.7+
- pip

### Installation

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the application:**
   ```bash
   python app.py
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5000`

## Project Structure

```
Welcome/
├── app.py                 # Flask application
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html        # Main HTML template
├── static/
│   ├── css/
│   │   └── styles.css    # Responsive CSS with animations
│   ├── js/
│   │   └── script.js     # Interactive JavaScript
│   ├── images/           # (Add your images here)
│   └── audio/           # (Add background music here)
└── README.md            # This file
```

## API Endpoints

- `GET /` - Main welcome page
- `GET /api/greeting` - Get random Diwali greeting
- `GET /skip` - Skip animation endpoint

## Customization

### Adding Your Logo
Place your logo in `static/images/` and update the logo section in `templates/index.html`

### Background Music
Add your Diwali music file as `static/audio/diwali-music.mp3`

### Colors & Branding
Edit the CSS variables in `static/css/styles.css` to match your brand colors

## Browser Support

- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+

## Performance Features

- Optimized animations with `requestAnimationFrame`
- Reduced motion support for accessibility
- Lazy loading for images
- Efficient particle systems
- Mobile-optimized interactions

## Deployment

### Local Development
```bash
python app.py
```

### Production (using Gunicorn)
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Docker (optional)
```dockerfile
FROM python:3.9-slim
COPY . /app
WORKDIR /app
RUN pip install -r requirements.txt
EXPOSE 5000
CMD ["python", "app.py"]
```

## License

MIT License - Feel free to use for your Diwali celebrations!

---

**Happy Diwali! 🪔 May your celebration be filled with light and joy! ✨**