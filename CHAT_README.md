# FinBot Chat Frontend

A modern, responsive chat interface for the FinBot AI banking assistant.

## Features

- **Real-time Chat**: Interactive chat interface with the FinBot AI
- **Intent Detection**: Visual indicators showing detected intent (PersonalFinance, FAQ, Investment, etc.)
- **Modern UI**: Clean, responsive design with Tailwind CSS
- **Quick Actions**: Pre-defined suggestion buttons for common queries
- **Session Management**: Maintains chat history during the session
- **Loading States**: Visual feedback while waiting for AI responses
- **Error Handling**: Graceful error handling with user-friendly messages

## How to Use

### 1. Access the Chat Page
Navigate to `/chat` in your browser or click the "Chat" link in the navigation bar.

### 2. Start Chatting
- Type your message in the input field
- Press Enter or click the Send button
- The AI will respond based on your query

### 3. Quick Actions
Use the suggestion buttons below the input field for common queries:
- "What's my balance?"
- "Show recent transactions"
- "How do I apply for a loan?"
- "Investment options"

### 4. Clear Chat
Click the "Clear Chat" button in the header to reset the conversation.

## API Integration

The chat interface integrates with the backend `/chat` endpoint:

- **Endpoint**: `POST /chat`
- **Request**: `{ message: string, user_id: number }`
- **Response**: `{ success: boolean, intent?: string, response?: string, source?: string }`

## Supported Intents

The chatbot can handle various types of queries:

- **PersonalFinance**: Account balance, transactions, spending analysis
- **FAQ**: General banking questions and information
- **Investment**: Investment-related queries and advice
- **Escalation**: Human agent requests and support
- **Accounts**: Account information and details

## Technical Details

### Components
- `Chat.tsx`: Main chat interface component
- `chatApi.ts`: API service for chat functionality

### Dependencies
- React 18 with TypeScript
- Tailwind CSS for styling
- Lucide React for icons
- Axios for API calls

### State Management
- Local state for messages and UI state
- Session-based chat history
- Real-time message updates

## Styling

The chat interface uses a modern design with:
- Blue color scheme for user messages
- Gray/white theme for bot messages
- Rounded corners and shadows
- Responsive layout for mobile and desktop
- Smooth animations and transitions

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Development

To run the frontend:

```bash
cd frontend
npm install
npm run dev
```

The chat interface will be available at `http://localhost:5173/chat`

## Backend Requirements

Make sure your backend is running at `http://localhost:8000` with the `/chat` endpoint available.

## Future Enhancements

- Voice input/output support
- File/image sharing
- Chat history persistence
- User authentication integration
- Real-time notifications
- Multi-language support
