# Interactive WebSocket Page

A real-time interactive webpage that allows multiple users to interact simultaneously from different devices. Built with Node.js, Express, and Socket.io.

## Features

- 🖱️ **Real-time mouse tracking** - See other users' cursors move in real-time
- 👆 **Interactive canvas** - Click anywhere to create visual effects visible to all users
- 💬 **Live chat** - Send messages that appear instantly for all connected users
- 👥 **User presence** - See who's online with unique colors for each user
- 📱 **Responsive design** - Works on desktop and mobile devices

## Local Development

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)

### Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```
   
   Or for auto-reload during development:
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

4. **Test with multiple devices:**
   - Open the same URL on different devices/browsers
   - All users will see each other's interactions in real-time

## Deployment to Render.com

### Option 1: Using render.yaml (Recommended)

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Create a new Web Service on Render:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Render will automatically detect the `render.yaml` file
   - Click "Apply" to deploy

3. **Your app will be live at:**
   `https://websocket-interactive-page.onrender.com` (or your custom domain)

### Option 2: Manual Setup on Render

1. **Create a new Web Service:**
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure the service:**
   - **Name:** `websocket-interactive-page` (or your choice)
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free (or choose a paid plan)

3. **Environment Variables:**
   - `NODE_ENV`: `production`
   - `PORT`: Render automatically sets this (no need to set manually)

4. **Deploy:**
   - Click "Create Web Service"
   - Render will build and deploy your app automatically

### Important Notes for Render.com

- **WebSocket Support:** Render.com supports WebSockets on all plans, including the free tier
- **Auto-Deploy:** Render automatically deploys when you push to your main branch
- **Health Check:** The app includes a `/health` endpoint for monitoring
- **Free Tier Limitations:** 
  - Services spin down after 15 minutes of inactivity
  - First request after spin-down may take 30-60 seconds
  - Consider upgrading to a paid plan for always-on service

## Project Structure

```
.
├── server.js          # Express server with Socket.io
├── package.json       # Dependencies and scripts
├── render.yaml        # Render.com configuration
├── public/            # Frontend files
│   ├── index.html    # Main HTML page
│   ├── style.css     # Styling
│   └── app.js        # Client-side WebSocket logic
└── README.md         # This file
```

## How It Works

1. **Server (`server.js`):**
   - Express server serves static files and handles WebSocket connections
   - Socket.io manages real-time communication between clients
   - Tracks connected users and broadcasts events to all clients

2. **Client (`public/app.js`):**
   - Connects to WebSocket server using Socket.io client
   - Sends mouse movements, clicks, and messages to server
   - Receives and displays events from other users
   - Renders interactive canvas with user cursors and effects

3. **Real-time Events:**
   - `mouseMove`: Broadcasts cursor position to all other users
   - `click`: Broadcasts click events with visual effects
   - `message`: Broadcasts chat messages
   - `userJoined`/`userLeft`: Notifies about user presence

## Customization

- **Canvas Size:** Modify canvas dimensions in `public/app.js` (`resizeCanvas` function)
- **Colors:** User colors are randomly generated (HSL format)
- **Styling:** Edit `public/style.css` to customize the appearance
- **Features:** Add new real-time features by extending the Socket.io event handlers

## Troubleshooting

### Connection Issues
- Check that your server is running
- Verify the WebSocket URL matches your deployment URL
- Check browser console for errors

### Render.com Deployment Issues
- Ensure `package.json` has correct `engines` specified
- Check build logs in Render dashboard
- Verify `startCommand` is set to `npm start`
- Make sure PORT environment variable is not hardcoded (use `process.env.PORT`)

## License

MIT
