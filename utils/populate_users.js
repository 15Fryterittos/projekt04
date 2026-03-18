import { createUser } from "../models/user.js";

async function populateUsers() {
  console.log("Dodawanie użytkowników...");

  await createUser("admin", "Admin1234");

  await createUser("user1", "User1234");
  await createUser("user2", "User1234");

  console.log("Użytkownicy dodani!");
}

populateUsers();