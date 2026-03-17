const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const helmet = require('helmet');
const MongoDBStore = require('connect-mongodb-session')(session);

require('./src/config/dbConn');
const user = require('./src/models/userModel');
require('./src/config/passportGoogle');

const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const adminRouter = require('./routes/admin');

const { flashMessageMiddleware } = require('./src/middlewares/flashMessage');
const { requestSanitizer } = require('./src/middlewares/requestSanitizer');
const { notFoundHandler, globalErrorHandler } = require('./src/middlewares/errorHandlers');

const store = new MongoDBStore({
  uri: process.env.DATABASE_URL,
  collection: 'sessions',
});

store.on('error', (error) => {
  console.error('[SESSION_STORE_ERROR]', error);
});

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(helmet({ contentSecurityPolicy: false }));
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(requestSanitizer);
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'development-secret',
    resave: false,
    saveUninitialized: false,
    store,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 2,
    },
  })
);

app.use(flash());
app.use(flashMessageMiddleware);
app.get('/favicon.ico', (_req, res) => res.status(204));

app.use(passport.initialize());
app.use(passport.session());
passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser());

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/admin', adminRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
