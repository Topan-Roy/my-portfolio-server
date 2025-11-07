    const express = require("express");
    const cors = require("cors");
    const dotenv = require("dotenv");
    const { MongoClient, ServerApiVersion } = require("mongodb");

    dotenv.config();

    const app = express();
    const port = process.env.PORT || 3000;

    // Middleware
    app.use(cors());
    app.use(express.json());

    // MongoDB URI
    const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.a6tztk3.mongodb.net/?appName=Cluster0`;

    // Create MongoClient
    const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
    });

    async function run() {
    try {
        // await client.connect();
        const db = client.db("portfolioDB");
        const contactCollection = db.collection("contacts");

        // 📨 POST: Contact form data save
        app.post("/contact", async (req, res) => {
        try {
            const contactData = req.body;
            if (!contactData.name || !contactData.email || !contactData.message) {
            return res
                .status(400)
                .json({ success: false, message: "Missing required fields" });
            }

            const result = await contactCollection.insertOne({
            ...contactData,
            createdAt: new Date(),
            });

            res
            .status(201)
            .json({ success: true, message: "Message received!", id: result.insertedId });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Server Error" });
        }
        });

        // 📬 GET: All messages (for admin/dashboard view)
        app.get("/messages", async (req, res) => {
        try {
            const messages = await contactCollection.find().sort({ createdAt: -1 }).toArray();
            res.status(200).json({ success: true, messages });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Failed to fetch messages" });
        }
        });

        console.log("✅ MongoDB Connected Successfully!");
    } catch (err) {
        console.error("❌ DB Connection Error:", err.message);
    }
    }

    run().catch(console.dir);

    // Root route
    app.get("/", (req, res) => {
    res.send("🌐 Portfolio Server is Running...");
    });

    // Start server
    app.listen(port, () => {
    console.log(`🚀 Server listening on port ${port}`);
    });
