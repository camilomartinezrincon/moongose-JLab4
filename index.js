import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { setServers } from "node:dns/promises";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mongoURI = `mongodb+srv://${process.env.DBUSER}:${process.env.DBPWD}@${process.env.DBHOST}/${process.env.DBNAME}`;

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

const movieSchema = new mongoose.Schema({
  title: String,
  year: Number,
  rating: String,
});

const Movie = mongoose.model("Movie", movieSchema);

async function initializeData() {
  const count = await Movie.countDocuments();
  if (count === 0) {
    await Movie.insertMany([
      { title: "The Lion King", year: 1994, rating: "G" },
      { title: "The Dark Knight", year: 2008, rating: "PG-13" },
      { title: "John Wick", year: 2014, rating: "R" },
      { title: "Deadpool", year: 2016, rating: "R" },
    ]);
  }
}

async function updateMovieRating(title, newRating) {
  await Movie.updateOne({ title: title }, { $set: { rating: newRating } });
}

async function deleteMoviesByRating(rating) {
  await Movie.deleteMany({ rating: rating });
}

app.get("/", async (req, res) => {
  await initializeData();
  const movies = await Movie.find();
  res.render("index", { movies });
});

app.get("/update", async (req, res) => {
  await updateMovieRating("The Lion King", "PG");
  res.redirect("/");
});

app.get("/delete", async (req, res) => {
  await deleteMoviesByRating("R");
  res.redirect("/");
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    setServers(["1.1.1.1", "8.8.8.8"]);
    await mongoose.connect(mongoURI);
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.log("Mongo Error:", err);
  }
}

startServer();
