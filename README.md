# CogniTrain: Cognitive Retraining Application

CogniTrain is an interactive web application designed to help users identify and understand potential cognitive disabilities through a series of engaging exercises that target different cognitive functions.

## Features

- **User Authentication**: Secure login and registration system
- **Interactive Cognitive Games**: Four different game types to assess various cognitive functions
  - Memory Game: Tests memory recall abilities
  - Attention Game: Assesses ability to focus and filter distractions
  - Processing Speed Game: Measures information processing speed
  - Problem-Solving Game: Evaluates logical reasoning abilities
- **Progress Tracking**: Visual representation of cognitive skill improvement over time
- **Disability Insights**: Educational information about cognitive disabilities based on performance
- **Persistent Data Storage**: User progress and results stored in a PostgreSQL database

## Technology Stack

- **Frontend**: React, TailwindCSS, shadcn/ui components
- **Backend**: Node.js with Express
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Passport.js with session-based authentication
- **State Management**: React Query

## Prerequisites

Before running the application, you need:

- Node.js (v18 or later)
- npm or yarn package manager
- PostgreSQL database

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd cognitrain
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up environment variables:
   The application requires a PostgreSQL database. Make sure the following environment variables are set:
   - `DATABASE_URL`: URL to your PostgreSQL database
   - `SESSION_SECRET`: Secret key for session management

4. Run database migrations:
   ```
   npm run db:push
   ```

## Running the Application

1. Start the development server:
   ```
   npm run dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

3. Create an account and start using the cognitive training games!

## Using the Application

1. **Register/Login**: Start by creating an account or logging in
2. **Dashboard**: View your progress and select games to play
3. **Game Play**: Follow the on-screen instructions for each game
4. **Results**: After completing a game, view your performance and insights

## Game Types and Cognitive Functions

### Memory Sequence Challenge
Tests visual memory by asking users to recall sequences of highlighted tiles. This helps identify potential issues with short-term memory and sequence recall.

### Selective Attention Test
Assesses the ability to focus on specific stimuli while ignoring distractions, useful for identifying attention disorders like ADHD.

### Processing Speed Assessment
Measures how quickly users can process and respond to visual information, which can indicate processing speed disabilities.

### Pattern Recognition Challenge
Tests logical reasoning and problem-solving abilities through pattern recognition, helpful for identifying general cognitive processing issues.

## Development Guidelines

- Use `npm run db:push` to push schema changes to the database
- Frontend route handling is managed by the wouter library
- State management is handled by React Query

## Deployment

The application can be deployed using services like Replit, Vercel, or any platform supporting Node.js applications with PostgreSQL databases.

## License

[Include your license information here]