const express = require("express");
const { Pool } = require("pg");
const app = express();
app.use(express.urlencoded({ extended: true }));
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
app.get("/", async (req, res) => {
  try {
    await pool.query("CREATE TABLE IF NOT EXISTS tasks (id SERIAL, title TEXT)");
    const r = await pool.query("SELECT * FROM tasks ORDER BY id");
    let html = "<h1>My Tasks</h1>";
    html += "<form method='POST' action='/add'>";
    html += "<input name='title'> <button>Add</button></form><ul>";
    r.rows.forEach(t => { html += "<li>" + t.title + "</li>"; });
    res.send(html + "</ul>");
  } catch (err) {
    res.status(500).send("DB error: " + err.message);
  }
});
app.post("/add", async (req, res) => {
  try {
    await pool.query("INSERT INTO tasks (title) VALUES ($1)", [req.body.title]);
    res.redirect("/");
  } catch (err) {
    res.status(500).send(err.message);
  }
});
if(require.main == module){
   app.listen(3000, () => console.log("App running on port 3000"));
}
module.exports = app;
