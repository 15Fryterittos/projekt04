import express from "express";
import morgan from "morgan";
import fishy from "./models/fishy.js";
import auth from "./controllers/auth.js";
import cookieParser from "cookie-parser";
import { getUserIdFromSession } from "./models/session.js";
import { getUserById } from "./models/user.js";


const app = express();
const port = 8000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(cookieParser());

app.use(async (req, res, next) => {
  const userId = getUserIdFromSession(req);
  if (userId) {
    res.locals.user = await getUserById(userId);
  } else {
    res.locals.user = null;
  }
  next();
});

app.get("/", (req, res) => {
  res.sendFile("index.html", { root: "public" });
});

app.get("/fish", (req, res) => {
  const species = fishy.getSpeciesSummaries();
  res.render("species", { title: "Gatunki ryb", species });
});

app.get("/fish/:species_id", (req, res) => {
  const species = fishy.getSpecies(req.params.species_id);
  if (!species) return res.sendStatus(404);

  res.render("species_list", {
    title: species.name,
    species
  });
});

app.post("/fish/:species_id/new", auth.login_required, (req, res) => {
  const { species_id } = req.params;
  const { name, description, habitat } = req.body;

  const species = fishy.getSpecies(species_id);
  if (!species) return res.sendStatus(404);

  const newFish = { name, description, habitat };
  const errors = fishy.validateFishData(newFish);

  if (errors.length > 0) {
    return res.status(400).render("new_fish", {
      title: "Nowa ryba",
      errors,
      species: { id: species_id },
      ...newFish,
    });
  }

  fishy.addFish(species.species_id, newFish, res.locals.user.id);
  res.redirect(`/fish/${species_id}`);
});

app.post("/fish/:species_id/delete/:fish_id", auth.login_required, (req, res) => {
  const { species_id, fish_id } = req.params;

  if (!fishy.hasSpecies(species_id)) {
    return res.sendStatus(404);
  }

  const fish = fishy.getFish(fish_id);

  if (
    res.locals.user.role !== "admin" &&
    fish.owner_id !== res.locals.user.id
  ) {
    return res.status(403).render("error", {
    title: "Brak dostępu",
    message: "Brak uprawnień do wykonania danej operacji."
  });
  }

  fishy.deleteFish(fish_id);
  res.redirect(`/fish/${species_id}`);
});

app.get("/fish/:species_id/edit/:fish_id", auth.login_required, (req, res) => {
  const { species_id, fish_id } = req.params;
  const species = fishy.getSpecies(species_id);
  if (!species) return res.sendStatus(404);

  const fish = fishy.getFish(Number(fish_id));
  if (!fish) return res.sendStatus(404);

if (
    res.locals.user.role !== "admin" &&
    Number(fish.owner_id) !== Number(res.locals.user.id))   {

    return res.status(403).render("error", {
    title: "Brak dostępu",
    message: "Nie masz uprawnień do tej operacji"
  });
  }

  res.render("edit_fish", {
    title: `Edytuj ${fish.name}`,
    species,
    fish
  });
});

app.post("/fish/:species_id/edit/:fish_id", auth.login_required, (req, res) => {
  const { species_id, fish_id } = req.params;
  const { name, description, habitat } = req.body;

  const species = fishy.getSpecies(species_id);
  if (!species) return res.sendStatus(404);

  const fish = fishy.getFish(Number(fish_id));
  if (!fish) return res.sendStatus(404);

if (
    res.locals.user.role !== "admin" &&
    Number(fish.owner_id) !== Number(res.locals.user.id)) {
      
  return res.status(403).render("error", {
    title: "Brak dostępu",
    message: "Nie masz uprawnień do tej operacji"
  });
}

  fishy.updateFish(Number(fish_id), { name, description, habitat });
  res.redirect(`/fish/${species_id}`);
});

app.listen(port, () => {
  console.log(`Serwer działa: http://localhost:${port}`);
});

app.get("/auth/login", auth.login_get);
app.post("/auth/login", auth.login_post);

app.get("/auth/signup", auth.signup_get);
app.post("/auth/signup", auth.signup_post);

app.get("/auth/logout", auth.logout);