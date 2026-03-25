import fishy from "../models/fishy.js";
import { createUser, getUserByUsername } from "../models/user.js";
import { DatabaseSync } from "node:sqlite";

async function populate() {
  console.log("Dodawanie użytkownika...");

  let admin = await createUser("admin", "admin123");

  if (!admin) {
    admin = getUserByUsername("admin");
  }

  if (!admin) {
    throw new Error("Nie udało się utworzyć ani pobrać admina!");
  }
  
  const db = new DatabaseSync("./db.sqlite");
  db.prepare(`UPDATE users SET role = 'admin' WHERE username = ?`).run("admin");
  admin.role = "admin";

  const ownerId = admin.id;

  const species_data = {
    "slodkowodne": {
      name: "Ryby słodkowodne",
      fishes: [
        { name: "Karp", description: "Ryba z rodziny karpiowatych...", habitat: "stawy, rzeki" },
        { name: "Szczupak", description: "Drapieżna ryba...", habitat: "jeziora, rzeki" },
      ],
    },
    "morskie": {
      name: "Ryby morskie",
      fishes: [
        { name: "Dorsz", description: "Wydłużona ryba...", habitat: "morza (zimne)" },
        { name: "Tuńczyk", description: "Duża ryba...", habitat: "oceany" },
      ],
    },
  };

  console.log("Dodawanie ryb...");

  for (const [id, data] of Object.entries(species_data)) {
    const species = fishy.addSpecies(id, data.name);
    console.log("Utworzono gatunek:", species);

    for (const fish of data.fishes) {
      fishy.addFish(species.species_id, fish, ownerId);
      console.log("Dodano rybę:", fish.name);
    }
  }

  console.log("Populacja zakończona!");
}

populate();