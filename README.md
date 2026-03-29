# Online Multiplayer Quiz System with Leaderboard

A real-time multiplayer quiz application where multiple users can join a quiz session, answer MCQ questions, and see their scores updated instantly on a leaderboard.

## Features

- **Real-time Multiplayer**: Multiple users can join the same quiz room simultaneously
- **Live Leaderboard**: Dynamic leaderboard using Max Heap algorithm for efficient Top-K player retrieval
- **Timer-based Questions**: 15 seconds per question with visual countdown
- **Instant Score Updates**: Real-time score updates using WebSockets (Socket.io)
- **Modern UI**: Responsive design with Bootstrap and custom CSS animations
- **Question Management**: MCQ questions with 4 options and one correct answer

## Technology Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Bootstrap 5.3.0
- Font Awesome 6.0.0
- Socket.io Client

### Backend
- Node.js with Express.js
- Socket.io for real-time communication
- MongoDB with Mongoose ODM
- CORS for cross-origin requests

### Data Structures & Algorithms
- **HashMap**: For O(1) user score storage and retrieval
- **Max Heap**: For efficient Top-K leaderboard operations (O(log n) insertions, O(1) top element access)

## Project Structure

```
online-multiplayer-quiz-system/
├── frontend/
│   ├── index.html          # Join page
│   ├── quiz.html           # Quiz interface
│   ├── style.css           # Custom styles
│   └── script.js           # Frontend JavaScript
├── backend/
│   ├── server.js           # Main server file
│   ├── quizController.js   # Quiz logic and timer management
│   └── leaderboard.js      # Max Heap leaderboard implementation
├── database/
│   └── models/
│       ├── User.js         # User schema
│       └── Question.js     # Question schema
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (installed and running)
- npm or yarn

### Step 1: Clone and Install Dependencies

```bash
# Navigate to project directory
cd online-multiplayer-quiz-system

# Install dependencies
npm install
```

### Step 2: Set up Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/quiz-system

# Server Port (optional, defaults to 3000)
PORT=3000
```

### Step 3: Start MongoDB

Make sure MongoDB is running on your system:

```bash
# On Windows (if installed as service)
net start MongoDB

# On macOS/Linux
mongod
```

### Step 4: Run the Application

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The application will be available at `http://localhost:3000`

## How to Play

1. **Join the Quiz**: Open `http://localhost:3000` in your browser
2. **Enter Username**: Choose a username (3-20 characters)
3. **Start Playing**: Answer multiple-choice questions within 15 seconds
4. **Watch Leaderboard**: See real-time rankings updated instantly
5. **Score Points**: Earn 10 points for each correct answer

## Game Rules

- Each question has 4 options with only one correct answer
- 15 seconds timer per question
- 10 points awarded for correct answers
- No points for incorrect or unanswered questions
- Quiz consists of 10 questions
- Leaderboard updates in real-time

## Sample Quiz Questions

The system includes 10 sample questions covering various topics:

1. **Geography**: Capital cities, oceans, countries
2. **Science**: Planets, elements, physics
3. **History**: World events, historical figures
4. **Technology**: Programming languages, web concepts
5. **General Knowledge**: Basic facts and trivia

## API Endpoints

### GET `/`
- Returns the join page (index.html)

### GET `/quiz`
- Returns the quiz interface (quiz.html)

### GET `/api/questions`
- Returns all questions from the database
- Used for question management and testing

## Socket.io Events

### Client to Server Events

- `join-quiz`: Join the quiz room with username
- `submit-answer`: Submit answer for current question

### Server to Client Events

- `quiz-state`: Initial quiz state when joining
- `new-question`: New question with timer
- `answer-feedback`: Feedback on submitted answer
- `leaderboard-update`: Updated leaderboard data
- `user-count`: Current number of online users
- `quiz-completed`: Final results when quiz ends
- `quiz-reset`: Quiz reset notification

## Database Schema

### User Model
```javascript
{
  username: String (required, unique),
  email: String (optional, unique),
  totalScore: Number (default: 0),
  gamesPlayed: Number (default: 0),
  bestScore: Number (default: 0),
  averageScore: Number (default: 0),
  correctAnswers: Number (default: 0),
  totalAnswers: Number (default: 0),
  createdAt: Date,
  lastActive: Date
}
```

### Question Model
```javascript
{
  question: String (required),
  options: [String] (required, 4 items),
  correctAnswer: Number (required, 0-3),
  category: String (optional),
  difficulty: String (optional: Easy/Medium/Hard),
  points: Number (default: 10),
  timeLimit: Number (default: 15),
  isActive: Boolean (default: true)
}
```

## Algorithm Implementation

### Max Heap Leaderboard

The leaderboard uses a custom Max Heap implementation for efficient operations:

- **Insert**: O(log n) - Adding new player scores
- **Update**: O(log n) - Updating existing player scores
- **Get Top-K**: O(k) - Retrieving top K players
- **Player Lookup**: O(1) - Using HashMap for direct access

### Key Features

1. **HashMap Integration**: Fast O(1) score lookups
2. **Heap Position Tracking**: Efficient updates without rebuilding
3. **Rank Calculation**: Real-time rank determination
4. **Memory Efficient**: Only stores necessary data

## Development Notes

### Code Structure
- **Modular Design**: Separate controllers for quiz logic and leaderboard
- **Event-Driven**: Socket.io handles real-time communication
- **Error Handling**: Comprehensive error handling throughout
- **Comments**: Detailed code documentation

### Performance Optimizations
- **Efficient Data Structures**: Max Heap for leaderboard operations
- **Real-time Updates**: Only send necessary data over WebSockets
- **Caching**: Client-side caching for better UX
- **Lazy Loading**: Load questions only when needed

### Security Considerations
- **Input Validation**: Username validation and sanitization
- **Rate Limiting**: Prevent spam and abuse
- **CORS Configuration**: Proper cross-origin settings
- **Data Validation**: MongoDB schema validation

## Testing

### Manual Testing
1. Open multiple browser tabs to simulate multiple users
2. Join with different usernames
3. Answer questions simultaneously
4. Verify real-time leaderboard updates
5. Test connection/disconnection scenarios

### Automated Testing (Future)
- Unit tests for leaderboard algorithms
- Integration tests for Socket.io events
- Load testing for concurrent users

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in .env file
   - Verify MongoDB credentials

2. **Socket.io Connection Issues**
   - Check if server is running
   - Verify port configuration
   - Check browser console for errors

3. **Styling Issues**
   - Clear browser cache
   - Check Bootstrap CDN links
   - Verify CSS file paths

4. **Timer Not Working**
   - Check JavaScript console for errors
   - Verify Socket.io event handling
   - Check timer interval functions

## Future Enhancements

### Planned Features
- **User Authentication**: Login system with persistent profiles
- **Question Categories**: Different quiz categories to choose from
- **Difficulty Levels**: Easy, Medium, Hard question sets
- **Private Rooms**: Create and join private quiz rooms
- **Chat System**: In-game chat for players
- **Achievements**: Badges and achievements system
- **Statistics**: Detailed player statistics and history
- **Mobile App**: React Native mobile application

### Technical Improvements
- **Database Optimization**: Indexing and query optimization
- **Caching Layer**: Redis for session management
- **Load Balancing**: Multiple server instances
- **Microservices**: Separate services for different features
- **API Documentation**: Swagger/OpenAPI documentation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the code comments for understanding

---

**Built with ❤️ using Node.js, Socket.io, and MongoDB**
