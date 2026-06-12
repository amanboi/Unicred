const mongoose = require('mongoose');

const uri = 'mongodb+srv://amantripathiaman83_db_user:yUVCHlT8O86K4URD@cluster0.kkocxr1.mongodb.net/?appName=Cluster0';

console.log('Connecting to MongoDB...');
mongoose.connect(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('MongoDB connected successfully!');
  try {
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));
  } catch (err) {
    console.error('Failed to list collections:', err.message);
  }
  mongoose.connection.close();
}).catch(err => {
  console.error('MongoDB connection error:', err);
});
