import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import { MoodType } from '../models/User.model';

// Validation middleware
export const validateSuggestionRequest = [
  body('mood')
    .isIn(['happy', 'sad', 'excited', 'angry', 'neutral'])
    .withMessage('Invalid mood value'),
  body('text')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Text cannot exceed 500 characters'),
];

// Rule-based suggestion data
const moodSuggestions = {
  happy: {
    songs: [
      { title: 'Happy', artist: 'Pharrell Williams', url: 'https://open.spotify.com/track/60nZcImufyMA1MKQY3dcCH' },
      { title: 'Walking on Sunshine', artist: 'Katrina and the Waves', url: 'https://open.spotify.com/track/05wIrZSwuaVWhcv5FfqeH0' },
      { title: 'Good Vibrations', artist: 'The Beach Boys', url: 'https://open.spotify.com/track/0vFOzaXqZHahrZp6enZwSP' },
      { title: 'Don\'t Stop Me Now', artist: 'Queen', url: 'https://open.spotify.com/track/7hQJA50XrCWABAu5v6QZ4i' },
    ],
    reels: [
      { title: 'Funny Cat Compilation', description: 'Hilarious cat moments', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Amazing Dance Moves', description: 'Feel the rhythm', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Beautiful Nature Views', description: 'Breathtaking landscapes', thumbnail: 'https://via.placeholder.com/150' },
    ],
    quotes: [
      'Happiness is not by chance, but by choice.',
      'The best time for new beginnings is now.',
      'Choose to shine.',
      'Every day may not be good, but there is something good in every day.',
    ],
  },
  sad: {
    songs: [
      { title: 'Fix You', artist: 'Coldplay', url: 'https://open.spotify.com/track/7LVHVU3tWfcxj5aiPFEW4Q' },
      { title: 'Someone Like You', artist: 'Adele', url: 'https://open.spotify.com/track/1zwMYTA5nlNjZxYrvBB2pV' },
      { title: 'The Scientist', artist: 'Coldplay', url: 'https://open.spotify.com/track/75JFxkI2RXiU7L9VXzMkle' },
      { title: 'Let Her Go', artist: 'Passenger', url: 'https://open.spotify.com/track/4i6cwNY6oIUL6JXvlPWfHN' },
    ],
    reels: [
      { title: 'Calming Rain Sounds', description: 'Relaxing ambience', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Motivational Stories', description: 'Find your strength', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Meditation Guide', description: '5-minute peace', thumbnail: 'https://via.placeholder.com/150' },
    ],
    quotes: [
      'It\'s okay to not be okay.',
      'Tough times don\'t last, but tough people do.',
      'You are stronger than you think.',
      'This too shall pass.',
    ],
  },
  excited: {
    songs: [
      { title: 'Can\'t Stop the Feeling', artist: 'Justin Timberlake', url: 'https://open.spotify.com/track/1WkMMavIMc4JZ8cfMmxHkI' },
      { title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', url: 'https://open.spotify.com/track/32OlwWuMpZ6b0aN2RZOeMS' },
      { title: 'Shut Up and Dance', artist: 'Walk the Moon', url: 'https://open.spotify.com/track/4kbj5MwxO1bq9wjT5g9HaA' },
      { title: 'I Gotta Feeling', artist: 'The Black Eyed Peas', url: 'https://open.spotify.com/track/4DYOmvAuwAWZ1wkF0tZrtt' },
    ],
    reels: [
      { title: 'Epic Adventure Videos', description: 'Get pumped!', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Extreme Sports Compilation', description: 'Adrenaline rush', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Success Stories', description: 'Dreams come true', thumbnail: 'https://via.placeholder.com/150' },
    ],
    quotes: [
      'Today is your day to shine!',
      'The energy you bring is contagious.',
      'Make it happen!',
      'Life is an adventure, enjoy the ride!',
    ],
  },
  angry: {
    songs: [
      { title: 'Eye of the Tiger', artist: 'Survivor', url: 'https://open.spotify.com/track/2KH16WveTQWT6KOG9Rg6e2' },
      { title: 'Lose Yourself', artist: 'Eminem', url: 'https://open.spotify.com/track/5Z01UMMf7V1o0MzF86s6WJ' },
      { title: 'Stronger', artist: 'Kanye West', url: 'https://open.spotify.com/track/4fzsfWzRhPawzqhX8Qt9F3' },
      { title: 'Till I Collapse', artist: 'Eminem', url: 'https://open.spotify.com/track/4xkOaSrkexMciUUogZKVTS' },
    ],
    reels: [
      { title: 'Boxing Workout', description: 'Channel your energy', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Calming Techniques', description: 'Find your center', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Breathing Exercises', description: 'Release tension', thumbnail: 'https://via.placeholder.com/150' },
    ],
    quotes: [
      'Take a deep breath and let it go.',
      'Turn your anger into motivation.',
      'This feeling is temporary.',
      'Choose peace over anger.',
    ],
  },
  neutral: {
    songs: [
      { title: 'Come As You Are', artist: 'Nirvana', url: 'https://open.spotify.com/track/2RlgNHKcydI9sayD2Df2xp' },
      { title: 'Wonderwall', artist: 'Oasis', url: 'https://open.spotify.com/track/4IWZsfEkaK49itBwCTFDXQ' },
      { title: 'Clocks', artist: 'Coldplay', url: 'https://open.spotify.com/track/0BCPKOYdS2jbQ8iyB56Zns' },
      { title: 'Radioactive', artist: 'Imagine Dragons', url: 'https://open.spotify.com/track/68Dni7IE4VyPkTOH9mRWHr' },
    ],
    reels: [
      { title: 'Daily Inspiration', description: 'Start your day right', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Life Hacks', description: 'Make life easier', thumbnail: 'https://via.placeholder.com/150' },
      { title: 'Documentary Clips', description: 'Learn something new', thumbnail: 'https://via.placeholder.com/150' },
    ],
    quotes: [
      'Every moment is a fresh beginning.',
      'Stay curious, stay open.',
      'Balance is the key to everything.',
      'Find your rhythm.',
    ],
  },
};

// Get AI suggestions
export const getSuggestions = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation failed', 400, errors.array());
  }

  const { mood } = req.body;

  // Get suggestions for the mood
  const suggestions = moodSuggestions[mood as MoodType];

  if (!suggestions) {
    throw new AppError('Invalid mood', 400);
  }

  // TODO: In the future, integrate with OpenAI or other ML APIs
  // to generate personalized suggestions based on the text

  res.status(200).json({
    success: true,
    data: {
      mood,
      suggestions: {
        songs: suggestions.songs,
        reels: suggestions.reels,
        quotes: suggestions.quotes,
      },
    },
  });
});
