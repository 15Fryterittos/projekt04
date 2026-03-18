import fishy from "../models/fishy.js";
import { createUser, getUserByUsername } from "../models/user.js";

async function populate() {
  console.log("Dodawanie użytkownika...");

  let admin = await createUser("admin", "admin123");

  if (!admin) {
    admin = getUserByUsername("admin");
  }
  

  if (!admin) {
    throw new Error("Nie udało się utworzyć ani pobrać admina!");
  }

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

  Object.entries(species_data).forEach(([id, data]) => {
    const species = fishy.addSpecies(id, data.name);
    console.log("Utworzono gatunek:", species);

    for (let fish of data.fishes) {
      fishy.addFish(species.species_id, fish, ownerId);
      console.log("Dodano rybę:", fish.name);
    }
  });
}

populate();