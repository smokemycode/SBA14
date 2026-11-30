// sets up "Log in with GitHub": finds or creates the user after GitHub says OK
import 'dotenv/config';
import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../models/User.js';

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: process.env.GITHUB_CALLBACK_URL,
    scope: ['user:email'],
}, 
async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        // return GitHub user
        let user = await User.findOne({ githubId: profile.id });
        if (user) return done (null, user);
        // already signed up locally? link accounts
        user = await User.findOne({ email });
        if (user) {
            user.githubId = profile.id;
            await user.save();
            return done(null, user);
        }
        // create a new user
        user = await User.create({ username: profile.username, email, githubId: profile.id });
        return done(null, user);
    } catch (err) {
        return done(err);
    }
}));

export default passport;