require("./src/config/loadEnv");
const mongoose = require("mongoose");
const { Pays, Artiste, Internaute, Film, NoteFilm } = require("./src/models/model.export");
const { hashPassword } = require("./src/utils/password");
const { ROLES } = require("./src/constants/roles");

const data = {
  pays: [
    { _id: "FR", nom: "France", langue: "Francais" },
    { _id: "US", nom: "Etats-Unis", langue: "Anglais" },
    { _id: "KR", nom: "Coree du Sud", langue: "Coreen" },
  ],
  artistes: [
    { _id: "1", nom: "Nolan", prenom: "Christopher", anneeNaissance: 1970 },
    { _id: "2", nom: "DiCaprio", prenom: "Leonardo", anneeNaissance: 1974 },
    { _id: "3", nom: "Tarantino", prenom: "Quentin", anneeNaissance: 1963 },
    { _id: "4", nom: "Gondry", prenom: "Michel", anneeNaissance: 1963 },
    { _id: "5", nom: "Kang-ho", prenom: "Song", anneeNaissance: 1967 },
  ],
  internautes: [
    {
      _id: "1",
      email: "alice@mail.com",
      nom: "Martin",
      prenom: "Alice",
      motDePasse: "alice123",
      anneeNaissance: 1996,
      role: ROLES.ADMIN,
    },
    {
      _id: "2",
      email: "bob@mail.com",
      nom: "Durand",
      prenom: "Bob",
      motDePasse: "bob123",
      anneeNaissance: 1992,
      role: ROLES.USER,
    },
    {
      _id: "3",
      email: "chloe@mail.com",
      nom: "Petit",
      prenom: "Chloe",
      motDePasse: "chloe123",
      anneeNaissance: 2000,
      role: ROLES.USER,
    },
  ],
  films: [
    {
      _id: "1",
      titre: "Inception",
      annee: 2010,
      genre: "Science-fiction",
      resume: "Un voleur infiltre les reves pour implanter une idee.",
      pays: "US",
      realisateur: "1",
      casting: [{ artiste: "2", role: "Dom Cobb" }],
    },
    {
      _id: "2",
      titre: "Eternal Sunshine of the Spotless Mind",
      annee: 2004,
      genre: "Drame",
      resume: "Un couple tente d effacer les souvenirs de leur relation.",
      pays: "FR",
      realisateur: "4",
      casting: [{ artiste: "2", role: "Joel" }],
    },
    {
      _id: "3",
      titre: "Parasite",
      annee: 2019,
      genre: "Thriller",
      resume: "Une famille precaire s immisce chez une famille riche.",
      pays: "KR",
      realisateur: null,
      casting: [{ artiste: "5", role: "Kim Ki-taek" }],
    },
  ],
  notesFilms: [
    { _id: "1", internaute: "1", film: "1", note: 9 },
    { _id: "2", internaute: "2", film: "2", note: 8 },
    { _id: "3", internaute: "3", film: "3", note: 10 },
  ],
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    await NoteFilm.deleteMany({});
    await Film.deleteMany({});
    await Internaute.deleteMany({});
    await Artiste.deleteMany({});
    await Pays.deleteMany({});

    await Pays.insertMany(data.pays);
    await Artiste.insertMany(data.artistes);

    const internautes = await Promise.all(
      data.internautes.map(async (internaute) => ({
        ...internaute,
        motDePasse: await hashPassword(internaute.motDePasse),
      }))
    );
    await Internaute.insertMany(internautes);
    await Film.insertMany(data.films);
    await NoteFilm.insertMany(data.notesFilms);

    console.log("Seeding termine avec succes.");
  } catch (error) {
    console.error("Erreur pendant le seeding:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
