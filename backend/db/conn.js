const mongoose = require('mongoose');

const MONGO_URI = 'mongodb+srv://stud:stud123@studentcluster.6xqvizo.mongodb.net/schoolDB?retryWrites=true&w=majority&appName=StudentCluster';

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Atlas Connected Successfully"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));