const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId, ServerApiVersion } = require('mongodb');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// ----------------- MONGODB CONNECTION -----------------
const uri = "mongodb+srv://Scholarship:IX2ZJJinuUm61eGP@cluster0.4yiiw4x.mongodb.net/?appName=Cluster0";
const client = new MongoClient(uri, { serverApi: ServerApiVersion.v1 });

let scholarshipsCollection;
let reviewsCollection;
let applicationsCollection;

async function startServer() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB!");

    const db = client.db("scholarstream");
    scholarshipsCollection = db.collection("scholarships");
    reviewsCollection = db.collection("reviews");
    applicationsCollection = db.collection("applications");

    // -------------------- BASIC ROUTE --------------------
    app.get('/', (req, res) => res.send('Server is running'));


    // ======================================================
    //                 ⭐ SCHOLARSHIPS ⭐
    // ======================================================

    // Get all scholarships
    app.get('/scholarships', async (req, res) => {
      try {
        const scholarships = await scholarshipsCollection.find({}).toArray();
        res.json(scholarships);
      } catch (err) {
        res.status(500).json({ message: "Failed to fetch scholarships" });
      }
    });

    // Get scholarship by ID
    app.get('/scholarships/:id', async (req, res) => {
      const { id } = req.params;

      let query = {};
      if (ObjectId.isValid(id)) query = { _id: new ObjectId(id) };
      else query = { id: Number(id) };

      const scholarship = await scholarshipsCollection.findOne(query);
      if (!scholarship) return res.status(404).json({ message: "Scholarship not found" });

      res.json(scholarship);
    });


    // ======================================================
    //                 ⭐ REVIEWS ⭐
    // ======================================================

    /**
     * Fetch reviews 
     * Supports:
     * - /reviews?scholarshipId=xxx
     * - /reviews?userId=xxx  (Used for MyReviews)
     */
    app.get('/reviews', async (req, res) => {
      try {
        const { scholarshipId, userId } = req.query;

        const filter = {};
        if (scholarshipId) filter.scholarshipId = scholarshipId;
        if (userId) filter.userId = userId;

        const reviews = await reviewsCollection.find(filter).toArray();
        res.json(reviews);

      } catch (err) {
        res.status(500).json({ message: "Failed to fetch reviews" });
      }
    });

    /**
     * ⭐ My Reviews Route — safer & cleaner
     */
    app.get('/myreviews', async (req, res) => {
      try {
        const { userId } = req.query;

        if (!userId) {
          return res.status(400).json({ message: "userId is required" });
        }

        const reviews = await reviewsCollection.find({ userId }).toArray();
        res.json(reviews);

      } catch (err) {
        res.status(500).json({ message: "Failed to fetch your reviews" });
      }
    });

    /**
     * Add review
     */
    app.post('/reviews', async (req, res) => {
      try {
        const data = {
          userId: req.body.userId,
          userName: req.body.userName,
          userImage: req.body.userImage,
          scholarshipId: req.body.scholarshipId,
          scholarshipName: req.body.scholarshipName,
          universityName: req.body.universityName,
          comment: req.body.comment,
          rating: req.body.rating,
          date: new Date()
        };

        const result = await reviewsCollection.insertOne(data);
        res.status(201).json({ message: "Review added", id: result.insertedId });

      } catch (err) {
        res.status(500).json({ message: "Failed to add review" });
      }
    });

    /**
     * Update review
     */
    app.patch('/reviews/:id', async (req, res) => {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

      try {
        await reviewsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: req.body }
        );
        res.json({ message: "Review updated" });

      } catch (err) {
        res.status(500).json({ message: "Failed to update review" });
      }
    });

    /**
     * Delete review
     */
    app.delete('/reviews/:id', async (req, res) => {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

      try {
        await reviewsCollection.deleteOne({ _id: new ObjectId(id) });
        res.json({ message: "Review deleted" });

      } catch (err) {
        res.status(500).json({ message: "Failed to delete review" });
      }
    });


    // ======================================================
    //                 ⭐ APPLICATIONS ⭐
    // ======================================================

    app.get('/applications', async (req, res) => {
      try {
        const applications = await applicationsCollection.find({}).toArray();
        res.json(applications);
      } catch (err) {
        res.status(500).json({ message: "Failed to fetch applications" });
      }
    });

    app.get('/applications/:id', async (req, res) => {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

      const appData = await applicationsCollection.findOne({ _id: new ObjectId(id) });
      if (!appData) return res.status(404).json({ message: "Application not found" });

      res.json(appData);
    });

    app.post('/applications', async (req, res) => {
      try {
        const result = await applicationsCollection.insertOne(req.body);
        res.status(201).json({ message: "Application added", id: result.insertedId });
      } catch (err) {
        res.status(500).json({ message: "Failed to add application" });
      }
    });

    app.patch('/applications/:id', async (req, res) => {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

      try {
        await applicationsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: req.body }
        );
        res.json({ message: "Application updated" });

      } catch (err) {
        res.status(500).json({ message: "Failed to update application" });
      }
    });


    // ======================================================
    //                 ⭐ START SERVER ⭐
    // ======================================================
    app.listen(port, () => console.log(`🚀 Server running on port ${port}`));

  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

startServer();


















