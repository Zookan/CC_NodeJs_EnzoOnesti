const mongoose = require('mongoose');

const mongoDB = process.env.MONGODB_URI;

module.exports = mongoose
    .connect(mongoDB)
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch(err => {
        console.log(mongoDB);
        throw err;
    });
