# 🌊 PacifiChat app
status : Unfinished 
A modern, real-time chat application built with React, TypeScript, and Ably, featuring a beautiful ocean-themed UI and seamless real-time communication.

## ✨ Features

- **Real-time Chat**: Instant messaging powered by Ably
- **Modern React UI**: Built with React 18, TypeScript, and Framer Motion
- **Beautiful Design**: Ocean-themed UI with glass morphism effects
- **Responsive Layout**: Works perfectly on all devices
- **User Management**: Change usernames, see online users
- **Typing Indicators**: Know when someone is typing
- **Emoji Support**: Built-in emoji picker with ocean-themed emojis
- **Smooth Animations**: Powered by Framer Motion
- **Dark/Light Theme**: Toggle between themes
- **Character Count**: 500 character limit with live counter
- **System Messages**: Welcome messages and user notifications
- **API Endpoints**: Health checks and user statistics
- **Redis Integration**: Persistent message storage and user sessions
- **Message History**: Load recent messages when joining
- **User Sessions**: Track online users and their activity

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Ably account and API key
- Upstash Redis account (optional, for persistent storage)

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd pacifichetchat
   ```

2. **Install server dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   npm run install:client
   ```

4. **Set up your Ably API key**
   - Sign up at [ably.com](https://ably.com)
   - Get your API key from the dashboard
   - Update the `ABLY_API_KEY` in `client/src/App.tsx`

5. **Set up Redis (Optional)**
   - Sign up at [upstash.com](https://upstash.com)
   - Create a Redis database
   - Set environment variable: `UPSTASH_REDIS_REST_URL=your-redis-connection-string`

6. **Build the React app**
   ```bash
   npm run build
   ```

7. **Start the server**
   ```bash
   npm start
   ```

8. **Open your browser**
   Navigate to `http://localhost:3003`

## 🛠️ Development

### Development Mode (Full Stack)
```bash
npm run dev:full
```

### Development Mode (Server Only)
```bash
npm run dev
```

### Development Mode (Client Only)
```bash
npm run client
```

## 📁 Project Structure

```
pacifichetchat/
├── client/                    # React frontend
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── Chat.tsx     # Main chat component
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── TypingIndicator.tsx
│   │   │   ├── EmojiPicker.tsx
│   │   │   ├── UserPanel.tsx
│   │   │   └── WelcomeMessage.tsx
│   │   ├── services/         # Ably chat service
│   │   │   └── ablyChat.ts
│   │   ├── types/           # TypeScript types
│   │   │   └── chat.ts
│   │   ├── App.tsx          # Main app component
│   │   └── index.css        # Tailwind CSS
│   ├── package.json         # Client dependencies
│   └── tailwind.config.js   # Tailwind configuration
├── server.js                # Node.js server
├── services/                # Backend services
│   └── redisService.js     # Redis database service
├── package.json             # Server dependencies
├── env.example             # Environment variables template
└── README.md               # This file
```

## 🌐 API Endpoints

- `GET /` - Main chat application
- `GET /health` - Server health check
- `GET /api/status` - Server status and user count
- `GET /api/users` - List of connected users

## 🎨 Design Features

### Ocean Theme
- Custom ocean color palette
- Glass morphism effects
- Smooth animations and transitions
- Responsive design

### Components
- **Chat**: Main chat interface with real-time messaging
- **MessageBubble**: Individual message display with avatars
- **TypingIndicator**: Animated typing indicator
- **EmojiPicker**: Modal emoji selection
- **UserPanel**: User management and online users
- **WelcomeMessage**: Animated welcome screen

## 🔧 Configuration

### Ably Setup
1. Create an account at [ably.com](https://ably.com)
2. Create a new app
3. Copy your API key
4. Update `ABLY_API_KEY` in `client/src/App.tsx`

### Port Configuration
Change the default port by setting the `PORT` environment variable:
```bash
PORT=8080 npm start
```

### Environment Variables
Create a `.env` file in the root directory:
```env
PORT=3000
ABLY_API_KEY=your_ably_api_key_here
```

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers

## 🚨 Security Features

- XSS protection through message sanitization
- Input validation and length limits
- Username uniqueness checking
- Secure Ably configuration

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   PORT=3001 npm start
   ```

2. **Ably connection issues**
   - Verify your API key is correct
   - Check Ably dashboard for connection status
   - Ensure your account has sufficient credits

3. **Build errors**
   ```bash
   cd client
   npm install
   npm run build
   ```

### Logs
The server provides detailed logging:
- User connections/disconnections
- Message broadcasts
- Server statistics
- Error messages

## 🤝 Contributing

1. Fork the project
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/)
- Real-time messaging powered by [Ably](https://ably.com/)
- Animations by [Framer Motion](https://www.framer.com/motion/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons from [Lucide React](https://lucide.dev/)

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section
2. Review the server logs
3. Open an issue on the project repository

---

**Enjoy chatting in the ocean of conversations! 🌊🐠**
